# ANIMATION SPECIFICATION — CAMPUSBRIDGE (GSAP + Lenis)

ALL non-trivial animations live in modular GSAP timeline factories under `/src/animations/` (one module per sequence, exposing `play`, `reverse`, `kill`, and tunable config objects). `gsap` + `ScrollTrigger` are registered once in `src/components/providers/SmoothScrollProvider.tsx`, cleaned up via `gsap.context().revert()`, and honor `prefers-reduced-motion` (instant final states, zero sway/wipes). Scroll reveals play **once** (`once: true`), never scrubbed.

---

## Video Reference Breakdown (`Screen_Recording_2026-11-29_224705.mp4`)

### Sequence 1: Hero State 1 Intro & Interactive Sway (`src/animations/heroLetters.ts`)
Observed in video `00:00–00:12` (giant flat-shape letters on stems over small offset word):

| Step | Element | From | To | Duration | Delay | Ease | Stagger |
|---|---|---|---|---|---|---|---|
| 1 | Outer pastel frame | `#FFDAD6` | `#FFDAD6` | `0.4s` | `0s` | `power2.out` | — |
| 2 | Giant `CAMPUS` letters (6 groups) | `y: 44, scale: 0.72, opacity: 0, rotation: ±12°` | `y: 0, scale: 1, opacity: 1, rotation: restAngle` | `0.68s` | `0.10s` | `back.out(1.45)` | `0.065s` (L→R) |
| 3 | Thin curved stems (`path`) | `strokeDashoffset: len` | `strokeDashoffset: 0` | `0.52s` | `0.26s` | `power2.out` | `0.055s` (L→R) |
| 4 | Stem hollow circle nodes | `scale: 0, opacity: 0` | `scale: 1, opacity: 1` | `0.32s` | `0.46s` | `back.out(2.2)` | `0.05s` |
| 5 | Small offset word `bridge` | `y: 22, opacity: 0` | `y: 0, opacity: 1` | `0.48s` | `0.64s` | `power3.out` | `0.035s` |
| 6 | Lower white band headline & copy | `yPercent: 105, opacity: 0` | `yPercent: 0, opacity: 1` | `0.55s` | `0.72s` | `power3.out` | `0.08s` |
| 7 | Idle sway (continuous) | `rotation: rest - 3°, y: 0` | `rotation: rest + 3°, y: -5` | `2.8s–3.7s` | staggered | `sine.inOut` (`repeat: -1, yoyo: true`) | `0.28s` |
| 8 | Hover letter impulse | current angle | `rotation: ±10°, scale: 1.05` → settle | `0.45s` | `0s` | `elastic.out(1, 0.42)` | — |

### Sequence 2: Hero State Transition — Eye/Iris Aperture Wipe (`src/animations/heroTransitions.ts`)
Observed in video `00:12–00:15` (Pink → Charcoal + Tile Grid) and `00:17–00:19` (Charcoal → Pink + Hills):

| Step | Element | From | To | Duration | Delay | Ease | Stagger |
|---|---|---|---|---|---|---|---|
| 1 | Outgoing slide shapes | `scale: 1, opacity: 1` | `scale: 0.86, y: -18, opacity: 0` | `0.26s` | `0s` | `power2.in` | `0.02s` |
| 2 | Outer frame background | current frame color | target frame color (`#383030` or `#FFDAD6`) | `0.45s` | `0.06s` | `power2.inOut` | — |
| 3 | Eye wipe curtain overlay | `opacity: 0` | `opacity: 1` (charcoal `#383030`) | `0.16s` | `0.08s` | `power1.out` | — |
| 4 | Almond white eye aperture (`scaleY`) | `scaleY: 0.04, scaleX: 0.7` | `scaleY: 1, scaleX: 1` | `0.34s` | `0.16s` | `power3.out` | — |
| 5 | Coral iris circle (`#FF8787`) | `scale: 0.6, x: -30` | `scale: 1, x: 12 → 0` | `0.36s` | `0.20s` | `power2.inOut` | — |
| 6 | Swap active slide content | hidden | mounted underneath | `0s` | `0.46s` | — | — |
| 7 | Eye shrinks to circular lens / closes | `scaleY: 1, opacity: 1` | `scaleY: 0.02, opacity: 0` | `0.28s` | `0.50s` | `power3.in` | — |
| 8 | Incoming slide intro plays | initial hidden | settled final state | `0.75s` | `0.62s` | per-slide ease | per-slide |

### Sequence 3: Hero State 2 — 3×4 Geometric Tile Grid (`src/animations/heroTileGrid.ts`)
Observed in video `00:15–00:16` (12 tiles representing our 12 dummy opportunities + horizontal node lines):

