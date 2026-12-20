"""Build the SparkL Lens Data Hub master audio mix.

Places the processed voiceover clips, a looped CC0 music bed with sidechain
ducking, and six chapters of designed sound effects (synth_sfx.py + one bundled
typing texture) into one 231.45 s 48 kHz stereo WAV.

Usage:  python tools/build_mix.py
Output: assets/audio/master_mix.wav (48 kHz, 24-bit stereo) + tools/mix_report.json
"""

import json
import os
import re
import subprocess
import sys
import tempfile

import numpy as np
from scipy.io import wavfile
from scipy.ndimage import minimum_filter1d

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import synth_sfx as sx  # noqa: E402
from synth_sfx import nf  # noqa: E402

SR = 48000
DURATION = 231.45
N = int(round(SR * DURATION))

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO = os.path.join(ROOT, "assets", "audio")
VO_DIR = os.path.join(AUDIO, "vo")
SFX_DIR = os.path.join(AUDIO, "sfx")
MUSIC = os.path.join(AUDIO, "music", "overlook.mp3")
OUT = os.path.join(AUDIO, "master_mix.wav")
REPORT = os.path.join(ROOT, "tools", "mix_report.json")

# ── timeline ────────────────────────────────────────────────────────────────
SCENES = [
    ("s01-open", 0.00, 7.20),
    ("s02-team", 7.20, 21.00),
    ("s03-ngo", 28.20, 15.65),
    ("s04-problem", 43.85, 27.20),
    ("s05-reveal", 71.05, 14.80),
    ("s06-uid", 85.85, 17.60),
    ("s07-progress", 103.45, 23.50),
    ("s08-tracker", 126.95, 24.90),
    ("s09-educators", 151.85, 22.20),
    ("s10-feedback", 174.05, 16.00),
    ("s11-next", 190.05, 24.40),
    ("s12-close", 214.45, 17.00),
]
S = {name: start for name, start, _ in SCENES}

VO_PLACEMENTS = [
    ("s01_vismay", 0.35),
    ("s02_vismay", 7.55),
    ("s02_aashrith", 15.15),
    ("s02_sufiyan", 19.05),
    ("s02_hajira", 22.25),
    ("s03_vismay", 28.65),
    ("s04_sufiyan", 44.15),
    ("s05_aashrith", 71.45),
    ("s06_aashrith", 86.30),
    ("s07_sufiyan", 103.90),
    ("s08_hajira", 127.37),
    ("s09_hajira", 152.30),
    ("s10_vismay", 174.45),
    ("s11_sufiyan", 190.47),
    ("s12_vismay", 215.00),
]
VO_TARGET_LUFS = -17.0
VO_LIMIT_CEILING_DB = -2.4

# ── music design ────────────────────────────────────────────────────────────
MUSIC_BASE_DB = -5.2        # music bed when nobody is speaking
MUSIC_DUCK_DB = 5.6         # extra attenuation while VO is active
MUSIC_LOOP_END = 70.0       # source cut before the track's own outro fade
MUSIC_LOOP_XFADE = 2.0

# ── SFX cue helpers ─────────────────────────────────────────────────────────
# name = synth_sfx voice, or "bundle:<filename>" for the one bundled texture (typing).
CUES = []


def add(t, name, gain_db, pan=0.0, **kw):
    CUES.append({"t": round(float(t), 3), "name": name, "gain_db": float(gain_db), "pan": float(pan), "params": kw})


def pad(notes, **kw):
    return dict(notes=tuple(notes), **kw)


def note(x):
    return nf(x) if isinstance(x, str) else float(x)


# ════════════════════════════════════════════════════════════════════════════
# KIT A — Warm organic (s01–s02, 0:00–0:28): marimba, bell, shimmer, pads, soft sub
# ════════════════════════════════════════════════════════════════════════════
S1 = S["s01-open"]
add(S1 + 0.28, "sub", -16.0, f0=49.0, dur=1.8, attack=0.03, tau=0.55, thump=0.25, sweep=1.6, seed=1)
add(S1 + 2.72, "shimmer", -17.5, freqs=("C6", "E6", "G6"), dur=1.5, rise=0.42, seed=2)
add(S1 + 3.08, "bell", -15.5, freq=note("G5"), dur=1.7, seed=3)
add(S1 + 4.44, "marimba", -17.0, freq=note("C5"), dur=0.8, seed=4, pan=-0.1)
add(S1 + 5.46, "marimba", -18.0, freq=note("E5"), dur=0.8, seed=5, pan=0.1)
add(S1 + 7.08, "airy", -12.5, dur=0.55, f0=420.0, f1=1500.0, peak=0.42, bw=0.9, seed=6)

