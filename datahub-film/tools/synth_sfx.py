"""Designed sound-effect synthesis for the SparkL Lens Data Hub film.

Every effect is generated deterministically at 48 kHz stereo from pure numpy/scipy —
no samples, no network. The film uses six distinct "kits" so the sound palette changes
roughly every minute:

  Kit A  Warm organic   — marimba plucks, bell, air swishes, soft sub, warm pads
  Kit B  Paper & wood   — paper cards, wood taps, paper swishes, muted thumps, pads
  Kit C  Glass & digital— ui blips/arps, glass bells, data pops, key taps, digital swooshes
  Kit D  Stamp & page   — row tocks, stamps, page turns, signal ping
  Kit E  Kalimba & hand — kalimba notes, hand taps, shakers, warm pad
  Kit F  Felt piano     — soft felt piano, brush swipes, gentle bell, closing chords

`render(name, **params)` returns a float64 stereo array (n, 2) at SR.
"""

import functools
import re

import numpy as np
from scipy import signal
from scipy.signal import butter, fftconvolve, sosfilt

SR = 48000

_NOTE = {"C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5, "F#": 6,
         "Gb": 6, "G": 7, "G#": 8, "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11}


def nf(note):
    """Note name (e.g. 'C5', 'F#4') or MIDI number -> frequency in Hz."""
    if isinstance(note, (int, float)):
        return 440.0 * 2 ** ((note - 69) / 12)
    m = re.fullmatch(r"([A-G][#b]?)(-?\d)", note)
    if not m:
        raise ValueError(note)
    midi = 12 * (int(m.group(2)) + 1) + _NOTE[m.group(1)]
    return 440.0 * 2 ** ((midi - 69) / 12)


def db(g):
    return 10.0 ** (g / 20.0)


def _t(seconds):
    return np.arange(int(round(seconds * SR))) / SR


def _sos(kind, fc, order=2):
    if isinstance(fc, (tuple, list)):
        wn = [c / (SR / 2) for c in fc]
    else:
        wn = fc / (SR / 2)
    return butter(order, wn, btype=kind, output="sos")


def lp(x, fc, order=2):
    return sosfilt(_sos("low", fc, order), x, axis=0)


def hp(x, fc, order=2):
    return sosfilt(_sos("high", fc, order), x, axis=0)


def bp(x, lo, hi, order=2):
    return sosfilt(_sos("band", (lo, hi), order), x, axis=0)


def pan2(x, pan=0.0):
    if abs(pan) < 1e-6:
        return np.stack([x, x], axis=1)
    ang = (pan + 1.0) * np.pi / 4.0
    return np.stack([x * np.cos(ang), x * np.sin(ang)], axis=1) * np.sqrt(2.0)


def norm_peak(x, peak=0.8):
    m = np.max(np.abs(x))
    return x if m < 1e-9 else x * (peak / m)


# ── reverb ──────────────────────────────────────────────────────────────────
@functools.lru_cache(maxsize=64)
def _ir(decay=1.4, seed=11, damp=5200.0, predelay=0.012):
    rng = np.random.default_rng(seed)
    n = int(decay * SR * 1.5)
    t = np.arange(n) / SR
    ir = rng.standard_normal((n, 2)) * np.exp(-t / (decay / 5.2))[:, None]
    ir = lp(ir, damp, 2)
    ir = hp(ir, 140.0, 1)
    # smooth fade-out of the tail
    tail = np.clip((n - np.arange(n)) / (0.08 * SR), 0, 1)[:, None]
    ir *= tail
    ir = np.vstack([np.zeros((int(predelay * SR), 2)), ir])
    ir /= np.sqrt(np.sum(ir ** 2, axis=0, keepdims=True))
    return ir


def reverb(x, wet=0.2, decay=1.4, seed=11, damp=5200.0, predelay=0.012):
    """Add a convolution reverb tail (returns slightly longer stereo array)."""
    if x.ndim == 1:
        x = np.stack([x, x], axis=1)
    ir = _ir(decay, seed, damp, predelay)
    tail = int(min(0.6, decay * 0.5) * SR)
    out = np.zeros((len(x) + tail, 2))
    out[: len(x)] += x
    for c in range(2):
        w = fftconvolve(x[:, c], ir[:, c])[: len(x) + tail]
        out[:, c] += w * wet
    return out


# ── tonal voices ────────────────────────────────────────────────────────────
def marimba(freq, dur=0.9, seed=0, bright=1.0):
    rng = np.random.default_rng(seed)
    t = _t(dur + 0.35)
    ratios = [1.0, 3.96, 9.3]
    amps = [1.0, 0.20 * bright, 0.05 * bright]
    taus = [dur * 0.36, dur * 0.13, dur * 0.045]
    body = np.zeros_like(t)
    for r, a, tau in zip(ratios, amps, taus):
        body += a * np.sin(2 * np.pi * freq * r * t + rng.uniform(0, 0.6)) * np.exp(-t / tau)
    atk = 1.0 - np.exp(-t / 0.0018)
    # soft mallet noise
    mallet = bp(rng.standard_normal(len(t)), 1400, 4800, 2) * np.exp(-t / 0.006) * 0.10
    x = (body * atk + mallet) * 0.7
    x = hp(x, 90, 1)
    return reverb(pan2(x), wet=0.17, decay=1.2, seed=seed + 3, damp=4400)


def kalimba(freq, dur=1.0, seed=0):
    rng = np.random.default_rng(seed)
    t = _t(dur + 0.5)
    ratios = [1.0, 2.01, 5.42, 8.15]
    amps = [1.0, 0.10, 0.17, 0.05]
    taus = [dur * 0.48, dur * 0.22, dur * 0.085, dur * 0.04]
    body = np.zeros_like(t)
    for r, a, tau in zip(ratios, amps, taus):
        body += a * np.sin(2 * np.pi * freq * r * t + rng.uniform(0, 0.4)) * np.exp(-t / tau)
    atk = 1.0 - np.exp(-t / 0.0025)
    trem = 1.0 + 0.07 * np.sin(2 * np.pi * 5.1 * t + 0.5)
    click = bp(rng.standard_normal(len(t)), 2600, 7000, 2) * np.exp(-t / 0.004) * 0.12
    x = (body * atk * trem + click) * 0.7
    x = hp(x, 110, 1)
    return reverb(pan2(x), wet=0.24, decay=1.6, seed=seed + 5, damp=4800)


def bell(freq, dur=1.8, seed=0, glass=1.0):
    rng = np.random.default_rng(seed)
    t = _t(dur + 0.6)
    ratios = [1.0, 2.0, 2.76, 5.40, 8.93]
    amps = [1.0, 0.26, 0.40 * glass, 0.16 * glass, 0.07 * glass]
    taus = [dur * 0.34, dur * 0.24, dur * 0.18, dur * 0.09, dur * 0.045]
    l = np.zeros_like(t)
    r = np.zeros_like(t)
    for r_, a, tau in zip(ratios, amps, taus):
        ph = rng.uniform(0, 1.2)
        l += a * np.sin(2 * np.pi * freq * r_ * 0.9992 * t + ph) * np.exp(-t / tau)
        r += a * np.sin(2 * np.pi * freq * r_ * 1.0008 * t + ph * 0.7) * np.exp(-t / tau)
    atk = 1.0 - np.exp(-t / 0.003)
    air = hp(rng.standard_normal((len(t), 2)), 6500, 1) * np.exp(-t / 0.02)[:, None] * 0.04
    x = np.stack([l, r], axis=1) * atk[:, None] * 0.55 + air
    x = hp(x, 120, 1)
    return reverb(x, wet=0.30, decay=2.0, seed=seed + 7, damp=5600)


def piano(freq, dur=1.9, soft=0.8, seed=0):
    rng = np.random.default_rng(seed)
    t = _t(dur + 0.5)
    n_part = 9
    body_l = np.zeros_like(t)
    body_r = np.zeros_like(t)
    for n in range(1, n_part + 1):
        fn = n * freq * np.sqrt(1.0 + 0.00035 * n * n)
        if fn > 6500:
            break
        a = (1.0 / n ** 1.38) * np.exp(-0.15 * (n - 1) * (1.25 - soft))
        tau = dur * 0.48 / (1.0 + 0.30 * (n - 1))
        ph = rng.uniform(0, 0.5)
        body_l += a * np.sin(2 * np.pi * fn * 0.9991 * t + ph) * np.exp(-t / tau)
        body_r += a * np.sin(2 * np.pi * fn * 1.0009 * t + ph * 0.6) * np.exp(-t / tau)
    atk = 1.0 - np.exp(-t / (0.004 + 0.004 * soft))
    hammer = lp(rng.standard_normal((len(t), 2)), 420 + 300 * (1 - soft), 2) * np.exp(-t / 0.010)[:, None] * 0.16
    x = np.stack([body_l, body_r], axis=1) * atk[:, None] * 0.62 + hammer
    x = lp(x, 2300 + 1700 * soft, 2)
    x = hp(x, 55, 1)
    return reverb(x, wet=0.26, decay=1.9, seed=seed + 9, damp=3800)


def pad(notes, dur=2.2, attack=0.45, release=0.9, cutoff=1300, seed=0, wet=0.32, air=0.0):
    rng = np.random.default_rng(seed)
    n = int(round(dur * SR))
    t = np.arange(n) / SR
    left = np.zeros(n)
    right = np.zeros(n)
    for note in notes:
        f = nf(note)
        for det, gain, pan in ((-0.0035, 0.9, -0.45), (0.0, 1.0, 0.0), (0.0035, 0.9, 0.45)):
            ff = f * (1.0 + det)
            voice = np.zeros(n)
            for k in range(1, 11):
                fk = ff * k
                if fk > 5200:
                    break
                voice += (1.0 / k ** 1.12) * np.sin(2 * np.pi * fk * t + rng.uniform(0, 6.28))
            a = (pan + 1.0) * np.pi / 4.0
            left += voice * gain * np.cos(a)
            right += voice * gain * np.sin(a)
    x = np.stack([left, right], axis=1) / max(1, len(notes))
    env = np.ones(n)
    na = int(attack * SR)
    nr = int(release * SR)
    na = min(na, n)
    nr = min(nr, n)
    env[:na] = 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, na))
    env[-nr:] *= 0.5 + 0.5 * np.cos(np.linspace(0, np.pi, nr))
    x *= env[:, None]
    x = lp(x, cutoff, 2)
    x = hp(x, 70, 1)
    if air > 0:
        ns = rng.standard_normal((n, 2))
        ns = bp(ns, 1800, 5200, 1) * 0.06 * air
        x = x + ns * env[:, None]
    x = x * 0.55 / (np.max(np.abs(x)) + 1e-9)
    return reverb(x, wet=wet, decay=2.4, seed=seed + 13, damp=4600)


