import {
  ApplicationItem,
  ChecklistTask,
  NotificationItem,
  Opportunity,
  StudentDocument,
  StudentProfile,
} from "@/types";
import {
  buildReadinessChecklist,
  computeProfileCompleteness,
  evaluateOpportunity,
} from "@/lib/eligibility";
import { daysUntil, isExpiringSoon } from "@/lib/clock";
import {
  AssistantContext,
  AssistantScreen,
  ContextFocusListingDetail,
  ContextListingSummary,
  ProfileFieldUnlockStat,
} from "@/lib/ai/types";

export interface AssistantStoreSnapshot {
  currentDate: string;
  student: StudentProfile;
  documents: StudentDocument[];
  opportunities: Opportunity[];
  applications: ApplicationItem[];
  notifications: NotificationItem[];
  checklistCompleted: Record<string, boolean>;
  customChecklistTasks?: Record<string, ChecklistTask[]>;
}

const PROFILE_FIELD_LABELS: Record<string, string> = {
  organizationalExperienceMonths: "Organizational experience (months)",
  availabilityMonths: "Internship availability (months)",
  hasPassport: "Passport possession",
  toeflItp: "TOEFL ITP score",
  teamConfirmation: "Team size confirmation (per listing)",
  eventCommitment: "Event attendance confirmation (per listing)",
};

/**
 * Pure, deterministic context builder for BridgeAI.
 * Rebuilt on every request from live Zustand state so answers always reflect
 * changes the student just made (profile fills, uploads, clock fast-forward).
 * Contains only the app's synthetic demo data.
 */
