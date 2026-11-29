# CAMPUSBRIDGE

**CAMPUSBRIDGE** is an interactive, explainable student opportunity readiness web application built by **Team Hopeless Rom** (Inger Ludwig Azarya Sihombing, Alvia Setyani Putri, Fahri Halianto, and Gabriel Alexander T Togatorop) for the **Google Developer Group (Bandung Institute of Technology)** competition semifinal — *Case 1: Smarter Campus and Learning*. Instead of acting as another passive link aggregator, CAMPUSBRIDGE connects university students from opportunity discovery to application readiness through live rule-based eligibility checks (`Met`, `Unmet`, `Unverified`), reusable document readiness tracking, deadline-aware preparation checklists, tiered smart reminders (`D-7`, `D-3`, `D-1`), and an interactive three-layer guided tutorial system — all running deterministically on local dummy data with zero backend dependencies.

---

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

To run the production build and unit tests:

```bash
npm test
npm run build
npm run start
```

---

## Demo Clock, Demo Controls & `?tour=off`

- **Fixed Demo Date:** The entire prototype uses a deterministic mock clock fixed at **`29 November 2026`** (never real `new Date()`), so every deadline countdown, expiry warning, and reminder tier behaves identically on every demo run.
- **Demo Controls (`Alt+D` or bottom-right `Demo` pill):**
  - **Reset demo data (`29 Nov 2026`):** Restores Raka Pratama's initial state, documents, tracker, notifications, and clock. Always click this before starting a live demo or recording.
  - **Fast-forward clock (`+1 day` / `+3 days`):** Advances the mock clock and automatically fires live `D-7` / `D-3` / `D-1` reminders naming exact incomplete documents or unverified requirements.
  - **Quick-fill live triggers:** One-click buttons to *Fill organizational experience*, *Mark availability (3 months)*, or *Upload recommendation letter* to demonstrate `Unverified`/`Unmet` flipping live to `Met`.
  - **Tutorial controls:** Toggle *Tutorials on/off*, *Reset all tours*, or *Replay global tour*.
- **Clean Video Recording Flag (`?tour=off`):** Append `?tour=off` to any URL (for example, `/dashboard?tour=off` or `/opportunities/technova-summer-internship?tour=off`) to suppress automatic spotlight tours while keeping the `?` *"How this works"* visual guide drawer available on demand.

---

## Presentation Demo Script

1. **Landing Hero Carousel (`/`):** Show State 1 (**CAMPUS** giant flat geometric shapes on curved stems + offset **bridge** + `96.8%` survey stat), advance via the right arrow through the **Eye/Iris** transition into State 2 (**12-tile opportunity grid**, `Every requirement, checked`, `90.3%`) and State 3 (**Hills + geometric figure**, `From unverified to ready`, `90.3%`).
2. **Survey Evidence & How It Works (`/#evidence`, `/#how-it-works`):** Scroll to trigger the count-up color blocks (`96.8%`, `90.3%`, `90.3%`, `n = 31 students`) and the 4-step horizontal node line.
3. **Onboarding & Entry Transition (`/onboarding` → `/dashboard`):** Click **Start my profile**, step through Raka Pratama's pre-filled academic profile (leaving organizational experience and availability blank), and click **Build my opportunity map** to play the assembling 3×4 tile-grid transition into the app.
4. **Dashboard ("Today") (`/dashboard`):** Highlight the huge **`5 days`** focal countdown, the horizontal charcoal deadline line, the top 3 color-block match tiles, and profile completeness pills.
5. **Opportunity Detail & Live Unverified → Met Flip (`/opportunities/technova-summer-internship`):** Show **83%** match (`5/6 Met`, `1 Unverified` butter half-circle). Click **Why unverified?**, save 3 months availability, and watch the half-circle morph to a mint circle while **83% counts up to 100%**.
6. **Readiness Analyzer:** Switch to the **Readiness analyzer** tab and check off a step to watch readiness pills fill and remaining workload decrease.
7. **Document Readiness (`/documents`):** Point out Bright Future Scholarship (`2/4 ready`) and the plain-language TOEFL expiry warning (`20 Mar 2027`). Upload **Recommendation Letter** and watch Bright Future jump live to `3/4 ready`. Open **Tips and outline** on Motivation Letter.
8. **Application Tracker (`/tracker`):** Drag a white card across the four pastel columns (`Saved`, `Preparing`, `Submitted`, `Result`).
9. **Roadmap (`/roadmap`):** View the month-grouped charcoal node line with the vermilion Today triangle, and toggle **Month calendar**.
10. **Smart Tiered Reminders (`/notifications`):** Open **Demo controls** (`Alt+D`), click **`+3 days`** (`29 Nov` → `2 Dec 2026`), watch the top-bar yellow count shape pop, and open **Notifications** to show the new **`D-3`** reminder explicitly naming what is still incomplete.
11. **Planned AI Assistant Mock (`/ai-assistant`):** Open the clearly badged **`Planned: prototype mock`** assistant, click a prompt pill, and highlight the **Cited source** block under the reply.
12. **Prototype Progress (`/progress`):** Conclude on the honest feature status table distinguishing live prototype features from scripted mocks and next-phase backend milestones.
