"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import {
  ApplicationItem,
  ApplicationStage,
  DocumentId,
  NotificationItem,
  NotificationPreferences,
  Opportunity,
  ChecklistTask,
  StudentDocument,
  StudentProfile,
  ToastItem,
} from "@/types";
import type { AssistantScreen } from "@/lib/ai/types";
import { INITIAL_DEMO_DATE, addDemoDays, daysUntil } from "@/lib/clock";
import { evaluateOpportunity } from "@/lib/eligibility";
import { INITIAL_STUDENT } from "@/data/student";
import { INITIAL_DOCUMENTS } from "@/data/documents";
import { INITIAL_OPPORTUNITIES } from "@/data/opportunities";
import { INITIAL_APPLICATIONS, INITIAL_BOOKMARKS } from "@/data/applications";
import {
  INITIAL_NOTIFICATION_PREFS,
  INITIAL_NOTIFICATIONS,
} from "@/data/notifications";

interface NodeTransitionState {
  active: boolean;
  message: string;
  targetPath: string | null;
  replace?: boolean;
}

interface CampusBridgeState {
  currentDate: string;
  hasProfile: boolean;
  _hasHydrated: boolean;
  student: StudentProfile;
  documents: StudentDocument[];
  opportunities: Opportunity[];
  applications: ApplicationItem[];
  bookmarks: string[];
  compareIds: string[];
  checklistCompleted: Record<string, boolean>;
  customChecklistTasks: Record<string, ChecklistTask[]>;
  notifications: NotificationItem[];
  notificationPrefs: NotificationPreferences;
  lastNotificationBump: number;

  // Tutorial persistence
  tutorialsEnabled: boolean;
  seenTours: Record<string, boolean>;
  dismissedHints: Record<string, boolean>;

  // Ephemeral UI state (excluded from persistence)
  toasts: ToastItem[];
  nodeTransition: NodeTransitionState;
  demoControlsOpen: boolean;
  activeTourId: string | null;
  activeTourStep: number;
  howItWorksScreenId: string | null;
  bridgeAiDrawerOpen: boolean;
  bridgeAiFocusListingId: string | null;
  bridgeAiScreenOverride: AssistantScreen | null;

  // Student actions
  updateStudent: (patch: Partial<StudentProfile>) => void;
  confirmTeamSize: (opportunityId: string, size: number) => void;
  confirmCommitment: (opportunityId: string, confirmed: boolean) => void;

  // Document actions
  updateDocument: (
    docId: DocumentId,
    patch: Partial<Omit<StudentDocument, "id">>
  ) => void;
  simulateDocumentUpload: (docId: DocumentId, fileName: string) => void;

  // Discovery / Application actions
  toggleBookmark: (opportunityId: string) => void;
  toggleCompare: (opportunityId: string) => void;
  clearCompare: () => void;
  addApplication: (opportunityId: string, stage?: ApplicationStage) => void;
  moveApplication: (opportunityId: string, stage: ApplicationStage) => void;
  removeApplication: (opportunityId: string) => void;
  toggleChecklistItem: (taskId: string) => void;
  addCustomChecklistTasks: (
    opportunityId: string,
    tasks: ChecklistTask[]
  ) => void;

  // Clock & Notification actions
  advanceClock: (days: number) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  updateNotificationPrefs: (patch: Partial<NotificationPreferences>) => void;

  // Admin mock actions
  addOpportunity: (opp: Opportunity) => void;
  updateOpportunity: (id: string, patch: Partial<Opportunity>) => void;

  // Demo Control quick-fills & reset
  demoFillOrgExperience: () => void;
  demoMarkAvailability: () => void;
  demoUploadRecommendationLetter: () => void;
  resetDemoData: () => void;
  setDemoControlsOpen: (open: boolean) => void;

  // Tutorial actions
  setTutorialsEnabled: (enabled: boolean) => void;
  startTour: (tourId: string) => void;
  nextTourStep: (maxSteps: number) => void;
  prevTourStep: () => void;
  closeTour: (markSeen?: boolean) => void;
  resetAllTours: () => void;
  dismissHint: (hintId: string) => void;
  openHowItWorks: (screenId: string) => void;
  closeHowItWorks: () => void;