# ── low-end / air ───────────────────────────────────────────────────────────
def sub(f0=52.0, dur=1.5, sweep=1.9, tau=None, attack=0.006, thump=0.4, drive=1.3, seed=0, wet=0.07):
    rng = np.random.default_rng(seed)
    t = _t(dur + 0.3)
    f = f0 * (1.0 + (sweep - 1.0) * np.exp(-t / 0.075))
    ph = 2 * np.pi * np.cumsum(f) / SR
    tau = tau if tau is not None else dur * 0.33
    body = np.sin(ph) * np.exp(-t / tau)
    body += 0.25 * np.sin(2 * ph) * np.exp(-t / (tau * 0.6))
    env = 1.0 - np.exp(-t / max(attack, 1e-4))
    x = np.tanh(drive * body * env) / np.tanh(drive)
    th = lp(rng.standard_normal(len(t)), 240, 2) * np.exp(-t / 0.035) * thump * 0.7
    x = x + th
    x = hp(x, 28, 1)
    out = reverb(pan2(x * 0.85), wet=wet, decay=0.9, seed=seed + 2, damp=900)
    # fade out fully
    n_f = int(0.08 * SR)
    out[-n_f:] *= np.linspace(1, 0, n_f)[:, None] ** 2
    return out


def airy(dur=0.55, f0=450.0, f1=2400.0, peak=0.45, bw=0.8, seed=0, noise_col=0.0, wet=0.12, decay=1.0):
    """Band-limited airy noise sweep (log-gaussian band moving f0->f1, peaked at `peak`)."""
    rng = np.random.default_rng(seed)
    n = int(round((dur + 0.12) * SR))
    frame = 1024
    hop = 256
    win = np.hanning(frame)
    src = rng.standard_normal(n + frame)
    out = np.zeros(n + frame)
    freqs = np.fft.rfftfreq(frame, 1.0 / SR)
    logf = np.log2(np.maximum(freqs, 20.0))
    pos = 0
    total = n
    nfr = (total + hop - 1) // hop
    for i in range(nfr):
        u = min(1.0, (i * hop) / max(1, total - 1))
        if u <= peak:
            amp = np.sin(0.5 * np.pi * (u / max(peak, 1e-4))) ** 2
        else:
            amp = np.cos(0.5 * np.pi * ((u - peak) / max(1 - peak, 1e-4))) ** 2
        fc = f0 * (f1 / f0) ** u
        seg = src[pos: pos + frame] * win
        X = np.fft.rfft(seg)
        w = np.exp(-0.5 * ((logf - np.log2(fc)) / bw) ** 2)
        y = np.fft.irfft(X * w, frame)
        out[pos: pos + frame] += y * win * amp
        pos += hop
    # normalise ola window
    envsum = np.zeros(n + frame)
    win2 = win * win
    for i in range(nfr):
        envsum[i * hop: i * hop + frame] += win2
    envsum = np.maximum(envsum, 1e-3)
    out = (out / envsum)[:n]
    out = hp(out, 90, 1) * 0.5
    # extra smooth fade
    nf = int(0.02 * SR)
    out[:nf] *= np.linspace(0, 1, nf)
    out[-nf:] *= np.linspace(1, 0, nf)
    if noise_col > 0:
        out = out + 0.0 * noise_col
    x = pan2(out)
    return reverb(x, wet=wet, decay=decay, seed=seed + 4, damp=5200)


