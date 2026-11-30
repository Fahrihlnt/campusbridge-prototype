export interface FeatureMatrixRow {
  feature: string;
  group: string;
  status: "implemented" | "prototype" | "mock" | "planned";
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
    feature: "BridgeAI — source-grounded AI Application Assistant",
    group: "AI Assistant",
    status: "prototype",
    notes:
      "Implemented as an early prototype powered by the Gemini API using only the synthetic demo data on screen (with deterministic offline fallback). Explains rules, cites sources, drafts organizer clarification emails, and requires confirmation before any action.",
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
    feature: "BridgeAI production hardening (verified ingestion, accuracy & safety review)",
    group: "Next step",
    status: "planned",
    notes:
      "Verified source ingestion pipeline, structured accuracy evaluation with pilot students, safety review, and backend integration with real listings.",
  },
  {
    feature: "Production backend (Node/Express + PostgreSQL + SSO) & campus pilot",
    group: "Next step",
    status: "planned",
    notes:
      "Replace deterministic localStorage dummy data with persistent REST API, relational rule schema, encrypted file vault, university SSO, and a 50–100 student pilot cohort.",
  },
];

export const TEAM_MEMBERS = [
  { name: "Inger Ludwig Azarya Sihombing", role: "Team leader" },
  { name: "Alvia Setyani Putri", role: "Team member" },
  { name: "Fahri Halianto", role: "Team member" },
  { name: "Gabriel Alexander T Togatorop", role: "Team member" },
];
