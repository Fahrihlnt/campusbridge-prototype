export type RequirementCategory =
  | "Academic"
  | "Documents"
  | "Experience"
  | "Administrative";

export type EligibilityStatus = "met" | "unmet" | "unverified";

export type DocumentCategory =
  | "Identity"
  | "Academic"
  | "Experience"
  | "Writing"
  | "Certification";

export type DocumentStatus = "ready" | "draft" | "missing" | "needs_update";

export type DocumentId =
  | "cv"
  | "transcript"
  | "student_id"
  | "toefl_cert"
  | "portfolio"
  | "motivation_letter"
  | "recommendation_letter"
  | "essay"
  | "passport";

export type OpportunityCategory =
  | "Scholarship"
  | "Internship"
  | "Competition"
  | "Exchange"
  | "Leadership"
  | "Hackathon"
  | "Incubator";

export type VerificationStatus = "verified" | "unverified";

export type ApplicationStage = "saved" | "preparing" | "submitted" | "result";

export type ProfileFieldKey =
  | "gpa"
  | "semester"
  | "major"
  | "citizenship"
  | "skills"
  | "organizationalExperienceMonths"
  | "availabilityMonths"
  | "toeflItp"
  | "hasPassport"
  | "teamConfirmation"
  | "eventCommitment";

export interface ExperienceItem {
  id: string;
  type: "internship" | "competition" | "organization" | "project";
  title: string;
  organization: string;
  durationMonths?: number;
  highlight: string;
}

export interface StudentProfile {
  name: string;
  university: string;
  major: string;
  semester: number;
  gpa: number;
  citizenship: string;
  isActiveStudent: boolean;
  interests: string[];
  skills: string[];
  experiences: ExperienceItem[];
  organizationalExperienceMonths: number | null;
  organizationalExperienceNote: string;
  toeflItp: number | null;
  toeflValidUntil: string | null; // YYYY-MM-DD
  availabilityMonths: number | null;
  availabilityNote: string;
  hasPassport: boolean;
  /** Map of opportunityId -> confirmed team size or commitment note */
  confirmedTeamSizes: Record<string, number>;
  confirmedCommitments: Record<string, boolean>;
  onboardingCompleted: boolean;
}

export interface StudentDocument {
  id: DocumentId;
  name: string;
  category: DocumentCategory;
  status: DocumentStatus;
  fileName: string | null;
  updatedAt: string | null; // YYYY-MM-DD
  expiresAt: string | null; // YYYY-MM-DD
  description: string;
  tips: string[];
  templateOutline: string[];
}

export type RequirementRule =
  | { type: "min_gpa"; threshold: number }
  | { type: "min_semester"; threshold: number }
  | { type: "citizenship"; allowed: string[] }
  | { type: "active_student" }
  | { type: "major_in"; allowed: string[] }
  | { type: "skills_any"; allowed: string[] }
  | { type: "min_toefl"; threshold: number }
  | { type: "document_ready"; documentId: DocumentId }
  | { type: "min_org_months"; threshold: number }
  | { type: "min_availability_months"; threshold: number }
  | { type: "has_passport" }
  | { type: "team_size"; minSize: number; maxSize?: number }
  | { type: "event_commitment"; days: number }
  | { type: "min_experience_count"; expType: "internship" | "competition"; threshold: number };

export interface OpportunityRequirement {
  id: string;
  category: RequirementCategory;
  label: string;
  rule: RequirementRule;
  ambiguous?: boolean;
  organizerWording?: string;
  profileFieldTarget?: ProfileFieldKey;
  documentIdTarget?: DocumentId;
  estimatedEffortMinutes: number;
}

export interface Opportunity {
  id: string;
  title: string;
  organizer: string;
  category: OpportunityCategory;
  deadline: string; // YYYY-MM-DD
  location: string;
  field: string;
  fundingOrBenefit: string;
  summary: string;
  sourceName: string;
  sourceUrl: string;
  updatedAt: string; // YYYY-MM-DD
  verification: VerificationStatus;
  /** Short announcement-style excerpt grounded in the listing's fictional source */
  sourceExcerpt?: string;
  requiredDocuments: DocumentId[];
  requirements: OpportunityRequirement[];
  tags: string[];
}

export interface EvaluatedRequirement {
  requirement: OpportunityRequirement;
  status: EligibilityStatus;
  reason: string;
  unverifiedExplanation?: string;
  fixProfileField?: ProfileFieldKey;
  fixDocumentId?: DocumentId;
}

export interface EligibilityEvaluation {
  opportunityId: string;
  results: EvaluatedRequirement[];
  metCount: number;
  unmetCount: number;
  unverifiedCount: number;
  totalCount: number;
  matchScore: number; // 0-100 based on Met / total
  potentialScore: number; // 0-100 counting Unverified as 0.5
  byCategory: Record<RequirementCategory, EvaluatedRequirement[]>;
  documentReadiness: {
    readyCount: number;
    totalCount: number;
    percentage: number;
    items: { document: StudentDocument; isReady: boolean }[];
  };
}

export interface ChecklistTask {
  id: string;
  opportunityId: string;
  title: string;
  category: RequirementCategory;
  effortMinutes: number;
  dueDate: string; // YYYY-MM-DD derived from deadline
  completed: boolean;
  linkedRequirementId?: string;
  linkedDocumentId?: DocumentId;
  linkedProfileField?: ProfileFieldKey;
}

export interface ApplicationItem {
  id: string;
  opportunityId: string;
  stage: ApplicationStage;
  addedAt: string; // YYYY-MM-DD
  submittedAt?: string;
  resultStatus?: "Pending" | "Shortlisted" | "Accepted";
  notes?: string;
  manualProgressOverride?: number;
}

export type NotificationCategory =
  | "deadlines"
  | "documents"
  | "matches"
  | "sources";

export interface NotificationItem {
  id: string;
  category: NotificationCategory;
  title: string;
  message: string;
  createdAt: string; // YYYY-MM-DD
  read: boolean;
  opportunityId?: string;
  documentId?: DocumentId;
  tier?: "D-7" | "D-3" | "D-1" | "D-0" | "info";
}

export interface NotificationPreferences {
  deadlines: boolean;
  documents: boolean;
  matches: boolean;
  sources: boolean;
  tierD7: boolean;
  tierD3: boolean;
  tierD1: boolean;
  digestMode: "daily" | "weekly" | "instant";
  quietHoursEnabled: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
}

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant?: "info" | "success" | "warning" | "error";
}
