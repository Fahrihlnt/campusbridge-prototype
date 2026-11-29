# REFERENCES — Nod Coding Bootcamp Visual & Motion Intake

## Sources Inspected
1. **Awwwards Transition Showcase:** `https://www.awwwards.com/inspiration/transition-nod-coding-bootcamp`
2. **Codrops Case Study (Waaark / Nerisson & Antoine Wodniack):** `https://tympanus.net/codrops/2024/11/26/case-study-nod-coding-bootcamp/`
3. **Live Production Website Inspected Directly (CSS Extracted):** `https://nodcoding.com` (`main.css`, `heywow.css`, `s-hero.css`, `b-hero-home.css`, `site-head.css`)
4. **Screen Recording Analyzed Frame-by-Frame:** `Screen_Recording_2026-11-29_224705.mp4` (25 seconds, covering Slide 1 Letters + interactive stem sway, Eye/Iris Transition 1→2, Slide 2 Tile Grid, Eye Blink Transition 2→3, and Slide 3 Hills + Geometric Figure Assembly).

---

## Real Measured Design Tokens (Sampled from `nodcoding.com/wp-content/themes/nod/build/css/main.css`)

### Color Palette (Exact CSS Custom Properties)
| Token on Nod | Exact Hex | Usage on Nod | CAMPUSBRIDGE Role |
|---|---|---|---|
| `--color-black` | `#383030` | Primary ink, headlines, thin stems, Tile Grid frame | Primary charcoal ink & Hero State 2 frame |
| `--color-black-dark` | `#231D1D` | Deep contrast accents | Deep charcoal active states |
| `--color-beige` | `#FDFAF5` | Main warm cream canvas / hero card surface | Warm cream canvas & app page ground |
| `--color-beige-dark` | `#F6F0E5` | Subtle secondary warm surface | Secondary warm blocks & pill tracks |
| `--color-white` | `#FFFFFF` | Lower hero band & crisp content panel | Main rounded content sheet & Kanban cards |
| `--color-grey` | `#707070` | Body copy & muted descriptions | Secondary human copy |
| `--color-grey-1` | `#9E9D9C` | Quiet metadata & subtle labels | Quiet date/meta text |
| `--color-grey-2` | `#D6D6D6` | Hairline strokes | Hairline dividers |
| `--color-brand-1` | `#EC5212` | Vermilion orange shapes | Unmet triangle, Urgent/Today triangle, accents |
| `--color-brand-2` | `#FFD37D` | Butter yellow shapes | Unverified half-circle, Documents accent |
| `--color-brand-3` | `#3658D3` | Cobalt blue shapes | Primary geometric shapes, Exchange/Scholarship |
| `--color-brand-4` | `#77C6B3` | Mint green shapes | Met circle, Discover/Readiness positive accents |
| `--color-brand-5` | `#70A2E1` | Soft blue pill CTA button (`Apply now`) | Primary pill CTA button (`Start my profile`) |
| `--color-brand-6` | `#FFA37C` | Peach shapes | Roadmap / warm accent shapes |
| `--color-brand-7` | `#FFBABA` | Blush pink shapes | Soft pink accents |
| `--color-brand-9` | `#FF8787` | Coral iris circle in eye transition | Transition iris & coral accents |
| Outer Pink Frame | `#FFDAD6` | Outer viewport frame on Slides 1 & 3 | Landing Pink frame & Dashboard frame |

### Typography (Exact Measured)
- **Measured Font on Nod:** `'HeyWow'` (`HeyWow-Book` 400, `HeyWow-SemiBold` 600, `HeyWow-Bold` 700) — commercial Scandinavian geometric sans-serif.
- **Selected Free Bundled Substitute:** **`Outfit`** (`@fontsource/outfit`, weights `400`, `500`, `600`, `700`) — single geometric grotesque family across the entire app, with friendly circular bowls, single-story `a`, tight negative tracking (`-0.03em`) on giant display numbers and headlines (`72px–148px`), `0.88–1.02` line-height for display, `1.5` for body (`16px–18px`), sentence case everywhere.

### Layout, Spacing & Radii (Measured)
- **Card / Sheet Radius:** `24px` to `36px` (`1.5rem` – `2.25rem` on Nod's rounded hero card).
- **Buttons & Tags:** Full pill (`9999px`).
- **Shadows & Blur:** **Zero drop shadows, zero backdrop-blur, zero gradients.** Separation is achieved strictly via flat color blocks, outer pastel frame vs inner cream/white sheet, and generous whitespace.
- **Hero Lower Band Pattern:** Crisp horizontal split onto `#FFFFFF` — giant display headline/number on the left (`~48–52%`), quiet grey paragraph with one short bold charcoal lead line on the right (`~42%`).
- **Navigation Pattern:** Clean top bar inside the sheet — lowercase/clean wordmark on left, minimal charcoal text links + single soft-blue pill CTA on right. No sidebar, no bordered icon chips.

---

## Key Video Observations (`Screen_Recording_2026-11-29_224705.mp4`)
1. **Interactive Stem Sway (00:00–00:12):** The giant flat-shape letters rest atop thin `~2px` charcoal curved stems anchored at the bottom with hollow circle nodes at the letter attachment point (`transform-origin` at the node, verified in `b-hero-home.css`). Moving the pointer or letting them idle tilts letters softly with elastic damping while stems flex behind the smaller offset word below.
2. **Eye/Iris Aperture Wipe (00:12–00:15 & 00:17–00:19):** Between hero states, the outer frame turns charcoal `#383030` and a wide horizontal almond eye opens with a `#FFFFFF` sclera and `#FF8787` coral iris circle, then resolves into a circular eye badge that morphs into the centered **3×4 Tile Grid** (12 tightly packed geometric tiles).
3. **Hills & Geometric Figure Assembly (00:20–00:24):** On pink frame `#FFDAD6`, overlapping semicircle hills rise from the bottom edge, a vertical stem grows up, and a layered geometric bird/figure (charcoal semicircle + vermilion semicircle + yellow/blush triangular head & floating shapes) snaps together with playful overshoot.
