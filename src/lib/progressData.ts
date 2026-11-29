export interface FeatureMatrixRow {
  feature: string;
  group: string;
  status: "implemented" | "mock" | "planned";
  notes: string;
  route?: string;
}

export const FEATURE_MATRIX: FeatureMatrixRow[] = [
  {
    feature: "Explainable rule-based eligibility engine",
    group: "Star 1",
    status: "implemented",
    notes:
      "Pure unit-testable rules computing Met circles, Unmet triangles, and Unverified half-circles live with inline profile fixes and ambiguous wording flags.",
    route: "/opportunities/technova-summer-internship",
  },
  {
    feature: "Side-by-side opportunity comparison (2–3 items)",
    group: "Star 1",
    status: "implemented",
    notes:
      "Compare match score, document pills, days left, and remaining gaps side by side from Discover.",
    route: "/discover",
  },
  {
    feature: "Document readiness library and reuse map",
    group: "Star 2",
    status: "implemented",
    notes:
      "Reusable student files, per-application readiness rings, TOEFL expiry warning (20 Mar 2027), simulated upload, and slide-in tips outlines.",
    route: "/documents",
  },
  {
    feature: "Readiness analyzer and dated checklist",
    group: "Star 2",
    status: "implemented",
    notes:
      "Turns unmet/unverified gaps into checkable steps with estimated minutes and target due dates spaced ahead of each deadline.",
    route: "/opportunities/bright-future-scholarship-2027",
  },
  {
    feature: "Smart tiered reminders (D-7, D-3, D-1) and preferences",
    group: "Star 3",
    status: "implemented",
    notes:
      "Names the exact missing document or unverified field, driven live by the mockable demo clock, with quiet hours and digest toggles.",
    route: "/notifications",
  },
  {
    feature: "Onboarding, Kanban tracker, Roadmap, and guided tutorials",
    group: "Core flow",
    status: "implemented",
    notes:
      "Drag-and-drop 4-column Kanban, charcoal node-line Roadmap + Month Calendar, and a 3-layer GSAP tutorial system.",
    route: "/tracker",
  },
  {
    feature: "AI Application Assistant (source-grounded)",
    group: "Planned",
    status: "mock",
    notes:
      "Interactive UI with scripted, rule-grounded replies citing original source metadata. Live RAG LLM backend is scheduled post-semifinal.",
    route: "/ai-assistant",
  },
  {
    feature: "Admin and source curation panel",
    group: "Planned",
    status: "mock",
    notes:
      "Local table to add/edit listings and toggle verification status. Campus curator role auth is scheduled post-semifinal.",
    route: "/admin",
  },
  {
    feature: "Production backend (Node/Express + PostgreSQL + SSO)",
    group: "Next step",
    status: "planned",
    notes:
      "Replace deterministic localStorage dummy data with persistent REST API, relational rule schema, encrypted file vault, and university SSO.",
  },
  {
    feature: "Single-university pilot cohort validation",
    group: "Next step",
    status: "planned",
    notes:
      "Measure completion rate with 50–100 undergraduate pilot testers against our survey baseline (90.3% abandonment).",
  },
];

export const TEAM_MEMBERS = [
  { name: "Inger Ludwig Azarya Sihombing", role: "Team leader" },
  { name: "Alvia Setyani Putri", role: "Team member" },
  { name: "Fahri Halianto", role: "Team member" },
  { name: "Gabriel Alexander T Togatorop", role: "Team member" },
];
