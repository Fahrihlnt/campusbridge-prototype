import {
  AssistantAction,
  AssistantActionType,
  AssistantCitation,
  AssistantContext,
  AssistantEmailDraft,
  AssistantStructuredPayload,
  AssistantTier,
} from "@/lib/ai/types";

const VALID_TIERS = new Set<AssistantTier>([
  "grounded",
  "general",
  "out_of_scope",
]);

const VALID_ACTIONS = new Set<AssistantActionType>([
  "open_listing",
  "open_readiness",
  "open_documents",
  "open_tracker",
  "open_roadmap",
  "open_profile_field",
  "add_to_tracker",
  "add_checklist_tasks",
]);

const ACTIONS_REQUIRING_LISTING = new Set<AssistantActionType>([
  "open_listing",
  "open_readiness",
  "add_to_tracker",
  "add_checklist_tasks",
]);

const VALID_PROFILE_FIELDS = new Set([
  "organizationalExperienceMonths",
  "availabilityMonths",
  "hasPassport",
  "toeflItp",
]);

function stripCodeFences(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("```")) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();
  }
  return trimmed;
}

/**
 * Defensively parses and validates Gemini JSON output against real context data.
 * Drops unknown listingIds and invalid actions. If JSON parsing fails, falls back
 * safely to rendering the raw text with no actions so the UI never crashes.
 */
export function parseAndValidateModelOutput(
  rawText: string,
  context: AssistantContext
): AssistantStructuredPayload {
  const validListingIds = new Set(context.listings.map((l) => l.id));

  let parsed: Record<string, unknown> | null = null;
  try {
    const cleaned = stripCodeFences(rawText);
    const candidate = JSON.parse(cleaned);
    if (candidate && typeof candidate === "object" && !Array.isArray(candidate)) {
      parsed = candidate as Record<string, unknown>;
    }
  } catch {
    parsed = null;
  }

  if (!parsed || typeof parsed.answer !== "string" || !parsed.answer.trim()) {
    const fallbackText = rawText.trim() || "I could not generate a complete response. Please try again.";
    return {
      tier: "general",
      answer: fallbackText,
      citations: [],
      suggestedActions: [],
      followUps: [],
    };
  }

  const tier: AssistantTier = VALID_TIERS.has(parsed.tier as AssistantTier)
    ? (parsed.tier as AssistantTier)
    : "general";

  // Validate and deduplicate citations against real listing IDs
  const seenCitations = new Set<string>();
  const citations: AssistantCitation[] = [];
  if (Array.isArray(parsed.citations)) {
    for (const item of parsed.citations) {
      const id =
        item && typeof item === "object" && "listingId" in item
          ? String((item as { listingId?: unknown }).listingId ?? "")
          : "";
      if (id && validListingIds.has(id) && !seenCitations.has(id)) {
        seenCitations.add(id);
        citations.push({ listingId: id });
      }
    }
  }

  // Validate optional emailDraft
  let emailDraft: AssistantEmailDraft | undefined;
  if (
    parsed.emailDraft &&
    typeof parsed.emailDraft === "object" &&
    !Array.isArray(parsed.emailDraft)
  ) {
    const draft = parsed.emailDraft as { subject?: unknown; body?: unknown };
    if (
      typeof draft.subject === "string" &&
      draft.subject.trim() &&
      typeof draft.body === "string" &&
      draft.body.trim()
    ) {
      emailDraft = {
        subject: draft.subject.trim().slice(0, 200),
        body: draft.body.trim().slice(0, 2200),
      };
    }
  }

  // Validate suggestedActions strictly against allowed types & real listing IDs
  const suggestedActions: AssistantAction[] = [];
  if (Array.isArray(parsed.suggestedActions)) {
    for (const rawAct of parsed.suggestedActions) {
      if (!rawAct || typeof rawAct !== "object") continue;
      const act = rawAct as {
        type?: unknown;
        listingId?: unknown;
        profileField?: unknown;
        label?: unknown;
      };
      const type = act.type as AssistantActionType;
      const label = typeof act.label === "string" ? act.label.trim() : "";
      if (!VALID_ACTIONS.has(type) || !label) continue;

      const listingId =
        typeof act.listingId === "string" && act.listingId.trim()
          ? act.listingId.trim()
          : undefined;
      if (ACTIONS_REQUIRING_LISTING.has(type)) {
        if (!listingId || !validListingIds.has(listingId)) continue;
      } else if (listingId && !validListingIds.has(listingId)) {
        continue;
      }

      let profileField: string | undefined;
      if (type === "open_profile_field") {
        const pf =
          typeof act.profileField === "string" ? act.profileField.trim() : "";
        profileField = VALID_PROFILE_FIELDS.has(pf)
          ? pf
          : context.student.emptyProfileFields[0] ?? "availabilityMonths";
      }

      suggestedActions.push({
        type,
        ...(listingId ? { listingId } : {}),
        ...(profileField ? { profileField } : {}),
        label: label.slice(0, 72),
      });
      if (suggestedActions.length >= 3) break;
    }
  }

  // Cap followUps to 3 short strings
  const followUps: string[] = [];
  if (Array.isArray(parsed.followUps)) {
    for (const q of parsed.followUps) {
      if (typeof q === "string" && q.trim()) {
        followUps.push(q.trim().slice(0, 120));
        if (followUps.length >= 3) break;
      }
    }
  }

  return {
    tier,
    answer: parsed.answer.trim(),
    citations,
    ...(emailDraft ? { emailDraft } : {}),
    suggestedActions,
    followUps,
  };
}
