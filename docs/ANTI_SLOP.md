# ANTI-SLOP RULES — CAMPUSBRIDGE Visual Quality Gate

Every single screen and component MUST pass this checklist before moving to the next phase.

## FORBIDDEN (Zero Tolerance)
- Dark backgrounds anywhere (except the Hero State 2 `#383030` outer frame).
- Glassmorphism (`backdrop-blur`, translucent dark cards, frosted glass).
- Neon or colored glow shadows (`box-shadow: 0 0 ...`).
- Drop shadows on cards, callouts, or buttons (separation comes from flat color blocks and whitespace).
- Any CSS gradient (including background gradients and text gradients).
- Purple / indigo AI-SaaS palettes (`#8B6CFF`, neon cyan, etc.).
- Left sidebar of generic line icons.
- Rows of identical rounded cards with an icon inside a tinted square.
- Four identical KPI stat cards in a row.
- Gray-bordered cards with soft shadows.
- Tiny uppercase letter-spaced eyebrow labels (`uppercase tracking-widest text-[10px]`).
- Emoji anywhere in the UI.
- Icon-library icons (`lucide-react`) used as decoration everywhere (use our custom flat geometric SVG glyphs and status shapes; keep minimal functional UI glyphs like arrows/close/search quiet).
- Badges stacked on everything.
- Buzzword copy: `"seamless"`, `"supercharge"`, `"unlock"`, `"empower"`, `"all-in-one"`, `"elevate"`, `"next-gen"`.
- Centered-everything layouts.
- Lorem ipsum or generic placeholder names.
- Default Shepherd / Intro.js / Joyride tutorial styling.

## REQUIRED
- **Asymmetric Nod layouts:** huge confident headline or real number on the left, concise human paragraph on the right.
- **Big confident geometric typography:** single font family (`Outfit`), dramatic size contrast (`72–148px` display vs `16–18px` body), sentence case everywhere.
- **Large flat color blocks** (at most 3–4 accents per screen) and generous whitespace inside rounded white/cream panels on pastel section frames.
- **ONE clear focal point per screen** (e.g., Dashboard: huge `"5 days"` countdown; Opportunity Detail: huge title + live match number; Roadmap: continuous charcoal node timeline).
- **Specific, human student copy** grounded in the real dummy data (e.g., *"Your TOEFL expires 20 Mar 2027. Exchange programs usually want 6 months of validity."*).
- **Consistent spacing scale and crisp grid alignment.**

## Self-Review Gate
After completing each screen:
1. Open or screenshot the rendered page.
2. Compare directly against the Nod Coding Bootcamp frames (`Screen_Recording_2026-11-29_224705.mp4` and `REFERENCES.md`).
3. Ask: *"Could this screen be mistaken for a default AI-generated SaaS dashboard?"*
4. If yes — strip borders/icons/clutter and rebuild with flat color blocks, asymmetry, and real geometric shapes before proceeding.
