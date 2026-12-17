# SparkL Lens — pitch film project

The editable HyperFrames project for the 3:22 SparkL Lens pitch film.

- **Draft render:** `out/sparkl-lens-pitch-draft-1080p.mp4` (1920×1080, 30 fps)
- **Design and beat map:** [DESIGN.md](DESIGN.md)
- **Audio:** `assets/audio/pitch.wav` (normalised from the supplied `pitch.wav`)
- **Remotion bookends:** `../remotion-bookends` (intro + outro rendered into `assets/video`)

## Preview

```bash
npx hyperframes preview --background
npx hyperframes preview --status
```

## Check and render

```bash
npx hyperframes check
npx hyperframes render --quality draft --output out/sparkl-lens-pitch-draft-1080p.mp4
npx hyperframes render --quality delivery --output out/sparkl-lens-pitch-final-1080p.mp4
```

## Structure

- `index.html` — root timeline, the supplied voice track, Remotion intro/outro, scene hosts
- `compositions/s01-meet.html` … `s10-ask.html` — one scene per chapter
- `assets/screens` — real SparkL Lens screenshots used as product proof
- `assets/fonts` — Instrument Sans, Literata, Noto Sans Kannada (the app’s own faces)
- `assets/video` — the two Remotion-rendered bookends

## Draft notes

- Voice-only mix; no music bed or sound design yet.
- The scene names/roles for the team are taken from the automatic transcript. Confirm the
  spelling and role wording before the final pass.
- The pitch says “Paper OCR”; the current prototype’s rubric is teacher-marked. The visuals
  keep the teacher in the loop, but confirm the exact OCR claim for the final cut.
- A few muted metadata lines sit below the automated 4.5:1 contrast target. They are
  secondary labels, not reading copy; the check reports warnings, not errors.
