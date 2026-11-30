import { PALETTE } from "@/components/ui/Shapes";

export type TourStepShape = "circle" | "half" | "triangle" | "square" | "pill";

export interface TourStep {
  id: string;
  target: string; // matches [data-tour="<target>"]
  title: string;
  body: string;
  shape: TourStepShape;
  color: string;
  interactive?: boolean;
  interactiveHint?: string;
}

export interface ScreenGuide {
  id: string;
  label: string;
  drawerTitle: string;
  bullets: [string, string, string];
  steps: TourStep[];
}

export const SCREEN_GUIDES: Record<string, ScreenGuide> = {
  global: {
    id: "global",
    label: "Welcome tour",
    drawerTitle: "How CAMPUSBRIDGE works",
    bullets: [
      "Every opportunity is checked live against Raka's profile and reusable documents.",
      "Blank profile fields show as butter half-circles (Unverified) instead of silently rejecting you.",
      "Use the Demo pill at the bottom-right (or Alt+D) anytime to fast-forward days or reset data.",
    ],
    steps: [
      {
        id: "g-nav",
        target: "top-nav",
        title: "Everything lives in one clean top bar",
        body: "Jump between Dashboard, Discover, Documents, Tracker, Roadmap, Notifications, Profile, and BridgeAI. Planned Admin mock and this tour sit quietly under More.",
        shape: "pill",
        color: PALETTE.sky,
      },
      {
        id: "g-today",
        target: "dashboard-focal",
        title: "Your nearest deadline, impossible to miss",
        body: "UI/UX Design Sprint closes in 5 days (already submitted). TechNova Summer Internship is next in 9 days, blocked by one unverified field.",
        shape: "circle",
        color: PALETTE.vermilion,
      },
      {
        id: "g-line",
        target: "dashboard-deadline-line",
        title: "All upcoming deadlines on one horizontal line",
        body: "Each node marks a real deadline relative to today. Tap any node to jump straight into its eligibility checklist.",
        shape: "half",
        color: PALETTE.butter,
      },
      {
        id: "g-clock",
        target: "demo-clock-date",
        title: "Deterministic demo clock",
        body: "Today is fixed at Sunday, 29 November 2026 so every countdown and reminder is reproducible. Fast-forward days anytime via Demo controls.",
        shape: "square",
        color: PALETTE.mint,
      },
      {
        id: "g-notifs",
        target: "nav-notifications",
        title: "Actionable reminder counter",
        body: "This yellow count shape pops whenever D-7, D-3, or D-1 reminders arrive naming the exact missing document or unverified field.",
        shape: "triangle",
        color: PALETTE.butter,
      },
    ],
  },

  dashboard: {
    id: "dashboard",
    label: "Dashboard",
    drawerTitle: "How Today works",
    bullets: [
      "The biggest number on the screen is always your closest deadline, paired with what is blocking you right now.",
      "The horizontal deadline line plots every tracked application by date so busy weeks stand out early.",
      "Recommendation tiles rank all 12 listings live from your rule-based match score and document pills.",
    ],
    steps: [
      {
        id: "d-focal",
        target: "dashboard-focal",
        title: "This is the closest deadline",
        body: "5 days until UI/UX Design Sprint closes — you already submitted it. Next up is TechNova Summer Internship in 9 days.",
        shape: "circle",
        color: PALETTE.vermilion,
      },
      {
        id: "d-line",
        target: "dashboard-deadline-line",
        title: "Your deadline line",
        body: "Every tracked deadline sits along this charcoal node line in chronological order. Hover or click any node to inspect its readiness.",
        shape: "half",
        color: PALETTE.cobalt,
      },
      {
        id: "d-recs",
        target: "dashboard-recommendations",
        title: "Top explainable matches",
        body: "Color-block tiles surface your strongest opportunities with live match percentages and document readiness pills.",
        shape: "square",
        color: PALETTE.mint,
      },
      {
        id: "d-profile",
        target: "dashboard-profile-pills",
        title: "Profile completeness in pills",
        body: "Empty pills show the exact missing fields (like internship availability and organizational tenure) causing Unverified flags.",
        shape: "pill",
        color: PALETTE.butter,
      },
    ],
  },

  discover: {
    id: "discover",
    label: "Discover",
    drawerTitle: "How Discover works",
    bullets: [
      "Filter all 12 curated opportunities using flat pill controls by category, match level, deadline window, or verification.",
      "Every card shows a live shape strip of Met circles, Unverified half-circles, and Unmet triangles.",
      "Pick 2 or 3 opportunities into the bottom Compare tray to weigh match, docs, and days left side by side.",
    ],
    steps: [
      {
        id: "dis-filters",
        target: "discover-filters",
        title: "Search and filter with flat pills",
        body: "Narrow by category, match level, deadline window, or verified sources without leaving the page.",
        shape: "pill",
        color: PALETTE.mint,
      },
      {
        id: "dis-strip",
        target: "discover-card-strip",
        title: "Read eligibility at a glance",
        body: "Each card pairs a big match number with a compact strip of status shapes and document readiness pills.",
        shape: "circle",
        color: PALETTE.cobalt,
      },
      {
        id: "dis-actions",
        target: "discover-card-actions",
        title: "Bookmark or add to Compare",
        body: "Save interesting listings or mark up to 3 to compare side by side before spending hours on essays.",
        shape: "square",
        color: PALETTE.butter,
      },
      {
        id: "dis-view",
        target: "discover-view-toggle",
        title: "Switch between color blocks and dense rows",
        body: "Toggle between the alternating color-block grid and a scannable list view with the same shape markers.",
        shape: "half",
        color: PALETTE.sky,
      },
      {
        id: "dis-compare",
        target: "discover-compare-trigger",
        title: "Compare 2 to 3 listings side by side",
        body: "Once you pick two listings, open the Compare view to contrast match score, document readiness, and missing gaps.",
        shape: "triangle",
        color: PALETTE.vermilion,
      },
    ],
  },

  "opportunity-detail": {
    id: "opportunity-detail",
    label: "Eligibility Check",
    drawerTitle: "How Eligibility Check works",
    bullets: [
      "Each requirement is evaluated live as a mint circle (Met), vermilion triangle (Unmet), or butter half-circle (Unverified).",
      "Tap 'Why unverified?' on any blank field to fill it inline and watch the shape morph to Met while the match score counts up.",
      "Ambiguous organizer wording is explicitly flagged so unclear posts never catch you off guard.",
    ],
    steps: [
      {
        id: "od-score",
        target: "opp-match-score",
        title: "Live rule-based match score",
        body: "Computed strictly from your profile and ready documents — zero black-box AI guessing. Watch this number climb as you verify gaps.",
        shape: "circle",
        color: PALETTE.mint,
      },
      {
        id: "od-met",
        target: "opp-row-met",
        title: "Mint circle means Met",
        body: "Every passed rule explains why in plain language, citing your exact GPA, major, skill, or ready document.",
        shape: "circle",
        color: PALETTE.mint,
      },
      {
        id: "od-unmet",
        target: "opp-row-unmet",
        title: "Vermilion triangle means Unmet",
        body: "Shows what is currently missing or below threshold — such as a Draft motivation letter or Missing recommendation letter.",
        shape: "triangle",
        color: PALETTE.vermilion,
      },
      {
        id: "od-unverified",
        target: "opp-row-unverified",
        title: "Try it: tap 'Why unverified?'",
        body: "Butter half-circles mean a profile field is blank or organizer wording is unclear. Tap 'Why unverified?' to fill it inline.",
        shape: "half",
        color: PALETTE.butter,
        interactive: true,
        interactiveHint: "Click 'Why unverified?' on the highlighted row to continue",
      },
      {
        id: "od-docs",
        target: "opp-required-docs",
        title: "Required documents mapped automatically",
        body: "Filled mint pills are already Ready in your library and reused here automatically.",
        shape: "pill",
        color: PALETTE.sky,
      },
      {
        id: "od-source",
        target: "opp-source-box",
        title: "Source transparency and tracking",
        body: "Every listing links back to its original source with update date and verification status. Use the sticky bar below to track it.",
        shape: "square",
        color: PALETTE.cobalt,
      },
    ],
  },

  "readiness-analyzer": {
    id: "readiness-analyzer",
    label: "Readiness Analyzer",
    drawerTitle: "How Readiness Analyzer works",
    bullets: [
      "Every Unmet or Unverified gap becomes an actionable checklist step automatically.",
      "Each step carries an effort estimate and a target due date calculated backward from the deadline.",
      "Checking off a task fills the next readiness pill and lowers your remaining workload live.",
    ],
    steps: [
      {
        id: "ra-list",
        target: "analyzer-list",
        title: "Your gap list turned into steps",
        body: "Instead of staring at a long rubric, CAMPUSBRIDGE lists only the concrete items still standing between you and submitting.",
        shape: "square",
        color: PALETTE.cobalt,
      },
      {
        id: "ra-effort",
        target: "analyzer-effort",
        title: "Effort and target due dates",
        body: "Every task shows estimated minutes and a due date spaced safely ahead of the real closing date.",
        shape: "half",
        color: PALETTE.butter,
      },
      {
        id: "ra-check",
        target: "analyzer-first-check",
        title: "Try it: check off one step",
        body: "Tap the checkbox on the first checklist item to watch the GSAP checkmark draw and fill the next readiness pill.",
        shape: "circle",
        color: PALETTE.mint,
        interactive: true,
        interactiveHint: "Click the highlighted checkbox to watch readiness update",
      },
      {
        id: "ra-pills",
        target: "analyzer-pills",
        title: "Readiness pills update immediately",
        body: "Track how close this application is to done without messy percentages alone.",
        shape: "pill",
        color: PALETTE.mint,
      },
    ],
  },

  documents: {
    id: "documents",
    label: "Documents",
    drawerTitle: "How Document Readiness works",
    bullets: [
      "Store core files once and attach them automatically to every scholarship, internship, or exchange that needs them.",
      "Expiry warnings surface early — your TOEFL expires 20 Mar 2027, which may block 2027 exchanges.",
      "Upload a missing file like your Recommendation Letter to watch application readiness pills jump live.",
    ],
    steps: [
      {
        id: "doc-shapes",
        target: "doc-readiness-strip",
        title: "Per-application document readiness",
        body: "Each tracked opportunity maps straight to your library. Watch Bright Future Scholarship climb from 2/4 to 3/4 as soon as you upload.",
        shape: "pill",
        color: PALETTE.butter,
      },
      {
        id: "doc-expiry",
        target: "doc-toefl-expiry",
        title: "Plain-language expiry alerts",
        body: "Your TOEFL expires 20 Mar 2027. Exchange programs usually want 6 months of validity beyond departure.",
        shape: "half",
        color: PALETTE.butter,
      },
      {
        id: "doc-reuse",
        target: "doc-reuse-nodes",
        title: "Upload once, reuse everywhere",
        body: "Node lines show exactly how many opportunities reuse each document in your library.",
        shape: "circle",
        color: PALETTE.cobalt,
      },
      {
        id: "doc-tips",
        target: "doc-tips-trigger",
        title: "Reviewer tips and outlines",
        body: "Open the slide-in tips drawer on any document for concrete outlines like the 4-paragraph Motivation Letter structure.",
        shape: "square",
        color: PALETTE.sky,
      },
      {
        id: "doc-upload",
        target: "doc-rec-upload",
        title: "Try it: upload the Recommendation Letter",
        body: "Click 'Upload file' on Recommendation Letter to simulate attaching a signed PDF and watch readiness update live.",
        shape: "triangle",
        color: PALETTE.vermilion,
        interactive: true,
        interactiveHint: "Click 'Upload file' on Recommendation Letter to continue",
      },
    ],
  },

  tracker: {
    id: "tracker",
    label: "Application Tracker",
    drawerTitle: "How Application Tracker works",
    bullets: [
      "Four flat pastel columns organize every application from Saved to Preparing, Submitted, and Result.",
      "Each white card shows live progress as a row of pills computed from eligibility, documents, and checklist steps.",
      "Drag a card across columns (or pick a stage) to update your pipeline immediately.",
    ],
    steps: [
      {
        id: "tr-cols",
        target: "tracker-columns",
        title: "Four flat pipeline columns",
        body: "Saved, Preparing, Submitted, and Result keep parallel applications separated without visual noise.",
        shape: "square",
        color: PALETTE.sky,
      },
      {
        id: "tr-pills",
        target: "tracker-card-pills",
        title: "Progress as flat pills",
        body: "See at a glance how many requirements and documents are ready on each tracked card.",
        shape: "pill",
        color: PALETTE.mint,
      },
      {
        id: "tr-drag",
        target: "tracker-first-card",
        title: "Try it: drag or move a card",
        body: "Drag any card into another column—or change its stage dropdown—to test the live pipeline.",
        shape: "circle",
        color: PALETTE.cobalt,
        interactive: true,
        interactiveHint: "Drag a card or change its stage selector to advance",
      },
      {
        id: "tr-open",
        target: "tracker-card-link",
        title: "Open any card for deep checks",
        body: "Click the opportunity title on any card to jump directly into its Eligibility Check and Readiness Analyzer.",
        shape: "half",
        color: PALETTE.butter,
      },
    ],
  },

  roadmap: {
    id: "roadmap",
    label: "Roadmap",
    drawerTitle: "How Roadmap works",
    bullets: [
      "Deadlines and checklist due dates live together on one continuous charcoal node line grouped by month.",
      "The vermilion triangle marks Today (29 Nov 2026) and moves forward whenever you advance the demo clock.",
      "Toggle Month Calendar to inspect busy weeks and check off preparation milestones directly.",
    ],
    steps: [
      {
        id: "rm-line",
        target: "roadmap-timeline",
        title: "Deadlines and prep milestones on one line",
        body: "Large circles mark closing deadlines; smaller hollow nodes mark checklist milestones derived backward from each deadline.",
        shape: "circle",
        color: PALETTE.peach,
      },
      {
        id: "rm-today",
        target: "roadmap-today-marker",
        title: "Today's vermilion triangle",
        body: "This vermilion triangle anchors where you stand today relative to every upcoming deadline.",
        shape: "triangle",
        color: PALETTE.vermilion,
      },
      {
        id: "rm-task",
        target: "roadmap-task-node",
        title: "Check off checklist nodes directly",
        body: "Tick any smaller milestone node to mark that prep step finished and reduce remaining effort.",
        shape: "half",
        color: PALETTE.mint,
      },
    ],
  },

  notifications: {
    id: "notifications",
    label: "Notifications",
    drawerTitle: "How Smart Reminders work",
    bullets: [
      "Filter alerts cleanly across Deadlines, Documents, New matches, and Source updates.",
      "D-7, D-3, and D-1 reminders never nag vaguely — each states the exact missing file or unverified field.",
      "Fast-forward the demo clock by +3 days in Demo Controls to watch a live D-3 reminder arrive.",
    ],
    steps: [
      {
        id: "nt-filters",
        target: "notif-filters",
        title: "Filter by reminder type",
        body: "Focus on urgent Deadlines, expiring Documents, New matches, or Source updates with one tap.",
        shape: "pill",
        color: PALETTE.coral,
      },
      {
        id: "nt-item",
        target: "notif-first-item",
        title: "Specific, action-first reminders",
        body: "Every tiered reminder names what is still blocking submission and links straight to the screen that fixes it.",
        shape: "triangle",
        color: PALETTE.vermilion,
      },
      {
        id: "nt-prefs",
        target: "notif-prefs-btn",
        title: "Tune tiers and quiet hours",
        body: "Open Preferences to toggle D-7 / D-3 / D-1 tiers, switch between instant/daily/weekly digests, and set quiet hours.",
        shape: "square",
        color: PALETTE.sky,
      },
      {
        id: "nt-clock",
        target: "notif-clock-trigger",
        title: "Test live D-3 triggers with Demo Controls",
        body: "Click here (or press Alt+D) and advance +3 days to watch a new D-3 reminder fire live.",
        shape: "half",
        color: PALETTE.butter,
      },
    ],
  },

  profile: {
    id: "profile",
    label: "Profile",
    drawerTitle: "How Student Profile works",
    bullets: [
      "Your profile feeds the deterministic rule engine — every change re-evaluates all 12 opportunities instantly.",
      "Empty fields like Organizational experience and Internship availability stay visible as Unverified rather than disqualifying you.",
      "Keep your TOEFL validity date updated so exchange blockers surface months ahead.",
    ],
    steps: [
      {
        id: "pr-complete",
        target: "profile-completeness",
        title: "Completeness as flat pills",
        body: "Each filled pill equals one verified profile dimension used by the eligibility rule engine.",
        shape: "pill",
        color: PALETTE.mint,
      },
      {
        id: "pr-empty",
        target: "profile-unverified-fields",
        title: "Blank fields that cause Unverified flags",
        body: "Organizational experience and Internship availability start empty on purpose. Fill either to watch opportunities flip to Met.",
        shape: "half",
        color: PALETTE.butter,
      },
      {
        id: "pr-save",
        target: "profile-confirm-btn",
        title: "Instant live re-evaluation",
        body: "Every keystroke saves locally and recomputes all 12 listings — no manual sync needed.",
        shape: "circle",
        color: PALETTE.cobalt,
      },
    ],
  },

  "bridge-ai": {
    id: "bridge-ai",
    label: "BridgeAI",
    drawerTitle: "How BridgeAI works",
    bullets: [
      "BridgeAI explains your deterministic rule-engine results and cites listing sources — it never decides eligibility on its own.",
      "Every reply is labeled clearly as Grounded in listing source, General advice, or Outside scope, and works offline if the API is unavailable.",
      "BridgeAI never modifies your data on its own: tracker or checklist actions always ask for your click and confirmation first.",
    ],
    steps: [
      {
        id: "ai-context",
        target: "bridgeai-context-panel",
        title: "Full transparency into what BridgeAI sees",
        body: "BridgeAI only reads your live synthetic workspace state — profile completeness, documents, 12 listings with source excerpts, and the demo clock.",
        shape: "circle",
        color: PALETTE.mint,
      },
      {
        id: "ai-focus",
        target: "bridgeai-focus",
        title: "Focus on one listing or all 12",
        body: "Pick any opportunity to inspect ambiguous wording, check verification status, or draft a clarification email to its organizer.",
        shape: "half",
        color: PALETTE.butter,
      },
      {
        id: "ai-chat",
        target: "bridgeai-chat",
        title: "Start from live state-driven prompts",
        body: "Tap any starter chip or write in English or casual Indonesian. Proposed tracker and checklist actions always require your confirmation.",
        shape: "pill",
        color: PALETTE.cobalt,
      },
    ],
  },
};
