# DESIGN SYSTEM — CAMPUSBRIDGE (Light, Flat, Geometric — Nod-Inspired)

Light theme **ONLY**. Zero dark mode screens (only Hero State 2 uses the charcoal `#383030` outer frame), zero glassmorphism, zero `backdrop-blur`, zero drop shadows, zero glow shadows, zero gradients, zero background blobs.

---

## 1. Color Tokens (Measured from `nodcoding.com`)

### Core Neutrals & Surfaces
- `--cb-cream`: `#FDFAF5` — warm cream canvas (hero illustration stage & subtle containers)
- `--cb-cream-deep`: `#F6F0E5` — warm pill tracks, inactive pills, quiet secondary surface
- `--cb-white`: `#FFFFFF` — crisp rounded app panel, lower hero band, Kanban cards, tutorial callouts
- `--cb-ink`: `#383030` — primary charcoal ink, headings, thin `1.5–2px` stems & hollow nodes, Hero State 2 outer frame
- `--cb-ink-deep`: `#231D1D` — high-emphasis button hover / pressed ink
- `--cb-muted`: `#707070` — human body copy and secondary explanations
- `--cb-quiet`: `#9E9D9C` — quiet metadata (`Today: Sunday, 29 November 2026`, timestamps)
- `--cb-hairline`: `#E5DFD5` — ultra-clean flat divider lines

### Brand Flat Accents (use at most 3–4 per screen)
- `--cb-cobalt`: `#3658D3` — bold geometric anchor, primary links, Exchange/Scholarship blocks
- `--cb-sky`: `#70A2E1` — primary pill CTA buttons (`Start my profile`, `Add to my applications`)
- `--cb-vermilion`: `#EC5212` — Unmet triangle, urgent countdown accent, Today timeline marker
- `--cb-mint`: `#77C6B3` — Met circle, positive readiness pills, Discover accent
- `--cb-butter`: `#FFD37D` — Unverified half-circle, Documents accent, warm highlights
- `--cb-blush`: `#FFBABA` — soft geometric shape fill
- `--cb-peach`: `#FFA37C` — warm geometric shape fill, Roadmap accent
- `--cb-coral`: `#FF8787` — Eye transition iris, soft alert highlights

### Per-Section Outer Pastel Frame Colors
Every main app section sits inside a rounded white/cream sheet (`28px–36px` radius) framed by a flat pastel outer viewport color:
- **Landing (States 1 & 3) / Dashboard:** `#FFDAD6` (pastel pink)
- **Landing (State 2 Tile Grid):** `#383030` (charcoal)
- **Discover / Opportunity Detail:** `#D9F0EA` (pastel mint)
- **Documents:** `#FFF0CC` (pastel butter yellow)
- **Tracker:** `#DCE8FA` (pastel sky blue)
- **Roadmap:** `#FFE2D4` (pastel peach)
- **Notifications:** `#FFE0DE` (pastel coral-blush)
- **Profile / Onboarding:** `#F6F0E5` (warm cream)
- **Planned Mocks & Progress:** `#EDE8DF` (warm stone)

---

## 2. Typography (Single Family, Dramatic Scale)

- **Font Family:** `Outfit` (bundled offline via `@fontsource/outfit` in weights `400`, `500`, `600`, `700`) — closest free geometric grotesque to Nod's `'HeyWow'`.
- **Rules:**
  - Sentence case everywhere.
  - **NO** tiny uppercase letter-spaced micro-eyebrow labels (`tracking-widest uppercase text-xs` is forbidden).
  - Dramatic scale contrast:
    - Hero / Focal Display Number: `72px` to `148px` (`font-semibold`, `tracking-[-0.03em]`, `leading-[0.9]`)
    - Page / Section Title: `36px` to `52px` (`font-semibold`, `tracking-[-0.025em]`, `leading-[1.05]`)
    - Card / Block Title: `20px` to `26px` (`font-semibold`, `tracking-[-0.015em]`)
    - Body Copy: `16px` to `18px` (`font-normal`, `leading-[1.5]`)
    - Small / Meta: `13px` to `14px` (`font-medium`)

---

## 3. Shape Language & Motif

- **Primitives:** Half circles, quarter circles, full circles, pills, triangles, rounded squares in flat palette fills.
- **Stem with Hollow Node Motif:** Thin `1.5px–2px` `#383030` lines terminating in a small hollow circle (`fill="#FFFFFF"`, `stroke="#383030"`, `strokeWidth="2"`) used on Hero letters, Tile Grid connectors, Dashboard Deadline Line, Opportunity Detail dividers, Document reuse connectors, Roadmap timeline, and Tutorial callout connectors.
- **Radii:** Panels `24px–36px`; buttons, filter chips, and readiness pills `9999px` (full pill).

---

## 4. Logo

Wordmark **`campusbridge`** in bold lowercase geometric grotesque (`#383030`) paired with a simple flat geometric mark: a cobalt/mint circle node sitting neatly atop a vermilion/butter half-circle arch — no glow, no shadows, no gradients.

---

## 5. Status Shapes (Shape + Color + Label — Never Color Alone)

| Status | Custom Geometric SVG Shape | Color |
|---|---|---|
| **Met** | Filled Circle | Mint `#77C6B3` |
| **Unmet** | Filled Upward Triangle | Vermilion `#EC5212` |
| **Unverified** | Filled Top Half-Circle | Butter Yellow `#FFD37D` |
| **Planned** | Outlined Pill / Circle with Dashed Charcoal Stroke | `#383030` dashed stroke on transparent/cream |

### Document Status Shapes
- **Ready:** Filled Mint Circle (`#77C6B3`)
- **Draft:** Filled Butter Half-Circle (`#FFD37D`)
- **Missing:** Filled Vermilion Triangle (`#EC5212`)
- **Needs update:** Outlined Vermilion Diamond / Double Ring (`#EC5212`)

### Custom SVG Category Glyphs (Geometric — No Generic Icon Library Decoration)
- **Scholarship:** Half circle resting on a thin stem with node
- **Internship:** Rounded square
- **Competition:** Equilateral triangle
- **Exchange:** Two overlapping circles
- **Leadership:** Quarter-circle flag on a thin stem
- **Hackathon:** Pill + dot
- **Incubator:** Stacked half-circle + circle