# ── paper / wood / hands ────────────────────────────────────────────────────
def _grain(rng, glen, lo, hi, bw=0.9):
    gn = int(glen * SR)
    t = np.arange(gn) / SR
    g = rng.standard_normal(gn) * np.hanning(gn)
    fc = np.sqrt(lo * hi) * rng.uniform(0.85, 1.15)
    freqs = np.fft.rfftfreq(gn, 1.0 / SR)
    logf = np.log2(np.maximum(freqs, 30.0))
    w = np.exp(-0.5 * ((logf - np.log2(fc)) / bw) ** 2)
    return np.fft.irfft(np.fft.rfft(g) * w, gn)


def paper_card(seed=0, dur=0.24, lo=1500.0, hi=5200.0, flip=1.0):
    rng = np.random.default_rng(seed)
    n = int((dur + 0.28) * SR)
    out = np.zeros(n)
    t = np.arange(n) / SR
    # main flap: quick rise + flutter decay
    base = bp(rng.standard_normal(n), lo, hi, 2)
    env = (1 - np.exp(-t / 0.012)) * np.exp(-t / (dur * 0.38))
    env *= 0.72 + 0.28 * np.sin(2 * np.pi * 24 * t + rng.uniform(0, 3)) * np.exp(-t / 0.08)
    out += base * env
    # two tiny trailing grains
    for k in range(2):
        pos = int((dur * (0.45 + 0.22 * k + rng.uniform(-0.05, 0.05))) * SR)
        g = _grain(rng, 0.035, lo, hi * 0.9, 0.8) * (0.32 - 0.09 * k) * flip
        m = min(len(g), n - pos)
        if m > 0:
            out[pos: pos + m] += g[:m]
    out = hp(out, 320, 1)
    out = out / 3.5
    nf = int(0.03 * SR)
    out[-nf:] *= np.linspace(1, 0, nf)
    return reverb(pan2(out * 0.75), wet=0.14, decay=0.9, seed=seed + 1, damp=6200)


