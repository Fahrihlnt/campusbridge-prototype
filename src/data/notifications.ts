import { NotificationItem, NotificationPreferences } from "@/types";

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "notif-uiux-submitted",
    category: "deadlines",
    title: "UI/UX Design Sprint closes in 5 days — Submitted",
    message:
      "UI/UX Design Sprint closes in 5 days, you submitted: good job! Keep an eye on your email for shortlist announcements.",
    createdAt: "2026-11-29",
    read: false,
    opportunityId: "uiux-design-sprint",
    tier: "D-7",
  },
  {
    id: "notif-bright-future-gap",
    category: "deadlines",
    title: "Bright Future Scholarship: 16 days left",
    message:
      "Bright Future Scholarship: 16 days left, recommendation letter still missing and motivation letter is still in Draft.",
    createdAt: "2026-11-29",
    read: false,
    opportunityId: "bright-future-scholarship-2027",
    tier: "info",
  },
  {
    id: "notif-new-match-research",
    category: "matches",
    title: "New high match: Research Internship (83% match)",
    message:
      "DeepLab AI & Security Research Internship matches 5 of 6 requirements from your profile (92% potential once availability is confirmed).",
    createdAt: "2026-11-28",
    read: false,
    opportunityId: "deeplab-research-internship",
    tier: "info",
  },
  {
    id: "notif-toefl-expiry",
    category: "documents",
    title: "TOEFL certificate expiring 20 Mar 2027",
    message:
      "TOEFL certificate expires 20 Mar 2027, which may block 2027 exchange applications requiring 6-month validity.",
    createdAt: "2026-11-27",
    read: false,
    documentId: "toefl_cert",
    tier: "info",
  },
  {
    id: "notif-asean-source-update",
    category: "sources",
    title: "ASEAN Student Exchange listing updated",
    message:
      "ASEAN Student Exchange listing updated from Campus International Affairs Bulletin; requirements flagged for re-verification.",
    createdAt: "2026-11-28",
    read: true,
    opportunityId: "asean-student-exchange-2027",
    tier: "info",
  },
];

export const INITIAL_NOTIFICATION_PREFS: NotificationPreferences = {
  deadlines: true,
  documents: true,
  matches: true,
  sources: true,
  tierD7: true,
  tierD3: true,
  tierD1: true,
  digestMode: "daily",
  quietHoursEnabled: true,
  quietHoursStart: "22:00",
  quietHoursEnd: "07:00",
};
