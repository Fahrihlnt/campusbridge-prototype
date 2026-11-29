# TUTORIAL SYSTEM — CAMPUSBRIDGE (Three-Layer Animated Guidance)

Goal: A first-time undergraduate student—or a competition judge watching the live demo—understands every screen in seconds, completely inside our flat geometric Nod visual language (no Shepherd/Joyride/Intro.js styling).

---

## Design Decisions & Architecture

### Layer 1: Guided Spotlight Tour per Screen (`src/components/tutorial/TourEngine.tsx`)
- **Full-screen SVG Mask Overlay:** Flat charcoal `#383030` at `55%` opacity with a smoothly animated rounded rectangular cut-out (`x`, `y`, `width`, `height`, `rx`) around `[data-tour="<id>"]`.
- **Flat White Callout Card (No Shadow):** Rounded `28px`, flat `#FFFFFF` surface with a colored geometric step shape (circle, half-circle, triangle, or rounded square), concise human title, 1–2 specific sentences grounded in Raka's dummy data, pill buttons (`Back`, `Next` / `Done`, `Skip`), and a geometric shape step indicator (filled shape for active, quiet outlined/faded shapes for others).
- **Nod Stem Connector:** A thin `1.5px` charcoal SVG path ending in a hollow circle node connects the callout directly to the highlighted element, drawn via GSAP `strokeDashoffset` on every step change.
- **Target Pulse & Smooth Scroll:** Lenis scrolls the target into view first; target gets a crisp flat shape-colored ring pulse (no neon glow).
- **Interactive Steps:** Marked with `interactive: true` (`"Try it: ..."`). The tour listens for the real store state change or DOM click, plays a quick mint check-pop success feedback, and auto-advances—while still allowing `Skip` or `Next` so nothing ever traps a presenter.
- **Accessibility & Responsive:** `role="dialog"`, `aria-modal="true"`, `aria-live="polite"` step announcements, focus trapped inside the callout, full keyboard support (`ArrowRight`, `ArrowLeft`, `Enter`, `Escape`). On viewports `< 768px`, the callout docks cleanly to the bottom edge.
- **Persistence & Recording Safety:**
  - Seen tours (`seenTours: Record<TourScreenId, boolean>`) and `tutorialsEnabled: boolean` are stored in Zustand (`localStorage`).
  - Passing `?tour=off` in any URL disables auto-launching tours cleanly for video recording.
  - Demo Controls include: **Tutorials on/off** toggle, **Reset all tours**, and **Replay global tour**.
  - Top bar **More** menu has **Take the tour**; every screen header has a flat circular **`?`** button.

### Layer 2: "How this works" Visual Drawer (`src/components/tutorial/HowItWorksDrawer.tsx`)
- Triggered by the **`?`** button in every screen header.
- Slides in flat from the right (`#FFFFFF` panel on `#FDFAF5` stage, zero shadow, `2px` hairline edge).
- Contains a **6–8 second looping GSAP shapes-only mini animation** illustrating the screen's core mechanic visually:
  - **Dashboard / Welcome:** Deadline nodes light up along a horizontal charcoal line while the nearest countdown ticks.
  - **Discover:** Color-block opportunity tiles filter down to high-match mint shapes and two slide into the compare bar.
  - **Eligibility (Opportunity Detail):** Three rows whose butter half-circles morph one by one into mint circles while the match percentage counts up (`50% → 100%`).
  - **Readiness Analyzer:** Three gap tasks get GSAP drawn checkmarks while empty readiness pills fill sequentially.
  - **Documents:** Empty pill slots fill one by one as documents attach across multiple opportunities and the readiness number climbs.
  - **Tracker:** A white application card glides smoothly across the four pastel columns (`Saved → Preparing → Submitted → Result`).
  - **Roadmap:** Deadline nodes appear along the charcoal timeline while the vermilion Today triangle slides forward.
  - **Notifications:** Smart reminder pills arrive at `D-7`, `D-3`, and `D-1` with a missing-item cue.
  - **Profile:** Empty dashed pills fill in with color and trigger an instant eligibility pulse.
- Paired with 3 crisp human bullet sentences and a soft-blue **`Start the tour`** pill button.

### Layer 3: Contextual Shape Hints & Tutorial Empty States (`src/components/tutorial/ContextualHint.tsx`)
- Quiet pulsing geometric dot + miniature stem-node hint on newly introduced interactive elements, automatically dismissed on first click/interaction (persisted in Zustand `dismissedHints`).
- Empty states (e.g., zero tracked apps, zero search matches, missing profile fields) feature a lonely geometric shape on a stem with one short human instruction explaining the first action.

---

## Per-Screen Tour Steps (Grounded in Raka Pratama's Dummy Data)
1. **Global Welcome (`global`, 5 steps):** Top bar sections → Huge Today countdown (`5 days`) → Horizontal deadline line → Quiet demo clock date (`Sunday, 29 November 2026`) → Notifications count shape.
2. **Dashboard (`dashboard`, 4 steps):** Closest deadline number (`5 days` for UI/UX Design Sprint) → Horizontal deadline line → Top recommendation color tile (big match %) → Profile completeness pills.
3. **Discover (`discover`, 5 steps):** Pill search & category filters → Card eligibility shape strip → Bookmark & compare buttons → Grid/List toggle → Bottom Compare pill tray.
4. **Opportunity Detail (`opportunity-detail`, 6 steps):** Big match percentage → A Met mint circle row → An Unmet vermilion triangle row (or eligibility breakdown) → Unverified butter half-circle with *"Why unverified?"* (**interactive**: click to open) → Required document pills → Source verification box & sticky *"Add to my applications"* bar.
5. **Readiness Analyzer (`readiness-analyzer`, 4 steps):** Gap checklist → Effort estimate & due date → Check off one item (**interactive**) → Readiness pills filling up.
6. **Documents (`documents`, 5 steps):** Status shapes (circle / half-circle / triangle) → TOEFL expiry warning (`20 Mar 2027`) → *"Attached to N applications"* node connectors → Tips & template drawer button → Upload Recommendation Letter (**interactive**).
7. **Tracker (`tracker`, 4 steps):** Four pastel pipeline columns → Progress pill strip on cards → Drag or move a card (**interactive**) → Opening any card for full eligibility details.
8. **Roadmap (`roadmap`, 3 steps):** Charcoal timeline grouped by month → Vermilion Today triangle → Smaller checklist due-date nodes.
9. **Notifications (`notifications`, 4 steps):** Category filter pills → Tiered D-7/D-3/D-1 reminder naming what is incomplete → Preferences slide-in button → Quiet hours & digest frequency.
10. **Profile (`profile`, 3 steps):** Completeness pill row → Empty fields (`Organizational experience`, `Availability`) that cause Unverified flags → Live re-check confirmation.
