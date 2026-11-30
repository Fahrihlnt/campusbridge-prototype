import { formatDemoDate } from "@/lib/clock";
import { AssistantContext } from "@/lib/ai/types";

/**
 * Builds screen-specific, state-driven starter prompt chips for BridgeAI.
 * Every prompt reflects the student's live state (never static filler).
 */
export function buildScreenStarters(context: AssistantContext): string[] {
  const { screen, focusListing, listings, applications, student, documents, notifications } =
    context;

  const techNova = listings.find((l) => l.id === "technova-summer-internship");
  const brightFuture = listings.find(
    (l) => l.id === "bright-future-scholarship-2027"
  );
  const nearestOpenApp = applications.find(
    (a) => a.stage !== "submitted" && a.stage !== "result" && a.daysLeft >= 0
  );
  const nearestAnyApp = applications[0];
  const toeflDoc = documents.find((d) => d.id === "toefl_cert");

  switch (screen) {
    case "dashboard":
      return [
        "Give me today's briefing",
        nearestOpenApp
          ? `What is blocking my ${nearestOpenApp.title} application?`
          : "Which opportunity should I prioritize next?",
        student.profileFieldUnlockCounts.length > 0
          ? "Which profile fields should I fill first?"
          : "Plan my week around upcoming deadlines",
      ];

    case "discover": {
      const topTwo = [...listings]
        .filter((l) => l.daysLeft >= 0)
        .sort((a, b) => b.matchScore - a.matchScore)
        .slice(0, 2);
      return [
        "Which internships can I apply to this week with my documents ready?",
        topTwo.length === 2
          ? `Compare ${topTwo[0].title} and ${topTwo[1].title} — which should I prioritize?`
          : "Which 3 listings should I prioritize right now?",
        "Which listings are unverified and need extra checking?",
      ];
    }

    case "opportunity-detail":
      if (focusListing) {
        const hasAmbiguous = focusListing.requirements.some((r) => r.ambiguous);
        return [
          `Why is my match ${focusListing.matchScore}% for ${focusListing.title}?`,
          hasAmbiguous
            ? `Explain the ambiguous requirement and draft an email to ${focusListing.organizer}`
            : `What is blocking my ${focusListing.title} application right now?`,
          `Is ${focusListing.title} verified and when was its source updated?`,
        ];
      }
      return [
        "Explain my eligibility breakdown",
        "Check if any requirements are ambiguous",
        "Draft an organizer clarification email",
      ];

    case "readiness-analyzer":
      if (focusListing) {
        return [
          `Build a dated preparation plan for ${focusListing.title}`,
          `Which gap on ${focusListing.title} takes the least time to fix first?`,
          `Add the remaining preparation tasks for ${focusListing.title} to my checklist`,
        ];
      }
      return [
        "Build a dated preparation plan from my gaps",
        "Which tasks should I finish first this week?",
      ];

    case "documents":
      return [
        "Which documents should I prepare first to unlock the most applications?",
        toeflDoc?.expiresAt
          ? `How does my TOEFL expiry (${formatDemoDate(toeflDoc.expiresAt)}) affect my applications?`
          : "Check if any of my documents are expiring soon",
        "Give me a motivation letter outline grounded in my profile",
      ];

    case "tracker": {
      const preparing = applications.filter((a) => a.stage === "preparing");
      return [
        preparing.length > 0
          ? `What should I do next on ${preparing[0].title}?`
          : "Which saved application should I move to Preparing first?",
        brightFuture
          ? `Why is Bright Future at ${brightFuture.matchScore}% match and ${brightFuture.docReadyCount}/${brightFuture.docTotalCount} docs?`
          : "Explain the progress percentages across my cards",
        "In what order should I work across my tracked applications?",
      ];
    }

    case "roadmap":
      return [
        nearestAnyApp
          ? `Plan my week before ${formatDemoDate(nearestAnyApp.deadline, "d MMM")}`
          : "Plan my week based on my deadlines",
        "Which deadlines collide in the same week?",
        "How should I balance my remaining document workload?",
      ];

    case "notifications":
      return [
        `Summarize my ${notifications.unreadCount} unread notifications`,
        "Why was my latest deadline reminder sent and what should I do?",
        "Which reminder needs my action today?",
      ];

    case "profile":
      return [
        "Which empty profile fields would unlock the most Unverified checks?",
        student.availabilityMonths === null
          ? "What changes if I fill in 3 months of internship availability?"
          : "Review my profile completeness against my top matches",
        student.toeflItp !== null
          ? `Does my TOEFL ITP ${student.toeflItp} block any opportunities?`
          : "Which academic fields affect the most listings?",
      ];

    case "progress":
    case "admin":
      return [
        "What is implemented in CAMPUSBRIDGE today vs planned next?",
        "How does BridgeAI work and what are its limitations?",
        "Give me today's briefing",
      ];

    case "ai-assistant":
    default:
      return [
        techNova
          ? `Why is my match ${techNova.matchScore}% for TechNova?`
          : "Give me today's briefing",
        brightFuture
          ? `What is blocking my Bright Future application?`
          : "Which documents should I prepare first?",
        "Which profile fields should I fill first?",
        nearestAnyApp
          ? `Plan my week before ${formatDemoDate(nearestAnyApp.deadline, "d MMM")}`
          : "Plan my week",
      ];
  }
}

export function getScreenMeta(screen: AssistantContext["screen"]): {
  title: string;
  subtitle: string;
} {
  switch (screen) {
    case "dashboard":
      return {
        title: "Today briefing",
        subtitle: "Nearest deadline, active blockers, and top 3 next steps.",
      };
    case "discover":
      return {
        title: "Discover guide",
        subtitle: "Natural-language search, comparison, and prioritization.",
      };
    case "opportunity-detail":
      return {
        title: "Listing explainer",
        subtitle: "Rule reasons, ambiguity checks, source status, and organizer email drafts.",
      };
    case "readiness-analyzer":
      return {
        title: "Preparation planner",
        subtitle: "Dated gap plan with effort estimates and confirmable checklist tasks.",
      };
    case "documents":
      return {
        title: "Document coach",
        subtitle: "Outlines, pasted-draft feedback, expiry impact, and reuse priority.",
      };
    case "tracker":
      return {
        title: "Tracker advisor",
        subtitle: "Next action per card, progress reasons, and work order.",
      };
    case "roadmap":
      return {
        title: "Weekly planner",
        subtitle: "Collision checks, weekly schedule, and workload balance.",
      };
    case "notifications":
      return {
        title: "Reminder explainer",
        subtitle: "Why reminders fired, unread summary, and urgent next moves.",
      };
    case "profile":
      return {
        title: "Profile impact check",
        subtitle: "Which blank fields unlock the most Unverified requirements.",
      };
    case "progress":
    case "admin":
      return {
        title: "Prototype transparency",
        subtitle: "What runs live today vs mocked and planned next.",
      };
    case "ai-assistant":
    default:
      return {
        title: "BridgeAI",
        subtitle: "Source-grounded explanations and preparation guidance.",
      };
  }
}
