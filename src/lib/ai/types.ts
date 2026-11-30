import {
  ApplicationStage,
  DocumentId,
  DocumentStatus,
  OpportunityCategory,
  VerificationStatus,
} from "@/types";

export type AssistantScreen =
  | "dashboard"
  | "discover"
  | "opportunity-detail"
  | "readiness-analyzer"
  | "documents"
  | "tracker"
  | "roadmap"
  | "notifications"
  | "profile"
  | "progress"
  | "admin"
  | "ai-assistant";

export type AssistantTier = "grounded" | "general" | "out_of_scope";

export type AssistantActionType =
  | "open_listing"
  | "open_readiness"
  | "open_documents"
  | "open_tracker"
  | "open_roadmap"
  | "open_profile_field"
  | "add_to_tracker"
  | "add_checklist_tasks";

export interface AssistantCitation {
  listingId: string;
}

export interface AssistantEmailDraft {
  subject: string;
  body: string;
}

export interface AssistantAction {
  type: AssistantActionType;
  listingId?: string;
  profileField?: string;
  label: string;
}

export interface AssistantStructuredPayload {
  tier: AssistantTier;
  answer: string;
  citations: AssistantCitation[];
  emailDraft?: AssistantEmailDraft;
  suggestedActions: AssistantAction[];
  followUps: string[];
}

export interface AssistantApiResponse extends AssistantStructuredPayload {
  mode: "gemini" | "offline";
  modelUsed?: string;
  fallbackReason?: "missing_key" | "mock_flag" | "quota" | "unavailable";
  retryAfterSeconds?: number;
}

export interface AssistantChatTurn {
  role: "user" | "assistant";
  content: string;
}

export interface ProfileFieldUnlockStat {
  field: string;
  label: string;
  unlocksCount: number;
  listingIds: string[];
}

export interface ContextRequirementItem {
  id: string;
  category: string;
  label: string;
  status: "met" | "unmet" | "unverified";
  reason: string;
  ambiguous?: boolean;
  organizerWording?: string;
  profileFieldTarget?: string;
  documentIdTarget?: DocumentId;
  estimatedEffortMinutes: number;
}

export interface ContextReadinessTask {
  id: string;
  title: string;
  category: string;
  effortMinutes: number;
  dueDate: string;
  completed: boolean;
}

export interface ContextListingSummary {
  id: string;
  title: string;
  organizer: string;
  category: OpportunityCategory;
  deadline: string;
  daysLeft: number;
  location: string;
  fundingOrBenefit: string;
  matchScore: number;
  potentialScore: number;
  metCount: number;
  unmetCount: number;
  unverifiedCount: number;
  totalRequirements: number;
  metLabels: string[];
  unmetItems: { label: string; reason: string }[];
  unverifiedItems: {
    label: string;
    reason: string;
    ambiguous?: boolean;
    organizerWording?: string;
    profileFieldTarget?: string;
  }[];
  docReadyCount: number;
  docTotalCount: number;
  missingDocs: { id: DocumentId; name: string; status: DocumentStatus }[];
  sourceName: string;
  sourceUrl: string;
  updatedAt: string;
  verification: VerificationStatus;
  sourceExcerpt: string;
}

export interface ContextFocusListingDetail extends ContextListingSummary {
  summary: string;
  field: string;
  requirements: ContextRequirementItem[];
  readinessTasks: ContextReadinessTask[];
}

export interface AssistantContext {
  demoDate: string;
  screen: AssistantScreen;
  focusListingId: string | null;
  student: {
    name: string;
    university: string;
    major: string;
    semester: number;
    gpa: number;
    citizenship: string;
    isActiveStudent: boolean;
    interests: string[];
    skills: string[];
    experiences: { title: string; organization: string; type: string }[];
    toeflItp: number | null;
    toeflValidUntil: string | null;
    organizationalExperienceMonths: number | null;
    availabilityMonths: number | null;
    hasPassport: boolean;
    completenessPct: number;
    emptyProfileFields: string[];
    profileFieldUnlockCounts: ProfileFieldUnlockStat[];
  };
  documents: {
    id: DocumentId;
    name: string;
    category: string;
    status: DocumentStatus;
    expiresAt: string | null;
    expiringSoon: boolean;
    expired: boolean;
    daysUntilExpiry: number | null;
    usedByListingIds: string[];
  }[];
  applications: {
    opportunityId: string;
    title: string;
    stage: ApplicationStage;
    deadline: string;
    daysLeft: number;
    matchScore: number;
    docReadyCount: number;
    docTotalCount: number;
  }[];
  notifications: {
    unreadCount: number;
    items: {
      id: string;
      category: string;
      tier?: string;
      title: string;
      message: string;
      read: boolean;
      opportunityId?: string;
    }[];
  };
  focusListing: ContextFocusListingDetail | null;
  listings: ContextListingSummary[];
}

export interface BridgeChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  tier?: AssistantTier;
  citations?: AssistantCitation[];
  emailDraft?: AssistantEmailDraft;
  suggestedActions?: AssistantAction[];
  followUps?: string[];
  mode?: "gemini" | "offline";
  fallbackReason?: AssistantApiResponse["fallbackReason"];
  isError?: boolean;
  retryPrompt?: string;
}
