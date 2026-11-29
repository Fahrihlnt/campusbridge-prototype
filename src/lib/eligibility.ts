import {
  ChecklistTask,
  DocumentId,
  EligibilityEvaluation,
  EligibilityStatus,
  EvaluatedRequirement,
  Opportunity,
  OpportunityRequirement,
  RequirementCategory,
  StudentDocument,
  StudentProfile,
} from "@/types";
import { daysUntil, isExpiringSoon, subDemoDays } from "./clock";

/**
 * Pure, unit-testable rule-based eligibility engine.
 * Recomputes live whenever student profile or document statuses change.
 */
export function evaluateRequirement(
  req: OpportunityRequirement,
  opportunityId: string,
  student: StudentProfile,
  documents: StudentDocument[],
  currentDate: string
): EvaluatedRequirement {
  const docMap = new Map<DocumentId, StudentDocument>(
    documents.map((d) => [d.id, d])
  );
  const rule = req.rule;

  switch (rule.type) {
    case "min_gpa": {
      if (student.gpa === null || Number.isNaN(student.gpa)) {
        return {
          requirement: req,
          status: "unverified",
          reason: "Your GPA is missing from your profile.",
          unverifiedExplanation:
            "Add your cumulative GPA so the rule engine can check this academic threshold.",
          fixProfileField: "gpa",
        };
      }
      const met = student.gpa >= rule.threshold;
      return {
        requirement: req,
        status: met ? "met" : "unmet",
        reason: met
          ? `Your GPA (${student.gpa.toFixed(2)}) meets the ≥ ${rule.threshold.toFixed(2)} requirement.`
          : `Your GPA (${student.gpa.toFixed(2)}) is below the required ${rule.threshold.toFixed(2)}.`,
        fixProfileField: met ? undefined : "gpa",
      };
    }

    case "min_semester": {
      const met = student.semester >= rule.threshold;
      return {
        requirement: req,
        status: met ? "met" : "unmet",
        reason: met
          ? `Semester ${student.semester} satisfies the minimum semester ${rule.threshold} threshold.`
          : `Requires at least semester ${rule.threshold} (you are currently in semester ${student.semester}).`,
        fixProfileField: met ? undefined : "semester",
      };
    }

    case "citizenship": {
      if (!student.citizenship.trim()) {
        return {
          requirement: req,
          status: "unverified",
          reason: "Citizenship field is empty in your profile.",
          unverifiedExplanation:
            "Provide your citizenship to verify nationality eligibility.",
          fixProfileField: "citizenship",
        };
      }
      const met = rule.allowed.some(
        (c) => c.toLowerCase() === student.citizenship.trim().toLowerCase()
      );
      return {
        requirement: req,
        status: met ? "met" : "unmet",
        reason: met
          ? `${student.citizenship} citizenship matches organizer criteria.`
          : `Restricted to ${rule.allowed.join(", ")} citizens.`,
      };
    }

    case "active_student": {
      return {
        requirement: req,
        status: student.isActiveStudent ? "met" : "unmet",
        reason: student.isActiveStudent
          ? `Verified active undergraduate student at ${student.university}.`
          : "Requires active university enrollment status.",
      };
    }

    case "major_in": {
      if (!student.major.trim()) {
        return {
          requirement: req,
          status: "unverified",
          reason: "Academic major is empty in your profile.",
          unverifiedExplanation:
            "Specify your major to check study-field alignment.",
          fixProfileField: "major",
        };
      }
      const studentMajor = student.major.toLowerCase();
      const met = rule.allowed.some((m) =>
        studentMajor.includes(m.toLowerCase()) ||
        m.toLowerCase().includes(studentMajor)
      );
      return {
        requirement: req,
        status: met ? "met" : "unmet",
        reason: met
          ? `${student.major} is within eligible majors (${rule.allowed.join(", ")}).`
          : `Targets majors in ${rule.allowed.join(", ")}; your major is ${student.major}.`,
        fixProfileField: met ? undefined : "major",
      };
    }

    case "skills_any": {
      const normalizedStudentSkills = student.skills.map((s) =>
        s.toLowerCase().trim()
      );
      const matched = rule.allowed.filter((requiredSkill) =>
        normalizedStudentSkills.some(
          (s) =>
            s.includes(requiredSkill.toLowerCase()) ||
            requiredSkill.toLowerCase().includes(s)
        )
      );
      const met = matched.length > 0;
      return {
        requirement: req,
        status: met ? "met" : "unmet",
        reason: met
          ? `Matched profile skill${matched.length > 1 ? "s" : ""}: ${matched.join(", ")}.`
          : `None of the required skills (${rule.allowed.join(" or ")}) are listed in your profile yet.`,
        fixProfileField: met ? undefined : "skills",
      };
    }

    case "min_toefl": {
      if (student.toeflItp === null) {
        return {
          requirement: req,
          status: "unverified",
          reason: "TOEFL ITP score is not provided in your profile.",
          unverifiedExplanation:
            "Enter your English proficiency score (TOEFL ITP) to evaluate this requirement.",
          fixProfileField: "toeflItp",
        };
      }
      const met = student.toeflItp >= rule.threshold;
      const expiryInfo = isExpiringSoon(student.toeflValidUntil, currentDate);
      const expiryNote = expiryInfo.expired
        ? " Note: certificate has expired."
        : expiryInfo.expiringSoon && student.toeflValidUntil
          ? ` Valid until ${student.toeflValidUntil} (expiring soon).`
          : "";
      return {
        requirement: req,
        status: met && !expiryInfo.expired ? "met" : "unmet",
        reason: met
          ? `Your TOEFL ITP score (${student.toeflItp}) meets the ≥ ${rule.threshold} requirement.${expiryNote}`
          : `Requires TOEFL ITP ≥ ${rule.threshold}; your current score is ${student.toeflItp} (${rule.threshold - student.toeflItp} points short).`,
        fixProfileField: met ? undefined : "toeflItp",
      };
    }

    case "document_ready": {
      const doc = docMap.get(rule.documentId);
      if (!doc) {
        return {
          requirement: req,
          status: "unmet",
          reason: `Required document (${req.label}) is missing from your library.`,
          fixDocumentId: rule.documentId,
        };
      }
      const expiryInfo = isExpiringSoon(doc.expiresAt, currentDate);
      const effectiveStatus = expiryInfo.expired ? "needs_update" : doc.status;

      if (effectiveStatus === "ready") {
        return {
          requirement: req,
          status: "met",
          reason: `${doc.name} is marked Ready${doc.fileName ? ` (${doc.fileName})` : ""}.`,
          fixDocumentId: doc.id,
        };
      }
      if (effectiveStatus === "draft") {
        return {
          requirement: req,
          status: "unmet",
          reason: `${doc.name} is still in Draft — finalize and mark it Ready before applying.`,
          fixDocumentId: doc.id,
        };
      }
      if (effectiveStatus === "needs_update") {
        return {
          requirement: req,
          status: "unmet",
          reason: `${doc.name} needs an update (expired or outdated).`,
          fixDocumentId: doc.id,
        };
      }
      return {
        requirement: req,
        status: "unmet",
        reason: `${doc.name} is Missing from your Document Library.`,
        fixDocumentId: doc.id,
      };
    }

    case "min_org_months": {
      if (student.organizationalExperienceMonths === null) {
        return {
          requirement: req,
          status: "unverified",
          reason:
            "Organizational experience is blank in your profile, so we cannot verify this yet.",
          unverifiedExplanation:
            "Your profile has no organizational duration recorded. Add your committee, club, or student association tenure (in months) to verify immediately.",
          fixProfileField: "organizationalExperienceMonths",
        };
      }
      const met = student.organizationalExperienceMonths >= rule.threshold;
      return {
        requirement: req,
        status: met ? "met" : "unmet",
        reason: met
          ? `Recorded ${student.organizationalExperienceMonths} months of organizational experience (≥ ${rule.threshold} months required).`
          : `You logged ${student.organizationalExperienceMonths} months, below the ${rule.threshold}-month minimum.`,
        fixProfileField: "organizationalExperienceMonths",
      };
    }

    case "min_availability_months": {
      if (student.availabilityMonths === null) {
        return {
          requirement: req,
          status: "unverified",
          reason:
            "Internship availability duration is not set in your profile.",
          unverifiedExplanation:
            "The organizer requires full-time availability, but your profile availability field is empty. Confirm how many months you are available to verify.",
          fixProfileField: "availabilityMonths",
        };
      }
      const met = student.availabilityMonths >= rule.threshold;
      return {
        requirement: req,
        status: met ? "met" : "unmet",
        reason: met
          ? `Confirmed ${student.availabilityMonths} months availability (meets ${rule.threshold}-month requirement).`
          : `Your ${student.availabilityMonths}-month availability is shorter than the required ${rule.threshold} months.`,
        fixProfileField: "availabilityMonths",
      };
    }

    case "has_passport": {
      const passportDoc = docMap.get("passport");
      const docReady = passportDoc?.status === "ready";
      const met = student.hasPassport || docReady;
      return {
        requirement: req,
        status: met ? "met" : "unmet",
        reason: met
          ? "Valid passport is confirmed and ready."
          : "Valid passport is not provided in your profile or Document Library.",
        fixProfileField: "hasPassport",
        fixDocumentId: "passport",
      };
    }

    case "team_size": {
      const confirmed = student.confirmedTeamSizes[opportunityId];
      if (!confirmed) {
        const wordingNote = req.ambiguous
          ? ` Organizer wording is unclear ("${req.organizerWording ?? "team size flexible"}").`
          : "";
        return {
          requirement: req,
          status: "unverified",
          reason: `Team composition has not been confirmed yet.${wordingNote}`,
          unverifiedExplanation: req.ambiguous
            ? `The organizer used ambiguous wording ("${req.organizerWording}"). Confirm your planned team size (${rule.minSize}${rule.maxSize ? `–${rule.maxSize}` : ""} members) to verify eligibility.`
            : `Confirm that you have formed a team of ${rule.minSize} members to mark this requirement verified.`,
          fixProfileField: "teamConfirmation",
        };
      }
      const max = rule.maxSize ?? rule.minSize;
      const met = confirmed >= rule.minSize && confirmed <= max;
      return {
        requirement: req,
        status: met ? "met" : "unmet",
        reason: met
          ? `Confirmed team of ${confirmed} members matches organizer requirement.`
          : `Confirmed team of ${confirmed} is outside the required ${rule.minSize}${rule.maxSize ? `–${rule.maxSize}` : ""} range.`,
        fixProfileField: "teamConfirmation",
      };
    }

    case "event_commitment": {
      const confirmed = student.confirmedCommitments[opportunityId];
      if (!confirmed) {
        return {
          requirement: req,
          status: "unverified",
          reason: `Full ${rule.days}-day attendance commitment has not been confirmed.`,
          unverifiedExplanation: req.ambiguous
            ? `Organizer wording ("${req.organizerWording ?? "full active attendance required"}") does not clarify excused class absences. Confirm your ${rule.days}-day schedule availability to verify.`
            : `Confirm your availability to attend all ${rule.days} days of the program.`,
          fixProfileField: "eventCommitment",
        };
      }
      return {
        requirement: req,
        status: "met",
        reason: `You confirmed full ${rule.days}-day attendance commitment.`,
        fixProfileField: "eventCommitment",
      };
    }

    case "min_experience_count": {
      const count = student.experiences.filter(
        (e) => e.type === rule.expType
      ).length;
      const met = count >= rule.threshold;
      return {
        requirement: req,
        status: met ? "met" : "unmet",
        reason: met
          ? `You have ${count} recorded ${rule.expType} experience(s) (meets ≥ ${rule.threshold}).`
          : `Requires at least ${rule.threshold} ${rule.expType} experience(s); you have ${count}.`,
      };
    }
  }
}