S2 = S["s02-team"]
add(S2 + 2.30, "pad", -17.5, **pad(("C3", "G3", "E4", "B4"), dur=2.2, attack=0.35, release=0.9, cutoff=1500, seed=11, wet=0.3))
add(S2 + 2.30, "marimba", -15.0, freq=note("C5"), dur=0.9, seed=12)
# each speaker: two rising marimba notes (C–D–E–G motif)
add(S2 + 4.66, "marimba", -13.5, freq=note("C5"), dur=0.95, seed=13, pan=-0.18)
add(S2 + 5.80, "marimba", -16.0, freq=note("E5"), dur=0.95, seed=14, pan=-0.18)
add(S2 + 8.22, "marimba", -13.5, freq=note("D5"), dur=0.95, seed=15, pan=-0.06)
add(S2 + 8.95, "marimba", -16.0, freq=note("G5"), dur=0.95, seed=16, pan=-0.06)
add(S2 + 12.30, "marimba", -13.5, freq=note("E5"), dur=0.95, seed=17, pan=0.06)
add(S2 + 12.90, "marimba", -16.0, freq=note("A5"), dur=0.95, seed=18, pan=0.06)
add(S2 + 16.12, "marimba", -13.5, freq=note("G5"), dur=0.95, seed=19, pan=0.18)
add(S2 + 17.16, "marimba", -15.5, freq=note("C6"), dur=1.0, seed=20, pan=0.18)
# all together
add(S2 + 19.64, "pad", -17.5, **pad(("C3", "G3", "D4", "E4"), dur=2.0, attack=0.3, release=0.8, cutoff=1600, seed=21, wet=0.3))
add(S2 + 19.66, "marimba", -16.0, freq=note("C5"), dur=0.85, seed=22)
add(S2 + 19.78, "marimba", -16.0, freq=note("E5"), dur=0.85, seed=23)
add(S2 + 19.90, "marimba", -15.0, freq=note("G5"), dur=0.9, seed=24)
add(S2 + 20.82, "airy", -12.5, dur=0.55, f0=450.0, f1=1600.0, peak=0.42, bw=0.9, seed=25)

# ════════════════════════════════════════════════════════════════════════════
# KIT B — Paper & wood (s03–s04, 0:28–1:11): pads, wood taps, paper cards, rustles, thumps
# ════════════════════════════════════════════════════════════════════════════
S3 = S["s03-ngo"]
add(S3 + 0.92, "pad", -18.5, **pad(("F2", "C3", "A3", "E4"), dur=2.4, attack=0.4, release=0.9, cutoff=1200, seed=31))
add(S3 + 2.78, "wood_tap", -14.5, freq=440.0, dur=0.26, seed=32, hard=0.35, pan=-0.25)
for i, rel in enumerate((3.86, 4.40, 4.94, 5.48, 6.02, 6.56)):
    add(S3 + rel, "paper_card", -13.0 + (0.6 if i % 2 else 0.0), pan=(-0.3 if i % 2 == 0 else 0.3),
        seed=33 + i, dur=0.22 + 0.02 * (i % 3), flip=1.0 - 0.05 * i)
add(S3 + 10.22, "wood_tap", -14.5, freq=note("C5"), dur=0.26, seed=41, hard=0.45, pan=-0.2)
add(S3 + 10.96, "wood_tap", -14.5, freq=note("E5"), dur=0.26, seed=42, hard=0.45, pan=-0.1)
add(S3 + 12.06, "wood_tap", -14.0, freq=note("G5"), dur=0.26, seed=43, hard=0.5, pan=0.0)
add(S3 + 13.02, "wood_tap", -15.5, freq=note("C6"), dur=0.26, seed=44, hard=0.5, pan=-0.1)
add(S3 + 13.02, "pad", -20.0, **pad(("F3", "A3", "C4", "G4"), dur=1.6, attack=0.25, release=0.7, cutoff=1500, seed=45))
add(S3 + 15.42, "airy", -13.5, dur=0.5, f0=800.0, f1=2400.0, peak=0.4, bw=1.1, seed=46)

S4 = S["s04-problem"]
add(S4 + 0.30, "sub", -15.5, f0=46.0, dur=1.6, tau=0.42, attack=0.01, thump=0.5, seed=51)
add(S4 + 4.25, "paper_card", -12.5, seed=52, dur=0.26, pan=-0.1)
add(S4 + 4.25, "wood_tap", -16.0, freq=300.0, dur=0.26, seed=53, hard=0.3, pan=-0.1)
for i, rel in enumerate((6.22, 7.70, 8.74, 9.56, 10.52)):
    add(S4 + rel, "paper_card", (-12.5 if i % 2 == 0 else -13.0), pan=(-0.35, 0.3, -0.15, 0.38, -0.28)[i],
        seed=54 + i, dur=(0.24, 0.28, 0.22, 0.30, 0.24)[i], flip=0.95)
add(S4 + 12.42, "wood_tap", -15.5, freq=392.0, dur=0.26, seed=60, hard=0.35, pan=-0.2)
add(S4 + 14.30, "paper_rustle", -12.0, dur=1.9, density=22, seed=61, rise=0.6)
add(S4 + 14.35, "airy", -16.0, dur=1.6, f0=600.0, f1=1500.0, peak=0.55, bw=1.0, seed=62)
for i, rel in enumerate((18.98, 20.10, 21.68)):
    add(S4 + rel, "sub", (-14.5, -14.5, -14.0)[i], f0=(58.0, 52.0, 45.0)[i], dur=0.95, tau=0.22, thump=0.35, seed=63 + i)