def paper_rustle(dur=1.6, density=16, lo=1300.0, hi=5600.0, seed=0, rise=0.6):
    rng = np.random.default_rng(seed)
    n = int((dur + 0.35) * SR)
    out = np.zeros(n)
    for k in range(density):
        u = rng.uniform(0, 1)
        # more grains toward `rise`
        uu = u ** (1.0 + 1.3 * rise)
        pos = int(uu * dur * SR)
        gn = int(rng.uniform(0.018, 0.055) * SR)
        g = _grain(rng, gn / SR, lo, hi, rng.uniform(0.6, 1.0))
        amp = rng.uniform(0.35, 1.0) * (0.6 + 0.4 * np.sin(np.pi * min(1, uu * 1.2)))
        m = min(len(g), n - pos)
        if m > 0:
            out[pos: pos + m] += g[:m] * amp
    out = hp(out, 380, 1)
    out = np.tanh(out * 2.2) * 0.45
    nf = int(0.06 * SR)
    out[-nf:] *= np.linspace(1, 0, nf)
    return reverb(pan2(out), wet=0.16, decay=1.1, seed=seed + 2, damp=6000)


def wood_tap(freq=520.0, dur=0.28, seed=0, hard=0.5):
    rng = np.random.default_rng(seed)
    t = _t(dur + 0.2)
    f = freq * (1.0 + 0.12 * np.exp(-t / 0.008))
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t / (0.035 + 0.02 * (1 - hard)))
    body += 0.30 * np.sin(2.4 * ph) * np.exp(-t / 0.02)
    atk = 1 - np.exp(-t / 0.0015)
    click = bp(rng.standard_normal(len(t)), 900, 4200, 2) * np.exp(-t / 0.005) * (0.12 + 0.28 * hard)
    x = (body * atk + click) * 0.75
    x = hp(x, 120, 1)
    return reverb(pan2(x), wet=0.14, decay=0.9, seed=seed + 2, damp=4200)


