# SparkL Lens — pitch film

A 3:22 motion-graphics film built around `pitch.wav` (Team Syndicate / Project SparkL).

## Format

- 1920 × 1080, 30 fps
- Duration: 202.2 s (the length of the supplied audio)
- Voice track normalised to −16 LUFS / −1.5 dBTP, 48 kHz
- Draft render: `out/sparkl-lens-pitch-draft-1080p.mp4`

## Reference lane

The film uses the common grammar of the strongest minimal motion work rather than one
reference. The lane:

| Reference | What it contributes |
| --- | --- |
| [Linear launch films](https://linear.app) | Product UI as the hero; one idea per frame; restrained dark/light contrast |
| [Stripe Sessions films](https://stripe.com/sessions) | Data and product diagrams that build with the narration; precise spacing |
| [Reuters Graphics](https://www.reuters.com/graphics/) · [FT Visual Stories](https://ig.ft.com/) · [The Pudding](https://pudding.cool/) | The number/chart is the story; annotation instead of decoration |
| [Buck](https://buck.co/) · [Ordinary Folk](https://www.ordinaryfolk.co/) | Mask reveals, line draws, layout morphs, long-tailed ease-outs |
| *Abstract: The Art of Design* title work (Netflix) | Type as image at poster scale; bold negative space |
| Swiss editorial grid discipline (Müller-Brockmann) | 12 columns, one accent, asymmetry with a deliberate axis |

What they share, and what this draft applies:

- one accent colour with meaning, not a palette of accents;
- type at poster scale, held still once it lands;
- real product UI, never an invented dashboard;
- motion that shows a relationship (a number becoming a result, a page becoming a record);
- hard cuts between ideas and long enough holds to read;
- no floating cards, no breathing loops, no title that keeps sliding after it lands.

The film deliberately avoids the usual generated-video tells: no floating cards, no
infinite breathing loops, no title that keeps sliding after it lands, no invented dashboard.

## System

- **Ground:** warm paper `#F4F0E6`; ink `#17150F`; brand ochre `#A86209`.
- **Type:** Instrument Sans (the product’s own UI face) for everything; Literata is carried
  in the Remotion bookends as an editorial counterpoint.
- **Grid:** 12 columns, 120 px baseline grid, 96 px action-safe margin.
- **Accent rule:** ochre marks the live idea (the number, the active step, the next action).
- **Motion:** 0.4–0.7 s entrances on `power3/4.out`, hard cuts on sentence boundaries,
  line draws for data, per-word blur reveals for spoken emphasis, no loops.
- **Product truth:** the app windows are real screenshots from `docs/screens` (overview,
  written check, mobile report). The only drawn UI is explanatory (paper, pad, icons).

## Beat map

| Time | Scene | Beat |
| --- | --- | --- |
| 0:00–0:06 | Remotion intro | The question: three languages, one afternoon, one laptop, one app |
| 0:06–0:25 | `s01-meet` | Meet SparkL; the four-person team and what each owns |
| 0:25–0:51 | `s02-problem` | 1:1 field context → 8 h / 100 children ≈ 4.8 min each → one laptop, one phone, patchy internet → paper hides progress |
| 0:51–0:53 | `s03-built` | "We built SparkL Lens" colour card |
| 0:53–1:08 | `s04-solution` | The app, one record per child, offline-first, sync to Supabase |
| 1:08–1:33 | `s05-written` | Photo + OCR / Rs 200 pad; handwriting → rubric record; faster and consistent across three languages |
| 1:33–1:47 | `s06-progress` | Existing devices, twice-a-year reports, measurable progress |
| 1:47–2:13 | `s07-cost` | Two bursts a year; free tier $0; pause risk; Pro $25/month |
| 2:13–2:24 | `s08-kit` | Rs 200 pad + existing devices + SparkL Lens = the stack; grants and sponsorships |
| 2:24–2:50 | `s09-choice` | Prototype v0.3; paper OCR vs tablets; the pad’s advantages; a practical choice |
| 2:50–3:15 | `s10-ask` | Pilot partnership; deploy, compare, refine; modest support |
| 3:15–3:22 | Remotion outro | One laptop, one smartphone, three languages; every child’s voice and writing clearly seen |

## Two engines

- **Remotion** (`../remotion-bookends`) renders the two bookends as deterministic 1080p
  H.264 clips: the opening kinetic-type hook and the ochre end card. Word timings come
  from the transcript.
- **HyperFrames** (`pitch-film`) owns the body: one scene file per chapter, real product
  screenshots, GSAP timelines, the supplied voice track, and the final composite.

## Commands

```bash
# preview
npx hyperframes preview --background

# check
npx hyperframes check

# draft render
npx hyperframes render --quality draft --output out/sparkl-lens-pitch-draft-1080p.mp4
```

Re-render the Remotion bookends:

```bash
cd ../remotion-bookends
npm run render:intro
npm run render:outro
```