add(S4 + 23.80, "sub", -14.5, f0=44.0, dur=2.0, tau=0.6, attack=0.012, thump=0.45, seed=67)
add(S4 + 23.82, "pad", -18.0, **pad(("A2", "E3", "A3", "C4"), dur=2.6, attack=0.5, release=1.0, cutoff=1100, seed=68, wet=0.36))
add(S4 + 26.93, "airy", -13.5, dur=0.5, f0=800.0, f1=2300.0, peak=0.4, bw=1.1, seed=69)

# ════════════════════════════════════════════════════════════════════════════
# KIT C — Glass & digital (s05–s07, 1:11–2:07): sub, shimmer, glass bell, blips/arps, data pops
# ════════════════════════════════════════════════════════════════════════════
S5 = S["s05-reveal"]
add(S5 + 0.72, "sub", -14.5, f0=48.0, dur=1.7, tau=0.4, attack=0.012, thump=0.45, sweep=2.2, seed=71)
add(S5 + 0.74, "shimmer", -14.5, freqs=("C6", "E6", "G6", "C7"), dur=1.5, rise=0.45, seed=72)
add(S5 + 0.94, "bell", -13.5, freq=note("E6"), dur=1.8, glass=1.2, seed=73)
add(S5 + 1.76, "ui_arp", -17.5, freqs=(note("G6"), note("C7")), gap=0.07, dur=0.22, seed=74)
for i, rel in enumerate((4.72, 5.48, 6.26)):
    add(S5 + rel, "ui_blip", (-14.5, -14.5, -14.0)[i], freq=(note("C6"), note("E6"), note("G6"))[i],
        dur=0.2, glide=1.035, fm=0.35, seed=75 + i, pan=(-0.2, 0.0, 0.2)[i])
add(S5 + 8.20, "ui_arp", -16.0, freqs=(note("G6"), note("C7")), gap=0.065, dur=0.18, seed=78)
add(S5 + 9.88, "ui_blip", -15.5, freq=note("E6"), dur=0.18, seed=79)
add(S5 + 11.64, "ui_arp", -15.5, freqs=(note("C6"), note("E6"), note("G6")), gap=0.062, dur=0.2, seed=80)
add(S5 + 14.56, "digital_swoosh", -12.5, dur=0.42, f0=1400.0, f1=4800.0, seed=81)

S6 = S["s06-uid"]
add(S6 + 4.20, "bundle:typing", -4.5, pan=0.2)
add(S6 + 5.38, "key_tap", -12.0, seed=91, pitch=195.0, pan=0.2)
add(S6 + 5.52, "key_tap", -11.0, seed=92, pitch=205.0, pan=0.2)
add(S6 + 5.64, "key_tap", -12.0, seed=93, pitch=188.0, pan=0.2)
add(S6 + 5.70, "ui_arp", -12.5, freqs=(note("E6"), note("B6"), note("E7")), gap=0.06, dur=0.24, seed=94, pan=0.15)
add(S6 + 7.95, "digital_swoosh", -15.5, dur=0.42, f0=1200.0, f1=4600.0, seed=95)
for i, rel in enumerate((10.50, 11.62, 13.20, 14.16, 15.30)):
    add(S6 + rel, "ui_blip", -18.0, freq=note(("C6", "D6", "E6", "G6", "A6")[i]), dur=0.16, glide=1.025, fm=0.28,
        seed=96 + i, pan=-0.28)
add(S6 + 17.48, "digital_swoosh", -12.5, dur=0.42, f0=1400.0, f1=4800.0, seed=101)

S7 = S["s07-progress"]
for i, rel in enumerate((2.92, 3.58, 4.08)):
    add(S7 + rel, "data_pop", (-14.0, -14.0, -13.5)[i], freq=note(("G5", "A5", "C6")[i]), dur=0.3, seed=111 + i, pan=-0.28)
add(S7 + 4.70, "data_pop", -16.5, freq=note("E5"), dur=0.3, seed=114, pan=-0.28)
add(S7 + 7.94, "digital_swoosh", -15.5, dur=0.42, f0=1300.0, f1=4700.0, seed=115)
add(S7 + 10.48, "date_tick", -14.0, pitch=1040.0, seed=116, pan=-0.28)
add(S7 + 11.22, "date_tick", -14.0, pitch=880.0, seed=117, pan=-0.28)
add(S7 + 12.18, "digital_swoosh", -16.0, dur=0.38, f0=1600.0, f1=5200.0, seed=118)
add(S7 + 12.60, "data_pop", -14.5, freq=note("E6"), dur=0.28, seed=119, pan=0.15)
add(S7 + 13.56, "ui_blip", -16.0, freq=note("C6"), dur=0.16, seed=120, pan=-0.28)
add(S7 + 16.12, "data_pop", -14.5, freq=note("E6"), dur=0.28, seed=121, pan=0.12)
add(S7 + 16.80, "date_tick", -16.0, pitch=1175.0, seed=122, pan=-0.28)
add(S7 + 18.86, "ui_blip", -17.0, freq=note("G6"), dur=0.16, seed=123, pan=-0.28)
add(S7 + 19.02, "ui_arp", -14.5, freqs=(note("C6"), note("E6"), note("G6")), gap=0.07, dur=0.22, seed=124)
add(S7 + 20.90, "ui_blip", -19.0, freq=note("C6"), dur=0.16, seed=125)
add(S7 + 23.36, "digital_swoosh", -12.5, dur=0.42, f0=1400.0, f1=4800.0, seed=126)