  // BridgeAI UI drawer state (ephemeral, never mutates data on its own)
  openBridgeAi: (opts?: {
    focusListingId?: string | null;
    screenOverride?: AssistantScreen | null;
  }) => void;
  closeBridgeAi: () => void;
  setBridgeAiFocusListing: (listingId: string | null) => void;
  setBridgeAiScreenOverride: (screen: AssistantScreen | null) => void;

  // Session actions (dummy login, no real auth)
  setHasHydrated: (hydrated: boolean) => void;
  completeOnboarding: () => void;
  signOut: () => void;
  loadDemoProfile: () => void;

  // UI Helpers
  triggerNodeTransition: (
    targetPath: string,
    message?: string,
    replace?: boolean
  ) => void;
  clearNodeTransition: () => void;
  pushToast: (toast: Omit<ToastItem, "id">) => void;
  dismissToast: (id: string) => void;
}

const cloneSeed = () => ({
  currentDate: INITIAL_DEMO_DATE,
  hasProfile: false,
  student: structuredClone(INITIAL_STUDENT),
  documents: structuredClone(INITIAL_DOCUMENTS),
  opportunities: structuredClone(INITIAL_OPPORTUNITIES),
  applications: structuredClone(INITIAL_APPLICATIONS),
  bookmarks: [...INITIAL_BOOKMARKS],
  compareIds: [] as string[],
  checklistCompleted: {} as Record<string, boolean>,
  customChecklistTasks: {} as Record<string, ChecklistTask[]>,
  notifications: structuredClone(INITIAL_NOTIFICATIONS),
  notificationPrefs: { ...INITIAL_NOTIFICATION_PREFS },
  lastNotificationBump: 0,
  tutorialsEnabled: true,
  seenTours: {} as Record<string, boolean>,
  dismissedHints: {} as Record<string, boolean>,
});