export function evaluateOpportunity(
  opportunity: Opportunity,
  student: StudentProfile,
  documents: StudentDocument[],
  currentDate: string
): EligibilityEvaluation {
  const results = opportunity.requirements.map((req) =>
    evaluateRequirement(req, opportunity.id, student, documents, currentDate)
  );

  let metCount = 0;
  let unmetCount = 0;
  let unverifiedCount = 0;

  const byCategory: Record<RequirementCategory, EvaluatedRequirement[]> = {
    Academic: [],
    Documents: [],
    Experience: [],
    Administrative: [],
  };

  for (const res of results) {
    if (res.status === "met") metCount++;
    else if (res.status === "unmet") unmetCount++;
    else unverifiedCount++;
    byCategory[res.requirement.category].push(res);
  }

  const totalCount = results.length || 1;
  const matchScore = Math.round((metCount / totalCount) * 100);
  const potentialScore = Math.round(
    ((metCount + unverifiedCount * 0.5) / totalCount) * 100
  );

  const docMap = new Map<DocumentId, StudentDocument>(
    documents.map((d) => [d.id, d])
  );
  const docItems = opportunity.requiredDocuments
    .map((docId) => docMap.get(docId))
    .filter((d): d is StudentDocument => Boolean(d))
    .map((doc) => {
      const expiry = isExpiringSoon(doc.expiresAt, currentDate);
      const isReady = doc.status === "ready" && !expiry.expired;
      return { document: doc, isReady };
    });

  const readyCount = docItems.filter((i) => i.isReady).length;
  const docTotal = docItems.length;
  const docPercentage =
    docTotal === 0 ? 100 : Math.round((readyCount / docTotal) * 100);

  return {
    opportunityId: opportunity.id,
    results,
    metCount,
    unmetCount,
    unverifiedCount,
    totalCount: results.length,
    matchScore,
    potentialScore,
    byCategory,
    documentReadiness: {
      readyCount,
      totalCount: docTotal,
      percentage: docPercentage,
      items: docItems,
    },
  };
}