# ════════════════════════════════════════════════════════════════════════════
# KIT D — Stamp & page (s08-tracker, 2:07–2:32): page air, row tocks, stamps, signal ping
# ════════════════════════════════════════════════════════════════════════════
S8 = S["s08-tracker"]
add(S8 + 0.16, "airy", -15.5, dur=0.5, f0=900.0, f1=2500.0, peak=0.4, bw=1.1, seed=131)
for i, rel in enumerate((0.98, 1.46, 1.94, 2.42, 2.90)):
    add(S8 + rel, "row_tock", (-9.0, -9.5, -9.5, -10.0, -10.5)[i], freq=(note("D5"), note("E5"), note("G5"), note("A5"), note("C6"))[i],
        dur=0.3, seed=132 + i, pan=0.15)
add(S8 + 3.44, "stamp", -11.0, pitch=210.0, dur=0.25, seed=137, slap=0.3, pan=-0.15)
add(S8 + 7.92, "airy", -16.0, dur=0.5, f0=850.0, f1=2400.0, peak=0.4, bw=1.1, seed=138)
for i, rel in enumerate((10.02, 11.45, 12.43, 13.63)):
    add(S8 + rel, "row_tock", (-10.0, -10.5, -10.5, -11.0)[i], freq=(note("C5"), note("D5"), note("E5"), note("G5"))[i],
        dur=0.3, seed=139 + i, pan=(-0.15, 0.15, -0.15, 0.15)[i])
add(S8 + 16.92, "airy", -16.0, dur=0.5, f0=900.0, f1=2500.0, peak=0.4, bw=1.1, seed=143)
add(S8 + 17.08, "stamp", -12.0, pitch=150.0, dur=0.2, seed=144, slap=0.25, pan=-0.15)
add(S8 + 17.38, "stamp", -12.0, pitch=165.0, dur=0.2, seed=145, slap=0.25, pan=0.05)
add(S8 + 18.90, "row_tock", -12.0, freq=note("E5"), dur=0.28, seed=146, pan=-0.3)
add(S8 + 20.26, "row_tock", -12.0, freq=note("G5"), dur=0.28, seed=147, pan=-0.3)
add(S8 + 20.36, "signal_ping", -11.5, f1=note("E5"), f2=note("B5"), dur=1.1, gap=0.13, seed=148, pan=0.25)
add(S8 + 21.92, "stamp", -11.5, pitch=180.0, dur=0.2, seed=149, slap=0.25, pan=0.2)
add(S8 + 24.46, "airy", -13.5, dur=0.5, f0=800.0, f1=2300.0, peak=0.4, bw=1.1, seed=150)

# ════════════════════════════════════════════════════════════════════════════
# KIT E — Kalimba & hand (s09-educators, 2:32–2:54): kalimba, hand taps, shakers, pad
# ════════════════════════════════════════════════════════════════════════════
S9 = S["s09-educators"]
add(S9 + 0.18, "kalimba", -13.5, freq=note("C5"), dur=1.0, seed=151, pan=-0.15)
add(S9 + 0.34, "kalimba", -15.0, freq=note("G5"), dur=1.0, seed=152, pan=-0.05)
add(S9 + 4.07, "hand_tap", -11.5, pitch=170.0, dur=0.26, seed=153, pan=-0.1)
add(S9 + 5.06, "shaker", -12.0, seed=154, dur=0.075, pan=-0.2)
add(S9 + 5.78, "kalimba", -12.5, freq=note("E5"), dur=1.0, seed=155, pan=-0.15)
add(S9 + 6.86, "kalimba", -12.5, freq=note("G5"), dur=1.0, seed=156, pan=-0.15)
add(S9 + 7.72, "kalimba", -12.5, freq=note("A5"), dur=1.0, seed=157, pan=-0.15)
add(S9 + 8.16, "shaker_roll", -12.0, seed=158, count=4, gap=0.05, fc=5600.0)
add(S9 + 8.56, "kalimba", -12.5, freq=note("C6"), dur=1.0, seed=159, pan=-0.15)
add(S9 + 9.78, "hand_tap", -13.0, pitch=150.0, dur=0.26, seed=160, pan=-0.1)
add(S9 + 10.90, "shaker_roll", -11.5, seed=161, count=6, gap=0.052, fc=5400.0)
add(S9 + 11.04, "pad", -17.5, **pad(("C3", "G3", "E4", "G4"), dur=2.4, attack=0.4, release=0.9, cutoff=1300, seed=162))
add(S9 + 11.25, "kalimba", -12.5, freq=note("E5"), dur=1.0, seed=163, pan=-0.15)
add(S9 + 11.37, "kalimba", -14.0, freq=note("G5"), dur=1.0, seed=164, pan=-0.05)
add(S9 + 15.10, "shaker_roll", -12.5, seed=165, count=4, gap=0.048, fc=5600.0)
add(S9 + 15.22, "hand_tap", -11.0, pitch=160.0, dur=0.26, seed=166, pan=0.1)
add(S9 + 15.52, "shaker", -12.0, seed=167, dur=0.075, pan=0.15)
add(S9 + 15.78, "kalimba", -13.0, freq=note("C5"), dur=1.0, seed=168, pan=-0.15)
add(S9 + 15.95, "kalimba", -13.5, freq=note("A5"), dur=1.0, seed=169, pan=-0.1)
add(S9 + 16.42, "kalimba", -12.5, freq=note("E5"), dur=1.0, seed=170, pan=-0.15)
add(S9 + 17.15, "kalimba", -13.5, freq=note("G5"), dur=1.0, seed=171, pan=-0.1)
add(S9 + 17.30, "kalimba", -12.5, freq=note("C6"), dur=1.0, seed=172, pan=-0.15)
add(S9 + 17.38, "shaker", -12.5, seed=173, dur=0.075, pan=0.15)
add(S9 + 17.46, "hand_tap", -11.5, pitch=185.0, dur=0.26, seed=174, pan=0.12)
add(S9 + 17.95, "kalimba", -15.0, freq=note("A5"), dur=1.0, seed=175, pan=-0.15)
add(S9 + 18.55, "kalimba", -13.5, freq=note("D6"), dur=1.0, seed=176, pan=-0.1)
add(S9 + 18.88, "hand_tap", -13.5, pitch=150.0, dur=0.26, seed=177, pan=0.1)
add(S9 + 19.90, "shaker", -14.0, seed=178, dur=0.075, pan=0.1)
add(S9 + 21.84, "shaker_roll", -12.5, seed=179, count=5, gap=0.05, fc=5300.0)