def stamp(pitch=140.0, dur=0.3, seed=0, slap=0.35):
    rng = np.random.default_rng(seed)
    t = _t(dur + 0.25)
    f = pitch * (1.0 + 0.85 * np.exp(-t / 0.018))
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t / 0.052) + 0.4 * np.sin(2.15 * ph) * np.exp(-t / 0.02)
    atk = 1 - np.exp(-t / 0.002)
    sl = bp(rng.standard_normal(len(t)), 700, 2600, 2) * np.exp(-t / 0.011) * slap
    x = np.tanh((body * atk * 0.9 + sl)) * 0.72
    x = lp(x, 2100, 1)
    x = hp(x, 55, 1)
    return reverb(pan2(x), wet=0.10, decay=0.7, seed=seed + 3, damp=2400)


def row_tock(freq=640.0, dur=0.32, seed=0, body=0.5):
    rng = np.random.default_rng(seed)
    t = _t(dur + 0.25)
    f = freq * (1.0 + 0.06 * np.exp(-t / 0.01))
    ph = 2 * np.pi * np.cumsum(f) / SR
    tone = np.sin(ph) * np.exp(-t / 0.045) + 0.26 * np.sin(2.3 * ph) * np.exp(-t / 0.02)
    atk = 1 - np.exp(-t / 0.0018)
    low = np.sin(2 * np.pi * 138 * t) * np.exp(-t / 0.05) * body
    tick = bp(rng.standard_normal(len(t)), 1500, 4200, 2) * np.exp(-t / 0.004) * 0.16
    x = (tone * atk * 0.8 + low + tick) * 0.7
    x = hp(x, 70, 1)
    return reverb(pan2(x), wet=0.12, decay=0.8, seed=seed + 2, damp=3600)