export function buildAssistantContext(
  state: AssistantStoreSnapshot,
  options: { screen: AssistantScreen; focusListingId?: string | null }
): AssistantContext {
  const { currentDate, student, documents, opportunities, applications, notifications, checklistCompleted } =
    state;
  const focusListingId =
    options.focusListingId &&
    opportunities.some((o) => o.id === options.focusListingId)
      ? options.focusListingId
      : null;

  const completeness = computeProfileCompleteness(student, documents);

  // Evaluate all listings with the single source of truth rule engine
  const evaluated = opportunities.map((opp) => ({
    opp,
    evaluation: evaluateOpportunity(opp, student, documents, currentDate),
    daysLeft: daysUntil(opp.deadline, currentDate),
  }));

  // Count how many Unverified requirements each empty profile field unlocks
  const unlockMap = new Map<string, Set<string>>();
  for (const { opp, evaluation } of evaluated) {
    for (const r of evaluation.results) {
      if (r.status === "unverified" && r.fixProfileField) {
        if (!unlockMap.has(r.fixProfileField)) {
          unlockMap.set(r.fixProfileField, new Set());
        }
        unlockMap.get(r.fixProfileField)!.add(opp.id);
      }
    }
  }

  const profileFieldUnlockCounts: ProfileFieldUnlockStat[] = Array.from(
    unlockMap.entries()
  )
    .map(([field, oppSet]) => ({
      field,
      label: PROFILE_FIELD_LABELS[field] ?? field,
      unlocksCount: oppSet.size,
      listingIds: Array.from(oppSet),
    }))
    .sort((a, b) => b.unlocksCount - a.unlocksCount);

  const emptyProfileFields: string[] = [];
  if (student.organizationalExperienceMonths === null) {
    emptyProfileFields.push("organizationalExperienceMonths");
  }
  if (student.availabilityMonths === null) {
    emptyProfileFields.push("availabilityMonths");
  }
  if (!student.hasPassport) {
    emptyProfileFields.push("hasPassport");
  }
  if (student.toeflItp === null) {
    emptyProfileFields.push("toeflItp");
  }

  const listings: ContextListingSummary[] = evaluated.map(
    ({ opp, evaluation, daysLeft }) => ({
      id: opp.id,
      title: opp.title,
      organizer: opp.organizer,
      category: opp.category,
      deadline: opp.deadline,
      daysLeft,
      location: opp.location,
      fundingOrBenefit: opp.fundingOrBenefit,
      matchScore: evaluation.matchScore,
      potentialScore: evaluation.potentialScore,
      metCount: evaluation.metCount,
      unmetCount: evaluation.unmetCount,
      unverifiedCount: evaluation.unverifiedCount,
      totalRequirements: evaluation.totalCount,
      metLabels: evaluation.results
        .filter((r) => r.status === "met")
        .map((r) => r.requirement.label),
      unmetItems: evaluation.results
        .filter((r) => r.status === "unmet")
        .map((r) => ({ label: r.requirement.label, reason: r.reason })),
      unverifiedItems: evaluation.results
        .filter((r) => r.status === "unverified")
        .map((r) => ({
          label: r.requirement.label,
          reason: r.reason,
          ambiguous: r.requirement.ambiguous,
          organizerWording: r.requirement.organizerWording,
          profileFieldTarget: r.fixProfileField,
        })),
      docReadyCount: evaluation.documentReadiness.readyCount,
      docTotalCount: evaluation.documentReadiness.totalCount,
      missingDocs: evaluation.documentReadiness.items
        .filter((i) => !i.isReady)
        .map((i) => ({
          id: i.document.id,
          name: i.document.name,
          status: i.document.status,
        })),
      sourceName: opp.sourceName,
      sourceUrl: opp.sourceUrl,
      updatedAt: opp.updatedAt,
      verification: opp.verification,
      sourceExcerpt: opp.sourceExcerpt ?? opp.summary,
    })
  );

  let focusListing: ContextFocusListingDetail | null = null;
  if (focusListingId) {
    const match = evaluated.find((e) => e.opp.id === focusListingId);
    const summaryRow = listings.find((l) => l.id === focusListingId);
    if (match && summaryRow) {
      const baseTasks = buildReadinessChecklist(
        match.opp,
        match.evaluation,
        checklistCompleted,
        currentDate
      );
      const customTasks = (state.customChecklistTasks?.[focusListingId] ?? []).map(
        (t) => ({ ...t, completed: Boolean(checklistCompleted[t.id]) })
      );
      const allTasks = [...baseTasks, ...customTasks];
      focusListing = {
        ...summaryRow,
        summary: match.opp.summary,
        field: match.opp.field,
        requirements: match.evaluation.results.map((r) => ({
          id: r.requirement.id,
          category: r.requirement.category,
          label: r.requirement.label,
          status: r.status,
          reason: r.reason,
          ambiguous: r.requirement.ambiguous,
          organizerWording: r.requirement.organizerWording,
          profileFieldTarget: r.fixProfileField,
          documentIdTarget: r.fixDocumentId,
          estimatedEffortMinutes: r.requirement.estimatedEffortMinutes,
        })),
        readinessTasks: allTasks.map((t) => ({
          id: t.id,
          title: t.title,
          category: t.category,
          effortMinutes: t.effortMinutes,
          dueDate: t.dueDate,
          completed: t.completed,
        })),
      };
    }
  }

  const docsSummary = documents.map((doc) => {
    const expiry = isExpiringSoon(doc.expiresAt, currentDate);
    const usedByListingIds = opportunities
      .filter((o) => o.requiredDocuments.includes(doc.id))
      .map((o) => o.id);
    return {
      id: doc.id,
      name: doc.name,
      category: doc.category,
      status: expiry.expired ? ("needs_update" as const) : doc.status,
      expiresAt: doc.expiresAt,
      expiringSoon: expiry.expiringSoon,
      expired: expiry.expired,
      daysUntilExpiry: expiry.daysRemaining,
      usedByListingIds,
    };
  });

  const appsSummary = applications
    .map((app) => {
      const found = listings.find((l) => l.id === app.opportunityId);
      if (!found) return null;
      return {
        opportunityId: app.opportunityId,
        title: found.title,
        stage: app.stage,
        deadline: found.deadline,
        daysLeft: found.daysLeft,
        matchScore: found.matchScore,
        docReadyCount: found.docReadyCount,
        docTotalCount: found.docTotalCount,
      };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x))
    .sort((a, b) => a.daysLeft - b.daysLeft);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return {
    demoDate: currentDate,
    screen: options.screen,
    focusListingId,
    student: {
      name: student.name,
      university: student.university,
      major: student.major,
      semester: student.semester,
      gpa: student.gpa,
      citizenship: student.citizenship,
      isActiveStudent: student.isActiveStudent,
      interests: student.interests,
      skills: student.skills,
      experiences: student.experiences.map((e) => ({
        title: e.title,
        organization: e.organization,
        type: e.type,
      })),
      toeflItp: student.toeflItp,
      toeflValidUntil: student.toeflValidUntil,
      organizationalExperienceMonths: student.organizationalExperienceMonths,
      availabilityMonths: student.availabilityMonths,
      hasPassport: student.hasPassport,
      completenessPct: completeness.percentage,
      emptyProfileFields,
      profileFieldUnlockCounts,
    },
    documents: docsSummary,
    applications: appsSummary,
    notifications: {
      unreadCount,
      items: notifications.slice(0, 8).map((n) => ({
        id: n.id,
        category: n.category,
        tier: n.tier,
        title: n.title,
        message: n.message,
        read: n.read,
        opportunityId: n.opportunityId,
      })),
    },
    focusListing,
    listings,
  };
}