| Step | Element | From | To | Duration | Delay | Ease | Stagger |
|---|---|---|---|---|---|---|---|
| 1 | 12 geometric tiles (3 cols × 4 rows) | `scale: 0.4, opacity: 0, y: 16` | `scale: 1, opacity: 1, y: 0` | `0.52s` | `0s` | `back.out(1.4)` | `0.035s` (center-out) |
| 2 | Horizontal edge lines (left & right) | `strokeDashoffset: len` | `strokeDashoffset: 0` | `0.46s` | `0.28s` | `power2.out` | `0.06s` |
| 3 | Edge hollow nodes | `scale: 0` | `scale: 1` | `0.28s` | `0.46s` | `back.out(2)` | `0.05s` |
| 4 | Lower band headline + copy | `yPercent: 105, opacity: 0` | `yPercent: 0, opacity: 1` | `0.48s` | `0.24s` | `power3.out` | `0.08s` |

### Sequence 4: Hero State 3 — Hills & Geometric Figure Assembly (`src/animations/heroHills.ts`)
Observed in video `00:20–00:24` (semicircle hills rising, stem drawing, figure snapping together, floaters drifting):

| Step | Element | From | To | Duration | Delay | Ease | Stagger |
|---|---|---|---|---|---|---|---|
| 1 | 4 overlapping semicircle hills (mint, yellow, cobalt, blush) | `y: 120, scaleY: 0.5, opacity: 0` | `y: 0, scaleY: 1, opacity: 1` | `0.56s` | `0s` | `back.out(1.25)` | `0.07s` |
| 2 | Vertical center stem (`path`) | `strokeDashoffset: len` | `strokeDashoffset: 0` | `0.36s` | `0.26s` | `power2.out` | — |
| 3 | Vermilion lower half-circle body | `scale: 0, rotation: -18°` | `scale: 1, rotation: 0°` | `0.48s` | `0.38s` | `back.out(1.7)` | — |
| 4 | Charcoal wing semicircle + yellow/blush head & triangle beak | `scale: 0, y: -18, rotation: 16°` | `scale: 1, y: 0, rotation: 0°` | `0.58s` | `0.50s` | `elastic.out(1, 0.55)` | `0.06s` |
| 5 | Floating small geometric accents (squares, triangles, dots) | `scale: 0, opacity: 0` | `scale: 1, opacity: 1` + slow sine drift | `0.42s` | `0.62s` | `back.out(1.6)` | `0.05s` |

### Sequence 5: Signature App Entry Transition (`src/animations/entryTransition.ts`)
Used ONLY when entering the app from Landing (`/`) or finishing Onboarding (`/onboarding`):

| Step | Element | From | To | Duration | Delay | Ease | Stagger |
|---|---|---|---|---|---|---|---|
| 1 | Fullscreen warm charcoal/pink overlay | `opacity: 0` | `opacity: 1` | `0.24s` | `0s` | `power2.out` | — |
| 2 | 3×4 geometric tile grid assembles at center | `scale: 0.3, x/y scattered, opacity: 0` | `scale: 1, x: 0, y: 0, opacity: 1` | `0.52s` | `0.08s` | `back.out(1.5)` | `0.025s` |
| 3 | Caption (`Building your opportunity map...`) | `y: 12, opacity: 0` | `y: 0, opacity: 1` | `0.28s` | `0.36s` | `power2.out` | — |
| 4 | Next.js router pushes destination | — | route mounted | `0s` | `0.68s` | — | — |
| 5 | Tile grid collapses & glides into `#navbar-brand-logo` | centered grid | `x/y` of navbar logo, `scale: 0.14`, `opacity: 0` | `0.54s` | `0.92s` | `power3.inOut` | — |
| 6 | Overlay fades out revealing light app | `opacity: 1` | `opacity: 0` | `0.24s` | `1.32s` | `power2.out` | — |

### Sequence 6: Route Color-Block Wipe (`src/animations/routeWipe.ts`)
Used for normal in-app navigation between sections:
- Flat horizontal/vertical curtain in destination section's pastel frame color (`scaleY: 0 → 1` over `0.18s`, `power2.in`, then `scaleY: 1 → 0` top-exit over `0.22s`, `power2.out`). Never blocks or lags interaction.

### Sequence 7: Tutorial Spotlight, Connector & Micro-Interactions (`src/animations/tutorialTimelines.ts`, `src/animations/microInteractions.ts`)
- **Spotlight SVG mask rect:** tweens `x`, `y`, `width`, `height`, `rx` smoothly (`0.42s`, `power3.inOut`) from step to step.
- **Callout panel:** scales/slides in (`scale: 0.94 → 1, y: 12 → 0`, `0.34s`, `back.out(1.4)`) with masked headline reveal.
- **Stem connector with hollow node:** SVG path `strokeDashoffset` draws from callout edge to target (`0.38s`, `power2.out`), hollow node pops (`back.out(2)`).
- **Status shape morph (`Unverified` half-circle → `Met` full circle):** GSAP scale/rotate pop (`0.42s`, `back.out(1.8)`) + match number count-up tween (`0.65s`, `power2.out`).
- **Checklist tick:** SVG stroke draw (`0.28s`, `power2.out`) + readiness pill fill pop (`back.out(1.8)`).
- **Notification count shape pop:** `scale: 1 → 1.35 → 1` (`0.48s`, `elastic.out(1, 0.45)`).