/**
 * Generates actionable Readiness Analyzer checklist items from unmet/unverified gaps,
 * deriving realistic due dates backward from the opportunity's deadline.
 */
export function buildReadinessChecklist(
  opportunity: Opportunity,
  evaluation: EligibilityEvaluation,
  completedIds: Record<string, boolean>,
  currentDate: string
): ChecklistTask[] {
  const gaps = evaluation.results.filter((r) => r.status !== "met");
  const totalDays = Math.max(1, daysUntil(opportunity.deadline, currentDate));

  const tasks: ChecklistTask[] = gaps.map((gap, index) => {
    const id = `chk-${opportunity.id}-${gap.requirement.id}`;
    // Stagger due dates before the deadline (buffer 2 to 6 days prior, clamped to >= currentDate)
    const daysBeforeDeadline = Math.min(
      Math.max(1, totalDays - 1),
      2 + index * 2
    );
    const rawDue = subDemoDays(opportunity.deadline, daysBeforeDeadline);
    const dueDate =
      daysUntil(rawDue, currentDate) < 0 ? currentDate : rawDue;

    const actionPrefix =
      gap.status === "unverified"
        ? "Verify profile detail: "
        : gap.fixDocumentId
          ? "Prepare & mark Ready: "
          : "Resolve gap: ";

    return {
      id,
      opportunityId: opportunity.id,
      title: `${actionPrefix}${gap.requirement.label}`,
      category: gap.requirement.category,
      effortMinutes: gap.requirement.estimatedEffortMinutes,
      dueDate,
      completed: Boolean(completedIds[id]),
      linkedRequirementId: gap.requirement.id,
      linkedDocumentId: gap.fixDocumentId,
      linkedProfileField: gap.fixProfileField,
    };
  });

  // If all eligibility gaps are resolved, include a pre-submission quality check task
  if (gaps.length === 0) {
    const polishId = `chk-${opportunity.id}-doc-polish`;
    const polishDate =
      totalDays > 2 ? subDemoDays(opportunity.deadline, 2) : opportunity.deadline;
    tasks.push({
      id: polishId,
      opportunityId: opportunity.id,
      title: `Double-check required PDFs & portfolio links for ${opportunity.title}`,
      category: "Documents",
      effortMinutes: 15,
      dueDate:
        daysUntil(polishDate, currentDate) < 0 ? currentDate : polishDate,
      completed: Boolean(completedIds[polishId]),
    });
  }

  // Always add a final submission review task 1 day before deadline
  const finalId = `chk-${opportunity.id}-final-review`;
  const reviewDate =
    totalDays > 1 ? subDemoDays(opportunity.deadline, 1) : opportunity.deadline;

  tasks.push({
    id: finalId,
    opportunityId: opportunity.id,
    title: `Final portal review & submit ${opportunity.title}`,
    category: "Administrative",
    effortMinutes: 20,
    dueDate:
      daysUntil(reviewDate, currentDate) < 0 ? currentDate : reviewDate,
    completed: Boolean(completedIds[finalId]),
  });

  return tasks;
}