export const useCampusBridgeStore = create<CampusBridgeState>()(
  persist(
    (set, get) => ({
      ...cloneSeed(),
      _hasHydrated: false,
      toasts: [],
      nodeTransition: {
        active: false,
        message: "Building your opportunity map...",
        targetPath: null,
        replace: false,
      },
      demoControlsOpen: false,
      activeTourId: null,
      activeTourStep: 0,
      howItWorksScreenId: null,
      bridgeAiDrawerOpen: false,
      bridgeAiFocusListingId: null,
      bridgeAiScreenOverride: null,

      updateStudent: (patch) =>
        set((state) => ({
          student: { ...state.student, ...patch },
        })),

      confirmTeamSize: (opportunityId, size) =>
        set((state) => ({
          student: {
            ...state.student,
            confirmedTeamSizes: {
              ...state.student.confirmedTeamSizes,
              [opportunityId]: size,
            },
          },
        })),

      confirmCommitment: (opportunityId, confirmed) =>
        set((state) => ({
          student: {
            ...state.student,
            confirmedCommitments: {
              ...state.student.confirmedCommitments,
              [opportunityId]: confirmed,
            },
          },
        })),

      updateDocument: (docId, patch) =>
        set((state) => {
          const updatedDocs = state.documents.map((doc) =>
            doc.id === docId
              ? {
                  ...doc,
                  ...patch,
                  updatedAt: patch.updatedAt ?? state.currentDate,
                }
              : doc
          );
          const studentPatch =
            docId === "passport" && patch.status === "ready"
              ? { hasPassport: true }
              : {};
          return {
            documents: updatedDocs,
            student: { ...state.student, ...studentPatch },
          };
        }),

      simulateDocumentUpload: (docId, fileName) => {
        const state = get();
        const doc = state.documents.find((d) => d.id === docId);
        state.updateDocument(docId, {
          status: "ready",
          fileName,
          updatedAt: state.currentDate,
        });
        state.pushToast({
          title: `${doc?.name ?? "Document"} marked Ready`,
          description: `Uploaded ${fileName}. Eligibility & readiness scores updated automatically.`,
          variant: "success",
        });
      },

      toggleBookmark: (opportunityId) =>
        set((state) => {
          const exists = state.bookmarks.includes(opportunityId);
          return {
            bookmarks: exists
              ? state.bookmarks.filter((id) => id !== opportunityId)
              : [...state.bookmarks, opportunityId],
          };
        }),

      toggleCompare: (opportunityId) => {
        const state = get();
        const exists = state.compareIds.includes(opportunityId);
        if (exists) {
          set({
            compareIds: state.compareIds.filter((id) => id !== opportunityId),
          });
          return;
        }
        if (state.compareIds.length >= 3) {
          state.pushToast({
            title: "Compare limit reached",
            description:
              "You can compare up to 3 opportunities side by side. Remove one first.",
            variant: "warning",
          });
          return;
        }
        set({ compareIds: [...state.compareIds, opportunityId] });
      },

      clearCompare: () => set({ compareIds: [] }),

      addApplication: (opportunityId, stage = "saved") => {
        const state = get();
        const existing = state.applications.find(
          (a) => a.opportunityId === opportunityId
        );
        if (existing) {
          state.pushToast({
            title: "Already in Application Tracker",
            description: "This opportunity is already being tracked.",
            variant: "info",
          });
          return;
        }
        const opp = state.opportunities.find((o) => o.id === opportunityId);
        const newApp: ApplicationItem = {
          id: `app-${opportunityId}`,
          opportunityId,
          stage,
          addedAt: state.currentDate,
          notes: "Added from Opportunity Detail.",
        };
        set({ applications: [newApp, ...state.applications] });
        state.pushToast({
          title: "Added to Application Tracker",
          description: opp
            ? `${opp.title} added to "${stage.charAt(0).toUpperCase() + stage.slice(1)}".`
            : "Added to tracker.",
          variant: "success",
        });
      },

      moveApplication: (opportunityId, stage) =>
        set((state) => ({
          applications: state.applications.map((app) =>
            app.opportunityId === opportunityId
              ? {
                  ...app,
                  stage,
                  manualProgressOverride: undefined,
                  submittedAt:
                    stage === "submitted"
                      ? app.submittedAt ?? state.currentDate
                      : app.submittedAt,
                  resultStatus:
                    stage === "result"
                      ? app.resultStatus ?? "Shortlisted"
                      : app.resultStatus,
                }
              : app
          ),
        })),

      removeApplication: (opportunityId) =>
        set((state) => ({
          applications: state.applications.filter(
            (a) => a.opportunityId !== opportunityId
          ),
        })),

      toggleChecklistItem: (taskId) =>
        set((state) => ({
          checklistCompleted: {
            ...state.checklistCompleted,
            [taskId]: !state.checklistCompleted[taskId],
          },
        })),

      addCustomChecklistTasks: (opportunityId, tasks) => {
        set((state) => {
          const existing = state.customChecklistTasks[opportunityId] ?? [];
          const existingIds = new Set(existing.map((t) => t.id));
          const merged = [
            ...existing,
            ...tasks.filter((t) => !existingIds.has(t.id)),
          ];
          return {
            customChecklistTasks: {
              ...state.customChecklistTasks,
              [opportunityId]: merged,
            },
          };
        });
        get().pushToast({
          title: "Preparation tasks added",
          description: `${tasks.length} dated step(s) saved to your Readiness Analyzer checklist.`,
          variant: "success",
        });
      },

      advanceClock: (days) => {
        const state = get();
        const prevDate = state.currentDate;
        const nextDate = addDemoDays(prevDate, days);
        const prefs = state.notificationPrefs;

        // Tracked (not submitted/result) + bookmarked opportunities are eligible for smart reminders
        const relevantIds = new Set<string>([
          ...state.applications
            .filter((a) => a.stage === "saved" || a.stage === "preparing")
            .map((a) => a.opportunityId),
          ...state.bookmarks,
        ]);

        const newNotifications: NotificationItem[] = [];
        const existingIds = new Set(state.notifications.map((n) => n.id));

        if (prefs.deadlines) {
          for (const opp of state.opportunities) {
            if (!relevantIds.has(opp.id)) continue;
            // Skip already submitted apps
            const app = state.applications.find(
              (a) => a.opportunityId === opp.id
            );
            if (app && (app.stage === "submitted" || app.stage === "result")) {
              continue;
            }

            const daysLeft = daysUntil(opp.deadline, nextDate);
            if (daysLeft < 0 || daysLeft > 7) continue;

            let tier: "D-7" | "D-3" | "D-1" | "D-0" | null = null;
            if (daysLeft === 0 && prefs.tierD1) tier = "D-0";
            else if (daysLeft === 1 && prefs.tierD1) tier = "D-1";
            else if (daysLeft <= 3 && prefs.tierD3) tier = "D-3";
            else if (daysLeft <= 7 && prefs.tierD7) tier = "D-7";

            if (!tier) continue;
            const notifId = `smart-${tier}-${opp.id}`;
            if (existingIds.has(notifId)) continue;

            const evaluation = evaluateOpportunity(
              opp,
              state.student,
              state.documents,
              nextDate
            );

            const incompleteItems = evaluation.results
              .filter((r) => r.status !== "met")
              .map((r) => {
                if (r.fixDocumentId) {
                  const d = state.documents.find(
                    (doc) => doc.id === r.fixDocumentId
                  );
                  return `${d?.name ?? r.requirement.label} (${d?.status === "draft" ? "still Draft" : "still missing"})`;
                }
                if (r.status === "unverified") {
                  return `${r.requirement.label} (unverified)`;
                }
                return `${r.requirement.label} (unmet)`;
              });

            const dayLabel =
              daysLeft === 0
                ? "closes TODAY"
                : daysLeft === 1
                  ? "closes in 1 day"
                  : `closes in ${daysLeft} days`;

            const detail =
              incompleteItems.length > 0
                ? `${opp.title} ${dayLabel} — still incomplete: ${incompleteItems.slice(0, 2).join(", ")}${incompleteItems.length > 2 ? ` (+${incompleteItems.length - 2} more)` : ""}.`
                : `${opp.title} ${dayLabel} — all requirements & documents are Ready! Time to submit.`;

            newNotifications.push({
              id: notifId,
              category: "deadlines",
              title: `${tier} Smart Reminder: ${opp.title}`,
              message: detail,
              createdAt: nextDate,
              read: false,
              opportunityId: opp.id,
              tier,
            });
          }
        }

        set({
          currentDate: nextDate,
          notifications: [...newNotifications, ...state.notifications],
          lastNotificationBump:
            newNotifications.length > 0
              ? state.lastNotificationBump + 1
              : state.lastNotificationBump,
        });

        get().pushToast({
          title: `Demo clock advanced +${days} day${days > 1 ? "s" : ""}`,
          description:
            newNotifications.length > 0
              ? `Now ${nextDate}. ${newNotifications.length} new smart reminder${newNotifications.length > 1 ? "s" : ""} triggered!`
              : `Now ${nextDate}. All deadlines & countdowns updated.`,
          variant: newNotifications.length > 0 ? "warning" : "info",
        });
      },

      markNotificationRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          ),
        })),

      markAllNotificationsRead: () =>
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
        })),

      updateNotificationPrefs: (patch) =>
        set((state) => ({
          notificationPrefs: { ...state.notificationPrefs, ...patch },
        })),

      addOpportunity: (opp) => {
        const state = get();
        const notif: NotificationItem = {
          id: `notif-new-opp-${opp.id}`,
          category: "matches",
          title: `New listing added: ${opp.title}`,
          message: `${opp.organizer} published ${opp.title} (deadline ${opp.deadline}). Check your live eligibility match.`,
          createdAt: state.currentDate,
          read: false,
          opportunityId: opp.id,
          tier: "info",
        };
        set({
          opportunities: [opp, ...state.opportunities],
          notifications: [notif, ...state.notifications],
          lastNotificationBump: state.lastNotificationBump + 1,
        });
      },

      updateOpportunity: (id, patch) => {
        const state = get();
        const prev = state.opportunities.find((o) => o.id === id);
        const updatedOpps = state.opportunities.map((o) =>
          o.id === id
            ? { ...o, ...patch, updatedAt: state.currentDate }
            : o
        );

        const extraNotifs: NotificationItem[] = [];
        if (
          prev &&
          patch.verification &&
          patch.verification !== prev.verification
        ) {
          extraNotifs.push({
            id: `notif-verify-${id}-${Date.now()}`,
            category: "sources",
            title: `${prev.title} marked ${patch.verification === "verified" ? "Verified" : "Unverified"}`,
            message: `Listing verification status was updated by Curation Panel on ${state.currentDate}.`,
            createdAt: state.currentDate,
            read: false,
            opportunityId: id,
            tier: "info",
          });
        }

        set({
          opportunities: updatedOpps,
          notifications: [...extraNotifs, ...state.notifications],
          lastNotificationBump:
            extraNotifs.length > 0
              ? state.lastNotificationBump + 1
              : state.lastNotificationBump,
        });
      },

      demoFillOrgExperience: () => {
        const state = get();
        set({
          student: {
            ...state.student,
            organizationalExperienceMonths: 14,
            organizationalExperienceNote:
              "Head of Tech Division, Computer Engineering Student Association (14 months)",
          },
        });
        state.pushToast({
          title: "Organizational experience filled",
          description:
            "Set to 14 months. Unverified leadership/scholarship requirements flipped live!",
          variant: "success",
        });
      },

      demoMarkAvailability: () => {
        const state = get();
        set({
          student: {
            ...state.student,
            availabilityMonths: 3,
            availabilityNote:
              "Available full-time for 3 months (Jun – Aug 2027)",
          },
        });
        state.pushToast({
          title: "Internship availability confirmed",
          description:
            "Marked available for 3 months. TechNova & Research Internship eligibility updated!",
          variant: "success",
        });
      },

      demoUploadRecommendationLetter: () => {
        get().simulateDocumentUpload(
          "recommendation_letter",
          "Recommendation_Letter_Dr_Budi.pdf"
        );
      },

      resetDemoData: () => {
        set({
          ...cloneSeed(),
          activeTourId: null,
          activeTourStep: 0,
          howItWorksScreenId: null,
          bridgeAiDrawerOpen: false,
          bridgeAiFocusListingId: null,
          bridgeAiScreenOverride: null,
          toasts: [
            {
              id: `toast-reset-${Date.now()}`,
              title: "Demo data reset",
              description: "Clock restored to 29 Nov 2026 with Raka Pratama's initial state.",
              variant: "info",
            },
          ],
        });
      },

      setDemoControlsOpen: (open) => set({ demoControlsOpen: open }),

      setTutorialsEnabled: (enabled) =>
        set((state) => ({
          tutorialsEnabled: enabled,
          activeTourId: enabled ? state.activeTourId : null,
        })),

      startTour: (tourId) =>
        set({
          activeTourId: tourId,
          activeTourStep: 0,
          howItWorksScreenId: null,
        }),

      nextTourStep: (maxSteps) =>
        set((state) => {
          if (!state.activeTourId) return {};
          if (state.activeTourStep + 1 >= maxSteps) {
            return {
              seenTours: { ...state.seenTours, [state.activeTourId]: true },
              activeTourId: null,
              activeTourStep: 0,
            };
          }
          return { activeTourStep: state.activeTourStep + 1 };
        }),

      prevTourStep: () =>
        set((state) => ({
          activeTourStep: Math.max(0, state.activeTourStep - 1),
        })),

      closeTour: (markSeen = true) =>
        set((state) => ({
          seenTours:
            markSeen && state.activeTourId
              ? { ...state.seenTours, [state.activeTourId]: true }
              : state.seenTours,
          activeTourId: null,
          activeTourStep: 0,
        })),

      resetAllTours: () => {
        set({
          seenTours: {},
          dismissedHints: {},
          tutorialsEnabled: true,
        });
        get().pushToast({
          title: "All tours reset",
          description: "Guided tours and shape hints will appear again on each screen.",
          variant: "info",
        });
      },

      dismissHint: (hintId) =>
        set((state) => ({
          dismissedHints: { ...state.dismissedHints, [hintId]: true },
        })),

      openHowItWorks: (screenId) =>
        set({ howItWorksScreenId: screenId, activeTourId: null }),

      closeHowItWorks: () => set({ howItWorksScreenId: null }),

      openBridgeAi: (opts) =>
        set((state) => ({
          bridgeAiDrawerOpen: true,
          bridgeAiFocusListingId:
            opts && "focusListingId" in opts
              ? (opts.focusListingId ?? null)
              : state.bridgeAiFocusListingId,
          bridgeAiScreenOverride:
            opts && "screenOverride" in opts
              ? (opts.screenOverride ?? null)
              : state.bridgeAiScreenOverride,
          howItWorksScreenId: null,
        })),

      closeBridgeAi: () => set({ bridgeAiDrawerOpen: false }),

      setBridgeAiFocusListing: (listingId) =>
        set({ bridgeAiFocusListingId: listingId }),

      setBridgeAiScreenOverride: (screen) =>
        set({ bridgeAiScreenOverride: screen }),

      setHasHydrated: (hydrated) => set({ _hasHydrated: hydrated }),

      completeOnboarding: () =>
        set((state) => ({
          hasProfile: true,
          student: { ...state.student, onboardingCompleted: true },
        })),

      signOut: () =>
        set({
          hasProfile: false,
          activeTourId: null,
          activeTourStep: 0,
          howItWorksScreenId: null,
          bridgeAiDrawerOpen: false,
        }),

      loadDemoProfile: () => {
        set({
          hasProfile: true,
          student: {
            ...structuredClone(INITIAL_STUDENT),
            onboardingCompleted: true,
          },
          demoControlsOpen: false,
          activeTourId: null,
          howItWorksScreenId: null,
        });
        get().triggerNodeTransition(
          "/dashboard",
          "Building your opportunity map...",
          false
        );
      },

      triggerNodeTransition: (
        targetPath,
        message = "Building your opportunity map...",
        replace = false
      ) =>
        set({
          nodeTransition: { active: true, message, targetPath, replace },
        }),

      clearNodeTransition: () =>
        set({
          nodeTransition: {
            active: false,
            message: "Building your opportunity map...",
            targetPath: null,
            replace: false,
          },
        }),

      pushToast: (toast) => {
        const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        set((state) => ({
          toasts: [...state.toasts.slice(-3), { ...toast, id }],
        }));
        setTimeout(() => {
          get().dismissToast(id);
        }, 4200);
      },

      dismissToast: (id) =>
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        })),
    }),
    {
      name: "campusbridge-prototype-v1",
      storage: createJSONStorage(() =>
        typeof window !== "undefined"
          ? window.localStorage
          : {
              getItem: () => null,
              setItem: () => {},
              removeItem: () => {},
            }
      ),
      skipHydration: true,
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.setHasHydrated(true);
        }
      },
      partialize: (state) => ({
        currentDate: state.currentDate,
        hasProfile: state.hasProfile,
        student: state.student,
        documents: state.documents,
        opportunities: state.opportunities,
        applications: state.applications,
        bookmarks: state.bookmarks,
        compareIds: state.compareIds,
        checklistCompleted: state.checklistCompleted,
        customChecklistTasks: state.customChecklistTasks,
        notifications: state.notifications,
        notificationPrefs: state.notificationPrefs,
        lastNotificationBump: state.lastNotificationBump,
        tutorialsEnabled: state.tutorialsEnabled,
        seenTours: state.seenTours,
        dismissedHints: state.dismissedHints,
      }),
    }
  )
);