# ════════════════════════════════════════════════════════════════════════════
# KIT F — Felt piano & brush (s10–s12, 2:54–3:51): piano, brush air, soft bell, pad
# ════════════════════════════════════════════════════════════════════════════
S10 = S["s10-feedback"]
add(S10 + 0.20, "airy", -13.5, dur=0.6, f0=300.0, f1=900.0, peak=0.45, bw=1.3, seed=181)
add(S10 + 4.30, "piano", -14.5, freq=note("C4"), dur=2.0, soft=0.85, seed=182)
add(S10 + 5.90, "piano", -14.0, freq=note("C4"), dur=2.0, soft=0.85, seed=183)
add(S10 + 6.38, "piano", -13.5, freq=note("E4"), dur=2.0, soft=0.85, seed=184)
add(S10 + 7.06, "piano", -13.0, freq=note("G4"), dur=2.2, soft=0.85, seed=185)
add(S10 + 7.74, "piano", -16.5, freq=note("C5"), dur=2.0, soft=0.85, seed=186)
add(S10 + 10.92, "airy", -15.0, dur=0.38, f0=350.0, f1=950.0, peak=0.42, bw=1.2, seed=187)
add(S10 + 10.96, "piano", -14.0, freq=note("A4"), dur=2.0, soft=0.85, seed=188, pan=0.2)
add(S10 + 13.12, "airy", -15.0, dur=0.38, f0=350.0, f1=1000.0, peak=0.42, bw=1.2, seed=189)
add(S10 + 13.16, "piano", -13.5, freq=note("C5"), dur=2.0, soft=0.85, seed=190, pan=0.2)
add(S10 + 15.60, "airy", -13.5, dur=0.5, f0=320.0, f1=900.0, peak=0.42, bw=1.3, seed=191)

S11 = S["s11-next"]
add(S11 + 0.62, "airy", -16.0, dur=0.6, f0=350.0, f1=1000.0, peak=0.4, bw=1.2, seed=201)
for i, f in enumerate(("F3", "A3", "C4")):
    add(S11 + 2.32 + 0.08 * i, "piano", (-16.0, -16.0, -15.5)[i], freq=note(f), dur=2.1, soft=0.82, seed=202 + i, pan=-0.15)
add(S11 + 7.00, "airy", -16.0, dur=0.35, f0=360.0, f1=1000.0, peak=0.42, bw=1.2, seed=206)
for i, f in enumerate(("G3", "C4", "E4")):
    add(S11 + 8.42 + 0.08 * i, "piano", (-16.5, -16.0, -15.5)[i], freq=note(f), dur=2.1, soft=0.82, seed=207 + i)
add(S11 + 12.58, "airy", -14.0, dur=0.62, f0=330.0, f1=1000.0, peak=0.5, bw=1.25, seed=211)
for i, f in enumerate(("G3", "D4", "G4")):
    add(S11 + 14.92 + 0.08 * i, "piano", (-16.5, -16.0, -15.5)[i], freq=note(f), dur=2.1, soft=0.82, seed=212 + i, pan=0.15)
add(S11 + 19.52, "piano", -15.5, freq=note("C5"), dur=2.2, soft=0.9, seed=216, pan=0.1)
add(S11 + 19.54, "bell", -19.5, freq=note("E6"), dur=1.5, glass=0.8, seed=217, pan=0.15)
for i, f in enumerate(("C4", "E4", "G4", "C5")):
    add(S11 + 21.98 + 0.085 * i, "piano", (-15.0, -15.0, -14.5, -14.0)[i], freq=note(f), dur=2.4, soft=0.88, seed=218 + i,
        pan=(-0.1 + 0.07 * i))
