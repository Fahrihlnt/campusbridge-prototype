import { ApplicationItem } from "@/types";

export const INITIAL_APPLICATIONS: ApplicationItem[] = [
  {
    id: "app-technova",
    opportunityId: "technova-summer-internship",
    stage: "preparing",
    addedAt: "2026-11-20",
    notes: "All core documents ready; need to confirm 3-month availability window.",
    manualProgressOverride: 70,
  },
  {
    id: "app-uiux",
    opportunityId: "uiux-design-sprint",
    stage: "submitted",
    addedAt: "2026-11-18",
    submittedAt: "2026-11-28",
    notes: "Submitted portfolio & registration with partner!",
  },
  {
    id: "app-bright-future",
    opportunityId: "bright-future-scholarship-2027",
    stage: "preparing",
    addedAt: "2026-11-22",
    notes: "Motivation letter draft v1 done; waiting on lecturer recommendation letter.",
    manualProgressOverride: 40,
  },
  {
    id: "app-ctf",
    opportunityId: "national-cybersecurity-ctf",
    stage: "saved",
    addedAt: "2026-11-25",
    notes: "Looking for 2 teammates from Cyber Club.",
  },
  {
    id: "app-leadership",
    opportunityId: "campus-leadership-camp",
    stage: "saved",
    addedAt: "2026-11-26",
    notes: "Need to draft leadership essay and verify class schedule.",
  },
];

export const INITIAL_BOOKMARKS: string[] = [
  "technova-summer-internship",
  "bright-future-scholarship-2027",
  "nusantara-greentech-hackathon",
  "deeplab-research-internship",
];
