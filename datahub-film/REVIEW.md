# Review — SparkL Lens Data Hub explainer film

Delivery note for `datahub-film/` (231.45 s = 3:51, 1920×1080, 30 fps). Written after the final
`hyperframes check` pass and the `snapshot --review` sheets of the 12-scene cut.

## What changed in this revision

- **Hajira’s voiceover added** (three new clips: team line, scene 08, scene 09) and the film re-cut
  around it. Runtime grew from 3:26 to 3:51 (12 scenes). The old silent `s08-tour` was replaced:
  - `s08-tracker` (24.9 s) — Hajira’s tracker / retained-records / offline narration with five dated
    tracker items revealed on their words, a row-highlight sweep on “explain exactly what happened on
    each day”, the same-date-range pill, the four retained-record cards at “academics / attendance /
    learning levels / periodic assessments”, and a third phone (progress view) arriving on “ready
    whenever the team is”.
  - `s09-educators` (22.2 s) — Hajira’s educators & centres narration: educator profile switching to
    caseload + recent session on “students taught and recent sessions”, centre directory pushing into
    the Rainbow Home profile, linked student/educator cards and statistic chips timed to the words.
  - `s02-team` — four cards (Vismay, Aashrith, Sufiyan, Hajira) on a 4-across grid, each activating on
    the speaker’s own line; Hajira’s card lands on “And I’m Hajira — field testing, feedback and rollout.”
  - Downstream scenes renumbered `s10-feedback`, `s11-next`, `s12-close` and re-timed.
- **Sound effects rebuilt from scratch** (the old click/pop/whoosh set repeated for 3½ minutes):
  `tools/synth_sfx.py` now synthesizes 23 designed voices and `tools/build_mix.py` arranges them as
  six chapter kits so the sound palette changes roughly every minute:
  A warm organic (marimba/bell/pad, 0:00–0:28) · B paper & wood (0:28–1:11) · C glass & digital
  (blips, arps, data pops, calendar ticks, typing, 1:11–2:07) · D stamp & page (row tocks, stamps,
  signal ping, 2:07–2:32) · E kalimba & hand (2:32–2:54) · F felt piano & brush (2:54–3:51).
  192 cues, word/action-synced, 8.5–11 LU below narration per chapter. Only one bundled file
  (`typing.mp3`) is still used.

## Creative calls

- **Structure** — 12 scenes on a fixed 3:51 timeline: cold open → team → Project SparkL → problem →
  reveal → UID lookup → marks & progress filter → tracker/records/offline → educators & centres →
  feedback → next steps → close. Script scenes map 1:1 to `s01`…`s12`.
- **Four recorded voices** — each speaker is introduced with their own card and their own rising
  two-note marimba motif; Hajira carries the two product chapters.
- **Real product screens** — every app visual is a 2× capture of the live prototype
  (`assets/screens/`, 31 states); no invented dashboards. The profile snapshot in `s06-uid` is shown
  whole inside the browser frame with a slow push-in; the tracker screenshot stays in view while the
  copy list highlights each dated remark in turn.
- **Look** — cream `#FDF6F0` / charcoal `#2D2B2B` with dusty rose and gold; dark chapters for the
  hook, the problem and the two Hajira chapters continue the charcoal stage. Large Literata headlines
  with Instrument Sans UI labels.
- **Voice-led sync** — reveals, row highlights, filtered screens and pills are cued to word
  timestamps of the supplied recordings.

### Storylines not built

- No separate “how it was built” technical segment — the film stays on the user story.
- No captions or burned-in subtitles; the audio carries the narration with the key phrases repeated
  on screen.

## Measured vs looked at

**Measured**

- `hyperframes check --json`: `ok: true`.
  - lint 0 errors / 0 warnings · runtime 0 / 0 · motion 0 / 0 · audio 0 / 0
  - layout 0 errors / 0 warnings (19 info-only overflow notices on cropped product screenshots and
    decorative blobs)
  - contrast 107 checks passed, 0 warnings
  - craft 0 errors, 12 warnings — all `text_below_floor`, kept on purpose (see below); no
    `line_unread`, no `dead_stretch`
- Audio master (`ffmpeg ebur128`): **−15.0 LUFS** integrated, **−1.0 dBTP** true peak, 231.45 s,
  48 kHz stereo. Voiced scenes −14.5 to −15.9 LUFS; 15 VO clips levelled to −17 LUFS, last VO ends
  229.36 s (2.1 s tail). SFX buses 8.5–11 LU below narration per scene.
- Render (`out/SparkL-Lens-Data-Hub-Film.mp4`): 1920×1080, 30 fps, H.264 High (yuv420p),
  6944 frames = 231.47 s, AAC-LC 48 kHz stereo, 47.1 MiB (≈1.7 Mb/s overall); full-file decode
  clean; muxed audio measured −15.0 LUFS integrated, LRA 2.9 LU, −1.1 dBTP true peak.

**Looked at**

- `snapshot --review`: 24 beat frames, 11 seam strips, phone sheets (360 px).
- Full-res frames for every major state including the new four-card team layout, tracker highlight
  sweep, filter pill, retained-record cards, three-phone offline beat, educator caseload/recent swap,
  centre directory → Rainbow profile swap, feedback quote, roadmap, and brand close.
- Fixed after looking: the second phone/third-phone entrance and chip timing, the `#eduTop` /
  `#centreFrame` overlapping scale tweens flagged by lint, small-label contrast on the dark
  educator/centre chapter, and the `frame-bar` text contrast.

**Not checked**

- **The sound was measured, not heard.** Loudness, true peak, per-scene levels, ducking envelope and
  cue alignment were verified numerically and every synthesized voice was checked for duration,
  peak and spectral shape, but no listening pass was possible in this environment.

## Weakest shot and what to change with more time

- **Scene cuts** — each scene fades its content out ~0.2 s before its end and the next scene builds
  from the background, so each of the 11 cuts passes through a brief near-blank frame (visible in the
  seam strips). A two-track hand-off with a real cross-dissolve on the dark↔light cuts would make the
  film feel continuously alive.
- `s10-feedback` keeps the right column as a lone header for ~9 s while the quote builds; with more
  time the two request cards could be staged earlier as resting placeholders.
- The iPad/desktop-width product screenshots rely on the left-hand headline and callout lists for
  phone legibility; a future pass could add subtly zoomed crops of the exact metric being narrated.

## Warnings kept on purpose

- **12 × craft `text_below_floor`** — 9.5–13 px mono eyebrows, footers, browser-chrome tags and
  micro-labels inside the product UI mockups. These are texture/chrome and app-scale labels, not
  headline reading copy; every narrative line and on-screen claim is set at readable sizes.
- **19 × layout info overflow** — full-bleed product screenshots clipped inside the browser frame
  and decorative blobs/rings extending beyond the canvas are intentional.
- **Deliberate holds** — the final brand card holds the URL and slogan after the last word before the
  fade to cream; the Rainbow Home profile in `s09-educators` holds while its linked educator card
  swaps in.