def hand_tap(pitch=165.0, dur=0.26, seed=0, slap=0.3):
    rng = np.random.default_rng(seed)
    t = _t(dur + 0.25)
    f = pitch * (1.0 + 0.7 * np.exp(-t / 0.02))
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t / 0.062) + 0.30 * np.sin(1.59 * ph) * np.exp(-t / 0.03)
    atk = 1 - np.exp(-t / 0.0025)
    skin = bp(rng.standard_normal(len(t)), 320, 1800, 2) * np.exp(-t / 0.013) * slap
    x = np.tanh((body * atk + skin)) * 0.72
    x = lp(x, 2400, 1)
    x = hp(x, 55, 1)
    return reverb(pan2(x), wet=0.15, decay=0.9, seed=seed + 3, damp=3000)


def shaker(seed=0, dur=0.075, fc=5600.0, bw=0.5):
    rng = np.random.default_rng(seed)
    n = int((dur + 0.03) * SR)
    t = np.arange(n) / SR
    x = rng.standard_normal(n)
    freqs = np.fft.rfftfreq(n, 1.0 / SR)
    w = np.exp(-0.5 * ((np.log2(np.maximum(freqs, 30.0)) - np.log2(fc)) / bw) ** 2)
    x = np.fft.irfft(np.fft.rfft(x) * w, n)
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.4 * np.exp(-t / (dur * 0.7))
    x = x * env
    x = hp(x, 1800, 1)
    return pan2(x * 0.42)


def shaker_roll(seed=0, count=6, gap=0.055, fc=5400.0, swell=True):
    rng = np.random.default_rng(seed)
    total = int((count * gap + 0.25) * SR)
    out = np.zeros((total, 2))
    for k in range(count):
        s = shaker(seed * 13 + k, dur=0.065 + rng.uniform(0, 0.015), fc=fc * rng.uniform(0.9, 1.1))
        amp = (0.45 + 0.55 * np.sin(np.pi * (k + 1) / (count + 1))) if swell else 0.85
        pos = int(k * gap * SR)
        out[pos: pos + len(s)] += s * amp
    return reverb(out, wet=0.12, decay=0.8, seed=seed + 1, damp=6000)


# ── digital / glass UI (Kit C) ──────────────────────────────────────────────
def ui_blip(freq, dur=0.18, glide=1.035, fm=0.35, seed=0, wet=0.16):
    t = _t(dur + 0.28)
    f_curve = freq * glide ** np.clip(t / 0.025, 0, 1)
    ph = 2 * np.pi * np.cumsum(f_curve) / SR
    env = (1 - np.exp(-t / 0.0025)) * np.exp(-t / (dur * 0.34))
    mod = fm * np.exp(-t / 0.02) * np.sin(2 * ph)
    x = np.sin(ph + mod) + 0.16 * np.sin(2 * ph) * np.exp(-t / (dur * 0.16))
    x = x * env * 0.68
    nf = int(0.02 * SR)
    x[-nf:] *= np.linspace(1, 0, nf)
    return reverb(pan2(x), wet=wet, decay=1.0, seed=seed + 4, damp=6200)


def ui_arp(freqs, gap=0.062, dur=0.2, glide=1.03, fm=0.3, seed=0, wet=0.2):
    total = int((len(freqs) * gap + dur + 0.45) * SR)
    out = np.zeros((total, 2))
    for i, f in enumerate(freqs):
        s = ui_blip(f, dur=dur, glide=glide, fm=fm, seed=seed + i * 7, wet=wet)
        pos = int(i * gap * SR)
        amp = 0.85 + 0.15 * i / max(1, len(freqs) - 1)
        m = min(len(s), total - pos)
        out[pos: pos + m] += s[:m] * amp
    return out


