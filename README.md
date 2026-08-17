# gsap-prompt-library

A browsable catalog of 84 GSAP effects. Every entry carries a part number, its plugin
dependencies, its trigger, a **live preview you can interact with**, and the full prompt
that builds it — written to be pasted straight into an AI coding agent.

The whole site is one self-contained `index.html`. No build step needed to view it, no
bundler, no dependencies to install. Open the file.

## The catalog

| Series | Parts | Covers |
| --- | --- | --- |
| `T-` | 14 | SplitText reveals, scramble, typewriter, glitch |
| `SCR-` | 15 | Parallax, pinning, scrub, snap, velocity, marquee |
| `UI-` | 16 | Cards, buttons, accordion, counters, Flip transitions |
| `SVG-` | 15 | DrawSVG strokes, MorphSVG shapes, MotionPath |
| `CUR-` | 9 | Cursor followers, trails, spotlight, magnetic labels |
| `ADV-` | 15 | `gsap.utils`, Draggable, Inertia, Physics2D, Observer |

Every part has a working preview — 84 of 84. The corner chip on each preview tells you how
to trigger it:

- **scroll** — a mini scroll-viewport inside the card, with ScrollTrigger's `scroller`
  pointed at it, so you scrub the effect yourself. Used for the 24 effects where scroll
  behaviour *is* the effect.
- **hover** / **move** — live on pointer, scoped to the card.
- **replay** — plays on entry, with a `↻ replay` button.
- **auto** — loops, and pauses when scrolled offscreen.
- **click** / **drag** — Flip transitions, confetti, Draggable, Observer swipe.

Previews are built lazily as cards enter the viewport, so opening the page costs a handful
of timelines rather than 84.

## Using it

- **Find a part** — search by name, part number, plugin (`MorphSVG`), or trigger
  (`hover`). Press `/` to jump to the search field.
- **Copy the spec** — `Spec + prompt →` opens the full prompt with a copy button.
- **Link to one part** — `index.html#T-12` deep-links straight to that spec sheet.
- **See what powers the page** — `Show effect IDs` labels the ten effects from this
  catalog that run on the page itself.

## Layout

```
index.html          the built page — this is the deliverable
catalog.json        all 84 specs as structured data, reusable on its own
src/template.html   page source, with placeholders for the two payloads
src/previews.js     the 84 preview builders
src/extract.py      Notion export  ->  catalog.json
src/build.py        template + previews + catalog  ->  index.html
```

Rebuild after editing anything in `src/`:

```bash
python3 src/build.py
```

Re-parse the source library after a fresh Notion export:

```bash
python3 src/extract.py "/path/to/GSAP Prompt Library HTML"
python3 src/build.py
```

The raw Notion export is not committed — `catalog.json` already holds every prompt in clean
structured form, and the export is a few megabytes of hashed filenames.

## GSAP

The page loads GSAP 3.13 and 13 plugins from jsDelivr at runtime. Since 3.13 the formerly
paid plugins — DrawSVG, MorphSVG, Physics2D, Draggable, Inertia, Flip, ScrambleText — are
free, which is why every preview here can be the real plugin rather than an approximation.
Each preview feature-detects its plugin, so a blocked CDN degrades to a still card instead
of a broken one.

Reduced motion is respected: with `prefers-reduced-motion: reduce`, looping previews hold
an informative frame instead of animating, and the page's own effects resolve to their end
state.