add(S11 + 21.98, "pad", -18.5, **pad(("C3", "G3", "D4", "E4"), dur=2.4, attack=0.4, release=0.9, cutoff=1300, seed=222))
add(S11 + 24.18, "airy", -13.5, dur=0.5, f0=320.0, f1=900.0, peak=0.42, bw=1.3, seed=223)

S12 = S["s12-close"]
add(S12 + 0.52, "sub", -15.5, f0=48.0, dur=1.8, tau=0.5, attack=0.02, thump=0.25, seed=231)
add(S12 + 0.54, "piano", -15.0, freq=note("C4"), dur=2.3, soft=0.9, seed=232)
add(S12 + 0.98, "piano", -15.0, freq=note("E4"), dur=2.3, soft=0.9, seed=233)
add(S12 + 1.42, "piano", -14.5, freq=note("G4"), dur=2.3, soft=0.9, seed=234)
add(S12 + 1.70, "piano", -14.0, freq=note("C5"), dur=2.4, soft=0.9, seed=235)
add(S12 + 1.70, "bell", -15.5, freq=note("C6"), dur=1.9, glass=0.9, seed=236)
add(S12 + 2.46, "piano", -16.0, freq=note("A3"), dur=2.2, soft=0.88, seed=237)
add(S12 + 3.96, "piano", -16.0, freq=note("F4"), dur=2.2, soft=0.88, seed=238)
add(S12 + 7.55, "airy", -15.0, dur=0.35, f0=360.0, f1=1000.0, peak=0.42, bw=1.2, seed=239)
add(S12 + 7.58, "piano", -14.5, freq=note("G4"), dur=2.2, soft=0.88, seed=240)
add(S12 + 8.72, "shimmer", -18.0, freqs=("C6", "E6", "G6"), dur=1.3, rise=0.5, seed=241)
add(S12 + 9.94, "piano", -17.0, freq=note("E4"), dur=2.0, soft=0.85, seed=242)
add(S12 + 11.27, "piano", -14.5, freq=note("C4"), dur=2.2, soft=0.88, seed=243)
add(S12 + 12.86, "piano", -14.5, freq=note("E4"), dur=2.2, soft=0.88, seed=244)
add(S12 + 14.00, "piano", -14.0, freq=note("G4"), dur=2.3, soft=0.88, seed=245)
add(S12 + 14.00, "bell", -17.0, freq=note("C6"), dur=1.6, glass=0.8, seed=246)
for i, f in enumerate(("C4", "E4", "G4", "C5")):
    add(S12 + 14.96 + 0.10 * i, "piano", (-14.5, -14.5, -14.0, -13.5)[i], freq=note(f), dur=2.6, soft=0.9, seed=247 + i,
        pan=(-0.12 + 0.08 * i))
add(S12 + 14.98, "pad", -17.5, **pad(("C3", "G3", "E4", "C5"), dur=2.6, attack=0.5, release=1.1, cutoff=1400, seed=252))

# balance trims: keep the denser musical kits (team, educators, piano finale) sitting
# around 9–11 LU under the narration, matching the measured per-scene loudness of the others
for _c in CUES:
    _t = _c["t"]
    if S["s02-team"] <= _t < S["s03-ngo"]:
        _c["gain_db"] -= 1.2
    elif S["s09-educators"] <= _t < S["s10-feedback"]:
        _c["gain_db"] -= 2.2
    elif S["s10-feedback"] <= _t < S["s11-next"]:
        _c["gain_db"] -= 1.0
    elif S["s11-next"] <= _t < S["s12-close"]:
        _c["gain_db"] -= 0.8
    elif _t >= S["s12-close"]:
        _c["gain_db"] -= 2.8

TARGET_LUFS = -15.0
MASTER_CEILING_DB = -1.3    # sample-peak ceiling before true-peak verification


# ── helpers ─────────────────────────────────────────────────────────────────
def db(x):
    return 10.0 ** (x / 20.0)


def decode(path, channels=2):
    raw = subprocess.check_output(
        ["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", str(channels), "-ar", str(SR), "-"]
    )
    x = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
    if channels == 1:
        return x
    return x.reshape(-1, channels)


def measure_lufs(x):
    """Return (integrated LUFS, true peak dBFS) via ffmpeg ebur128."""
    tmp = tempfile.NamedTemporaryFile(suffix=".wav", delete=False)
    tmp.close()
    try:
        wavfile.write(tmp.name, SR, x.astype(np.float32))
        err = subprocess.run(
            ["ffmpeg", "-hide_banner", "-nostats", "-i", tmp.name, "-filter_complex", "ebur128=peak=true", "-f", "null", "-"],
            capture_output=True, text=True
        ).stderr
        idx = err.rfind("Integrated loudness:")
        blk = err[idx: idx + 700] if idx >= 0 else ""
        mi = re.search(r"I:\s+(-?[\d.]+) LUFS", blk)
        mp = re.search(r"Peak:\s+(-?[\d.]+) dBFS", blk)
        i = float(mi.group(1)) if mi else -70.0
        tp = float(mp.group(1)) if mp else -99.0
        return i, tp
    finally:
        os.unlink(tmp.name)


