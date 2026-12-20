# SparkL Lens Data Hub — Explainer Film

Final motion-graphics film for **Team Syndicate × Project SparkL**, built with
[HyperFrames](https://hyperframes.heygen.com) (`hyperframes@0.10.56`, pinned in `package.json`).

| | |
| --- | --- |
| Runtime | 3:51 (231.45 s) |
| Format | 1920 × 1080, 30 fps, H.264 High + AAC-LC 48 kHz stereo, 6944 frames (231.47 s), 47.1 MiB |
| Delivery render | `out/SparkL-Lens-Data-Hub-Film.mp4` |
| Voiceover | 15 clips — Vismay, Aashrith, Sufiyan, Hajira (all four voices) |
| Audio master | `assets/audio/master_mix.wav` (48 kHz / 24-bit stereo, −15.0 LUFS, −1.0 dBTP) |
| App shown | Live prototype at <https://sparkl-lens.netlify.app> (simulated records only) |

## Scene sheet

| # | Composition | In | Out | Content |
| --- | --- | --- | --- | --- |
| 01 | `compositions/s01-open.html` | 0.00 | 7.20 | Cold open — “What if every child’s learning story could be seen in one place…” |
| 02 | `compositions/s02-team.html` | 7.20 | 28.20 | Team Syndicate — Vismay, Aashrith, Sufiyan and Hajira, each activating their card on their line |
| 03 | `compositions/s03-ngo.html` | 28.20 | 43.85 | Project SparkL — Bengaluru NGO, six partner homes, Literacy · Numeracy · Learn-Think-Apply |
| 04 | `compositions/s04-problem.html` | 43.85 | 71.05 | The problem — one child’s story scattered across five kinds of paper records |
| 05 | `compositions/s05-reveal.html` | 71.05 | 85.85 | The reveal — SparkL Lens Data Hub; simulated records, no real child data |
| 06 | `compositions/s06-uid.html` | 85.85 | 103.45 | UID-first lookup → Ananya Rao profile snapshot |
| 07 | `compositions/s07-progress.html` | 103.45 | 126.95 | Marks & remarks → view-only progress date-range filter |
| 08 | `compositions/s08-tracker.html` | 126.95 | 151.85 | Hajira: dated tracker remarks (highlighting each day) → retained records grid → offline & mobile (three phones) |
| 09 | `compositions/s09-educators.html` | 151.85 | 174.05 | Hajira: educator profile, caseload & recent session → centre directory → Rainbow Home for Girls profile |
| 10 | `compositions/s10-feedback.html` | 174.05 | 190.05 | Feedback from Project SparkL — “The prototype is nice.” Two asks: educator portal, file imports |
| 11 | `compositions/s11-next.html` | 190.05 | 214.45 | Next steps — refine → integrate with existing structures → in-app data collection with privacy & consent from the start |
| 12 | `compositions/s12-close.html` | 214.45 | 231.45 | Brand close — sparkl-lens.netlify.app, “Clear records. Better support. Every child.” |

## Voiceover map

Source recordings live in the repo-level `Voice Over/` folder (untouched). Processed 48 kHz clips are in
`assets/audio/vo/` with durations, transcripts and word timings in `vo_manifest.json`.

| Voice | Clips | Placed at (global s) |
| --- | --- | --- |
| Vismay | `s01_vismay`, `s02_vismay`, `s03_vismay`, `s10_vismay`, `s12_vismay` | 0.35 · 7.55 · 28.65 · 174.45 · 215.00 |
| Aashrith | `s02_aashrith`, `s05_aashrith`, `s06_aashrith` | 15.15 · 71.45 · 86.30 |
| Sufiyan | `s02_sufiyan`, `s04_sufiyan`, `s07_sufiyan`, `s11_sufiyan` | 19.05 · 44.15 · 103.90 · 190.47 |
| Hajira | `s02_hajira`, `s08_hajira`, `s09_hajira` | 22.25 · 127.37 · 152.30 |

Every reveal, row highlight, filtered screen and pill in scenes 02, 08 and 09 is timed to the spoken
words in these recordings (word timestamps from faster-whisper).

## Sound design

`tools/build_mix.py` builds the single master track used by `index.html`. Sound effects come from
`tools/synth_sfx.py` — deterministic, layered numpy/scipy synthesis (no samples, no network) — arranged
as **six distinct kits** so the palette changes roughly every minute:

| Kit | Scenes | Palette |
| --- | --- | --- |
| A · Warm organic | 01–02 (0:00–0:28) | soft sub bloom, glass shimmer, marimba notes (a rising two-note motif per speaker), warm pad, air swish |
| B · Paper & wood | 03–04 (0:28–1:11) | paper-card flutters, wooden taps, long paper-rustle tangle, muted sub thumps, low pads |
| C · Glass & digital | 05–07 (1:11–2:07) | clean sub punch, shimmer, glass bell, UI blips/arps, data pops, calendar tick-tocks, key taps + bundled typing, digital swooshes |
| D · Stamp & page | 08 (2:07–2:32) | tuned row tocks, soft rubber stamps, page-turn air, warm two-note “connected” ping |
| E · Kalimba & hand | 09 (2:32–2:54) | kalimba notes, hand-drum taps, seed-shaker rolls, warm pad |
| F · Felt piano & brush | 10–12 (2:54–3:51) | soft felt-piano notes and rolled chords, brush swipes, gentle bell, closing pad and shimmer |

- **VO** — each of the 15 clips is loudness-matched to −17.0 LUFS, peak-limited (−2.4 dBFS ceiling)
  and placed on the frame-accurate timeline.
- **Music** — CC0 “Overlook (uplifting ambient loop)” by SondreDrakensson, looped with 2 s equal-power
  crossfades (cut before the track’s own outro fade), ducked 5.6 dB under speech.
- **SFX** — 192 cue points, each chapter’s bus measured at 8.5–11 LU below narration, never on top of
  the voice.
- **Master** — summed, loudness-normalised to −15.0 LUFS integrated, look-ahead limited; verified at
  −1.0 dBTP with `ffmpeg ebur128`.

Per-scene loudness (mix / VO / music / SFX) and the full cue list are in `tools/mix_report.json`.
Rebuild the master with `python tools/build_mix.py`.

## Commands

```bash
npx --yes hyperframes@0.10.56 preview            # Studio preview (http://localhost:3003)
npx --yes hyperframes@0.10.56 check --json       # lint, runtime, layout, motion, contrast, craft, audio
npx --yes hyperframes@0.10.56 snapshot --review  # scene/beat sheets, seam strips, phone sheet
npx --yes hyperframes@0.10.56 render --quality delivery --output out/SparkL-Lens-Data-Hub-Film.mp4
```

## Compliance

- All people, marks, remarks, sessions and centres shown are **simulated demo records**; the film and
  its screens label them as such, and the app screens used are the real prototype’s UI states captured
  at 2× DPR.
- Feedback is presented as prototype feedback from Project SparkL, not as a formal endorsement.
- No real child data, names, photographs or phone numbers appear.

## Credits

- Music: “Overlook (uplifting ambient loop)” — SondreDrakensson, CC0 (freesound.org/s/506495) —
  `assets/audio/music/CREDITS.md`.
- Bundled SFX library: Pixabay Content License — `assets/audio/sfx/CREDITS.md` and `manifest.json`
  (`typing.mp3` is the one bundled texture used; the rest of the score is synthesized in
  `tools/synth_sfx.py`).
- Fonts: Instrument Sans, Literata (OFL) bundled in `assets/fonts/`.
- Built with HyperFrames (HTML/CSS/GSAP → deterministic frame capture).