def data_pop(freq, dur=0.3, seed=0):
    t = _t(dur + 0.32)
    f = freq * (1.0 - 0.055 * np.exp(-t / 0.02))
    ph = 2 * np.pi * np.cumsum(f) / SR
    env = (1 - np.exp(-t / 0.002)) * np.exp(-t / (dur * 0.3))
    x = (np.sin(ph) + 0.22 * np.sin(2 * ph) * np.exp(-t / 0.04) + 0.08 * np.sin(3 * ph) * np.exp(-t / 0.02)) * env * 0.7
    x = hp(x, 160, 1)
    return reverb(pan2(x), wet=0.2, decay=1.2, seed=seed + 2, damp=5800)


def key_tap(seed=0, pitch=190.0):
    rng = np.random.default_rng(seed)
    t = _t(0.10)
    click = bp(rng.standard_normal(len(t)), 1400, 4200, 2) * np.exp(-t / 0.0045)
    body = np.sin(2 * np.pi * pitch * t) * np.exp(-t / 0.016)
    x = click * 0.5 + body * 0.55
    # second softer release tick
    pos = int(0.034 * SR)
    x[pos:] += click[: len(t) - pos] * 0.35
    x[: int(0.001 * SR)] *= np.linspace(0, 1, int(0.001 * SR))
    nf = int(0.02 * SR)
    x[-nf:] *= np.linspace(1, 0, nf)
    return reverb(pan2(x * 0.6), wet=0.06, decay=0.4, seed=seed + 1, damp=5000)


def date_tick(seed=0, pitch=980.0):
    rng = np.random.default_rng(seed)
    out = np.zeros(int(0.22 * SR))
    for k, (dt, amp) in enumerate(((0.0, 1.0), (0.05, 0.7))):
        t = _t(0.07)
        tick = bp(rng.standard_normal(len(t)), 2400, 5200, 2) * np.exp(-t / 0.006) * 0.5
        ping = np.sin(2 * np.pi * pitch * (1.0 - 0.06 * k) * t) * np.exp(-t / 0.016) * 0.6
        g = (tick + ping) * amp
        pos = int(dt * SR)
        out[pos: pos + len(g)] += g
    out[: int(0.001 * SR)] *= np.linspace(0, 1, int(0.001 * SR))
    return reverb(pan2(out * 0.6), wet=0.12, decay=0.7, seed=seed + 3, damp=5600)


def signal_ping(f1, f2, dur=1.1, gap=0.13, seed=0):
    total = int((gap + dur + 0.5) * SR)
    out = np.zeros((total, 2))
    for i, f in enumerate((f1, f2)):
        t = _t(dur)
        ph = 2 * np.pi * f * t
        env = (1 - np.exp(-t / 0.012)) * np.exp(-t / (dur * 0.42))
        x = (np.sin(ph) + 0.30 * np.sin(2 * ph) * np.exp(-t / 0.15) + 0.10 * np.sin(3 * ph) * np.exp(-t / 0.06)) * env
        x = lp(x, 4200, 1)
        s = pan2(x * 0.6)
        pos = int(i * gap * SR)
        m = min(len(s), total - pos)
        out[pos: pos + m] += s[:m] * (0.8 if i == 0 else 1.0)
    return reverb(out, wet=0.26, decay=1.5, seed=seed + 4, damp=4600)