def limiter(x, ceiling_db, lookahead_ms=2.0, release_ms=70.0, smooth_ms=1.2):
    """Simple stereo-linked look-ahead peak limiter (sample peak)."""
    ceil = db(ceiling_db)
    mag = np.max(np.abs(x), axis=1) if x.ndim == 2 else np.abs(x)
    if mag.max() <= ceil:
        return x
    req = np.minimum(1.0, ceil / np.maximum(mag, 1e-12))
    w = max(1, int(SR * lookahead_ms / 1000.0))
    gmin = minimum_filter1d(req, size=2 * w + 1, mode="nearest")
    alpha = 1.0 - np.exp(-1.0 / (SR * release_ms / 1000.0))
    g = np.empty_like(gmin)
    prev = 1.0
    for i in range(len(gmin)):
        v = gmin[i]
        if v < prev:
            prev = v
        else:
            prev = prev + (1.0 - prev) * alpha
            if prev > v:
                prev = v
        g[i] = prev
    sw = max(1, int(SR * smooth_ms / 1000.0))
    win = np.hanning(2 * sw + 1)
    win /= win.sum()
    gs = np.convolve(g, win, mode="same")
    gs = np.minimum(gs, gmin)
    y = x * (gs[:, None] if x.ndim == 2 else gs)
    over = np.abs(y) > ceil
    if np.any(over):
        y = np.clip(y, -ceil, ceil)
    return y


def pan_mono_to_stereo(mono, pan):
    if abs(pan) < 1e-6:
        return np.stack([mono, mono], axis=1)
    ang = (pan + 1.0) * np.pi / 4.0
    return np.stack([mono * np.cos(ang), mono * np.sin(ang)], axis=1) ** 1.0


def add_at(bus, clip, start_s):
    i0 = int(round(start_s * SR))
    if i0 >= len(bus):
        return
    n = min(len(clip), len(bus) - i0)
    if i0 < 0:
        clip = clip[-i0:]
        n = min(len(clip), len(bus))
        i0 = 0
    bus[i0:i0 + n] += clip[:n]


def make_vo_bus():
    bus = np.zeros((N, 2))
    info = []
    for key, start in VO_PLACEMENTS:
        path = os.path.join(VO_DIR, key + ".wav")
        x = decode(path, channels=2)
        lufs, tp = measure_lufs(x)
        gain_db = VO_TARGET_LUFS - lufs
        x = x * db(gain_db)
        x = limiter(x, VO_LIMIT_CEILING_DB)
        add_at(bus, x, start)
        info.append({"clip": key, "start": start, "end": round(start + len(x) / SR, 3),
                     "src_lufs": lufs, "gain_db": round(gain_db, 2)})
    return bus, info


def make_music_bus():
    src = decode(MUSIC, channels=2)
    seg = src[: int(MUSIC_LOOP_END * SR)].copy()
    loop_len = int((MUSIC_LOOP_END - MUSIC_LOOP_XFADE) * SR)   # 68.0 s stride
    xf = int(MUSIC_LOOP_XFADE * SR)
    seg_len = len(seg)
    music = np.zeros((N, 2))
    k = 0
    while k * loop_len < N:
        start = k * loop_len
        clip = seg.copy()
        if k > 0:
            clip[:xf] *= np.sin(np.linspace(0, np.pi / 2, xf))[:, None]
        if start + seg_len < N + xf:
            clip[-xf:] *= np.cos(np.linspace(0, np.pi / 2, xf))[:, None]
        n = min(seg_len, N - start)
        music[start:start + n] += clip[:n]
        k += 1

    # ducking envelope from VO bus
    mono = np.abs(bus_vo).max(axis=1)
    block = int(0.02 * SR)
    nb = len(mono) // block
    b = mono[: nb * block].reshape(nb, block).mean(axis=1)
    active = b > db(-44.0)
    gap_max = int(0.34 / 0.02)
    idx = np.flatnonzero(active)
    if len(idx):
        for a, c in zip(idx[:-1], idx[1:]):
            if 1 < c - a <= gap_max:
                active[a:c] = True
    active2 = active.copy()
    for a in idx:
        if active[a]:
            active2[max(0, a - 4): min(nb, a + 1)] = True
    for a in np.flatnonzero(active):
        active2[a: min(nb, a + 1 + 3)] = True
    target = np.repeat(active2.astype(np.float64), block)
    target = np.concatenate([target, np.zeros(len(mono) - len(target))])
    block2 = int(0.005 * SR)
    nb2 = len(target) // block2
    tb = target[: nb2 * block2].reshape(nb2, block2).max(axis=1)
    eb = np.empty(nb2)
    e = 0.0
    for i in range(nb2):
        t = tb[i]
        if t > e:
            e += (t - e) * (1.0 - np.exp(-0.005 / 0.05))
        else:
            e += (t - e) * (1.0 - np.exp(-0.005 / 0.38))
        eb[i] = e
    env = np.interp(np.arange(N), (np.arange(nb2) + 0.5) * block2, eb)

    t = np.arange(N) / SR
    gain_db = MUSIC_BASE_DB - MUSIC_DUCK_DB * env
    fin = np.clip(t / 0.35, 0, 1) ** 2
    fout = np.clip((DURATION - 0.10 - t) / 1.6, 0, 1) ** 2
    gain_db += 20 * np.log10(np.maximum(fin, 1e-6)) + 20 * np.log10(np.maximum(fout, 1e-6))
    music = music * db(gain_db)[:, None]
    return music, {"base_db": MUSIC_BASE_DB, "duck_db": MUSIC_DUCK_DB, "loop_stride_s": loop_len / SR,
                   "duck_env_mean": float(env.mean())}