/**
 * Computes overall student profile completeness (0–100%).
 */
export function computeProfileCompleteness(
  student: StudentProfile,
  documents: StudentDocument[]
): { percentage: number; missingFields: string[] } {
  const checks: { label: string; filled: boolean }[] = [
    { label: "Full name & university", filled: Boolean(student.name && student.university) },
    { label: "Major, semester & GPA", filled: Boolean(student.major && student.semester > 0 && student.gpa > 0) },
    { label: "Citizenship", filled: Boolean(student.citizenship) },
    { label: "Skills & interests", filled: student.skills.length >= 3 && student.interests.length >= 2 },
    { label: "Internship or competition experience", filled: student.experiences.length > 0 },
    { label: "TOEFL / Language test", filled: student.toeflItp !== null },
    { label: "Organizational experience", filled: student.organizationalExperienceMonths !== null },
    { label: "Internship availability", filled: student.availabilityMonths !== null },
    { label: "Passport details", filled: student.hasPassport || documents.some((d) => d.id === "passport" && d.status === "ready") },
    { label: "Core documents ready (CV, Transcript, ID)", filled: ["cv", "transcript", "student_id"].every((id) => documents.find((d) => d.id === id)?.status === "ready") },
  ];

  const filledCount = checks.filter((c) => c.filled).length;
  return {
    percentage: Math.round((filledCount / checks.length) * 100),
    missingFields: checks.filter((c) => !c.filled).map((c) => c.label),
  };
}

export function getStatusLabel(status: EligibilityStatus): string {
  if (status === "met") return "Met";
  if (status === "unmet") return "Unmet";
  return "Unverified";
}