def shimmer(freqs, dur=1.6, rise=0.45, seed=0, air=0.5, wet=0.34):
    rng = np.random.default_rng(seed)
    n = int((rise + dur + 0.8) * SR)
    out = np.zeros((n, 2))
    for note in freqs:
        f = nf(note)
        onset = rng.uniform(0, rise)
        t = _t(dur + 0.5)
        env = (1 - np.exp(-t / 0.035)) * np.exp(-t / (dur * 0.36))
        gl = np.zeros_like(t)
        gr = np.zeros_like(t)
        for r_, a, tau in zip((1.0, 2.76, 5.40, 8.93), (1.0, 0.45, 0.20, 0.08),
                              (dur * 0.36, dur * 0.20, dur * 0.10, dur * 0.05)):
            ph = rng.uniform(0, 1.1)
            gl += a * np.sin(2 * np.pi * f * r_ * 0.999 * t + ph) * np.exp(-t / tau)
            gr += a * np.sin(2 * np.pi * f * r_ * 1.001 * t + ph * 0.8) * np.exp(-t / tau)
        s = np.stack([gl, gr], axis=1) * env[:, None] * 0.32
        pos = int(onset * SR)
        m = min(len(s), n - pos)
        out[pos: pos + m] += s[:m]
    if air > 0:
        t = np.arange(n) / SR
        aenv = np.sin(np.pi * np.clip((t - 0.02) / (rise + dur * 0.5), 0, 1)) ** 1.6
        ns = hp(rng.standard_normal((n, 2)), 5200, 1) * aenv[:, None] * 0.035 * air
        out += ns
    return reverb(out, wet=wet, decay=2.2, seed=seed + 8, damp=6400)


def digital_swoosh(dur=0.45, f0=1300.0, f1=5200.0, seed=0, peak=0.34, bw=0.55):
    return airy(dur=dur, f0=f0, f1=f1, peak=peak, bw=bw, seed=seed, wet=0.16, decay=0.9)


# ── registry ────────────────────────────────────────────────────────────────
TARGET_PEAK = 0.70


def render(name, **params):
    y = _REGISTRY[name](**params)
    m = np.max(np.abs(y))
    if m > 1e-9:
        y = y * (TARGET_PEAK / m)
    return y


_REGISTRY = {
    "marimba": marimba,
    "kalimba": kalimba,
    "bell": bell,
    "piano": piano,
    "pad": pad,
    "sub": sub,
    "airy": airy,
    "paper_card": paper_card,
    "paper_rustle": paper_rustle,
    "wood_tap": wood_tap,
    "stamp": stamp,
    "row_tock": row_tock,
    "hand_tap": hand_tap,
    "shaker": shaker,
    "shaker_roll": shaker_roll,
    "ui_blip": ui_blip,
    "ui_arp": ui_arp,
    "data_pop": data_pop,
    "key_tap": key_tap,
    "date_tick": date_tick,
    "signal_ping": signal_ping,
    "shimmer": shimmer,
    "digital_swoosh": digital_swoosh,
}


if __name__ == "__main__":
    # quick self-check: generate every voice once, report duration / peak / rms
    import time

    tests = [
        ("marimba", {"freq": nf("C5")}),
        ("kalimba", {"freq": nf("G5")}),
        ("bell", {"freq": nf("E6")}),
        ("piano", {"freq": nf("C4")}),
        ("pad", {"notes": ("C3", "G3", "E4", "B4")}),
        ("sub", {"f0": 52.0}),
        ("airy", {"dur": 0.6, "f0": 400, "f1": 1800}),
        ("paper_card", {}),
        ("paper_rustle", {"dur": 1.6}),
        ("wood_tap", {}),
        ("stamp", {}),
        ("row_tock", {}),
        ("hand_tap", {}),
        ("shaker", {}),
        ("shaker_roll", {}),
        ("ui_blip", {"freq": nf("E6")}),
        ("ui_arp", {"freqs": (nf("E6"), nf("B6"), nf("E7"))}),
        ("data_pop", {"freq": nf("G5")}),
        ("key_tap", {}),
        ("date_tick", {}),
        ("signal_ping", {"f1": nf("E5"), "f2": nf("B5")}),
        ("shimmer", {"freqs": ("C6", "E6", "G6")}),
        ("digital_swoosh", {}),
    ]
    for name, p in tests:
        t0 = time.time()
        y = render(name, **p)
        dt = time.time() - t0
        peak = 20 * np.log10(np.max(np.abs(y)) + 1e-9)
        rms = 20 * np.log10(np.sqrt(np.mean(y ** 2)) + 1e-9)
        print(f"{name:15s} dur={len(y)/SR:5.2f}s peak={peak:6.1f} dB rms={rms:6.1f} dB  ({dt*1000:.0f} ms)")