def make_sfx_bus():
    bus = np.zeros((N, 2))
    cache = {}
    cue_info = []
    for c in CUES:
        t, name, gain_db, pan, params = c["t"], c["name"], c["gain_db"], c["pan"], c["params"]
        if name.startswith("bundle:"):
            stem = name.split(":", 1)[1]
            if stem not in cache:
                cache[stem] = decode(os.path.join(SFX_DIR, stem + ".mp3"), channels=1)
            x = cache[stem].copy()
            fi = int(0.002 * SR)
            x[:fi] *= np.linspace(0, 1, fi)
            x *= db(gain_db)
            clip = pan_mono_to_stereo(x, pan)
        else:
            key = (name, tuple(sorted((k, tuple(v) if isinstance(v, (list, tuple)) else v) for k, v in params.items())), pan)
            if key not in cache:
                y = sx.render(name, **params)
                if abs(pan) > 1e-6:
                    mono = y.mean(axis=1)
                    # preserve power when folding to mono
                    y = pan_mono_to_stereo(mono * np.sqrt(2.0), pan)
                cache[key] = y * db(gain_db)
            clip = cache[key]
        add_at(bus, clip, t)
        cue_info.append({"t": round(t, 2), "sfx": name, "gain_db": gain_db, "pan": pan})
    return bus, cue_info


if __name__ == "__main__":
    print(f"Timeline: {DURATION} s, {len(SCENES)} scenes, {len(VO_PLACEMENTS)} VO clips")
    print("Building VO bus…")
    bus_vo, vo_info = make_vo_bus()
    print("Building music bed…")
    bus_music, music_info = make_music_bus()
    print(f"Building SFX bus ({len(CUES)} cues)…")
    bus_sfx, cue_info = make_sfx_bus()

    mix = bus_vo + bus_music + bus_sfx
    lufs0, tp0 = measure_lufs(mix)
    print(f"Premaster: {lufs0:.2f} LUFS, TP {tp0:.2f} dBTP")
    gain_db = TARGET_LUFS - lufs0
    for it in range(5):
        y = mix * db(gain_db)
        y = limiter(y, MASTER_CEILING_DB)
        lufs, tp = measure_lufs(y)
        print(f"  iter {it}: gain {gain_db:+.2f} dB -> {lufs:.2f} LUFS, TP {tp:.2f} dBTP")
        if abs(lufs - TARGET_LUFS) < 0.08:
            break
        gain_db += (TARGET_LUFS - lufs)
    fo = int(0.02 * SR)
    y[-fo:] *= np.linspace(1, 0, fo)[:, None]
    fi = int(0.005 * SR)
    y[:fi] *= np.linspace(0, 1, fi)[:, None]

    tmp_f = tempfile.NamedTemporaryFile(suffix=".wav", delete=False)
    tmp_f.close()
    wavfile.write(tmp_f.name, SR, y.astype(np.float32))
    subprocess.check_call(
        ["ffmpeg", "-y", "-v", "error", "-i", tmp_f.name, "-c:a", "pcm_s24le", "-ar", str(SR), OUT]
    )
    os.unlink(tmp_f.name)
    final_lufs, final_tp = measure_lufs(y)
    print(f"Wrote {OUT}")
    print(f"Final: {final_lufs:.2f} LUFS, {final_tp:.2f} dBTP, {len(y)/SR:.3f} s")

    scene_stats = []
    for sname, start, dur in SCENES:
        a, z = int(start * SR), int((start + dur) * SR)
        i, tp = measure_lufs(y[a:z])
        sfx_i, _ = measure_lufs(bus_sfx[a:z])
        vo_i, _ = measure_lufs(bus_vo[a:z])
        mus_i, _ = measure_lufs(bus_music[a:z])
        sfx_pk = 20 * np.log10(np.max(np.abs(bus_sfx[a:z])) + 1e-9)
        scene_stats.append({"scene": sname, "start": start, "dur": dur, "lufs": round(i, 2), "tp": round(tp, 2),
                            "vo_lufs": round(vo_i, 2), "music_lufs": round(mus_i, 2), "sfx_lufs": round(sfx_i, 2),
                            "sfx_peak_premaster": round(float(sfx_pk), 2)})
        print(f"  {sname:13s} mix {i:6.2f} LUFS TP {tp:5.2f} | VO {vo_i:6.2f}  music {mus_i:6.2f}  sfx {sfx_i:6.2f} (peak {sfx_pk:6.1f})")

    report = {
        "duration": DURATION,
        "target_lufs": TARGET_LUFS,
        "final_lufs": final_lufs,
        "final_true_peak": final_tp,
        "vo_target_lufs": VO_TARGET_LUFS,
        "vo": vo_info,
        "music": music_info,
        "sfx_count": len(cue_info),
        "sfx": cue_info,
        "scenes": scene_stats,
    }
    with open(REPORT, "w", encoding="utf-8") as f:
        json.dump(report, f, indent=1, ensure_ascii=False)
    print("Report:", REPORT)
