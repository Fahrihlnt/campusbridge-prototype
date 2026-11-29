import { beforeEach, describe, expect, it } from "vitest";
import { useCampusBridgeStore } from "@/store/useCampusBridgeStore";
import {
  buildReadinessChecklist,
  evaluateOpportunity,
} from "@/lib/eligibility";
import { INITIAL_DEMO_DATE } from "@/lib/clock";

describe("CAMPUSBRIDGE Full Presentation Demo Walkthrough Flow", () => {
  beforeEach(() => {
    useCampusBridgeStore.getState().resetDemoData();
  });

  it("executes all 12 presentation demo steps deterministically from 29 Nov 2026", () => {
    const store = useCampusBridgeStore;

    // 1. Baseline clock is fixed at 29 November 2026
    expect(store.getState().currentDate).toBe(INITIAL_DEMO_DATE);
    expect(store.getState().opportunities.length).toBe(12);
    expect(store.getState().documents.length).toBe(9);

    // 2. TechNova Summer Internship starts at 83% (5/6 Met, 1 Unverified: availability)
    const techNova = store
      .getState()
      .opportunities.find((o) => o.id === "technova-summer-internship")!;
    const techBefore = evaluateOpportunity(
      techNova,
      store.getState().student,
      store.getState().documents,
      store.getState().currentDate
    );
    expect(techBefore.matchScore).toBe(83);
    expect(techBefore.unverifiedCount).toBe(1);
    expect(techBefore.documentReadiness.percentage).toBe(100);

    // 3. Fill availability -> flips to 100% Met (6/6)
    store.getState().updateStudent({ availabilityMonths: 3 });
    const techAfter = evaluateOpportunity(
      techNova,
      store.getState().student,
      store.getState().documents,
      store.getState().currentDate
    );
    expect(techAfter.matchScore).toBe(100);
    expect(techAfter.unverifiedCount).toBe(0);

    // 4. Readiness Analyzer produces checkable items even after 100% match & toggles cleanly
    const checklist = buildReadinessChecklist(
      techNova,
      techAfter,
      store.getState().checklistCompleted,
      store.getState().currentDate
    );
    expect(checklist.length).toBeGreaterThanOrEqual(2);
    store.getState().toggleChecklistItem(checklist[0].id);
    expect(store.getState().checklistCompleted[checklist[0].id]).toBe(true);

    // 5. Upload Recommendation Letter -> Bright Future doc readiness jumps from 50% (2/4) to 75% (3/4)
    const brightFuture = store
      .getState()
      .opportunities.find((o) => o.id === "bright-future-scholarship-2027")!;
    const bfBefore = evaluateOpportunity(
      brightFuture,
      store.getState().student,
      store.getState().documents,
      store.getState().currentDate
    );
    expect(bfBefore.documentReadiness.readyCount).toBe(2);
    expect(bfBefore.documentReadiness.percentage).toBe(50);

    store
      .getState()
      .simulateDocumentUpload(
        "recommendation_letter",
        "Recommendation_Letter_Dr_Budi.pdf"
      );

    const bfAfter = evaluateOpportunity(
      brightFuture,
      store.getState().student,
      store.getState().documents,
      store.getState().currentDate
    );
    expect(bfAfter.documentReadiness.readyCount).toBe(3);
    expect(bfAfter.documentReadiness.percentage).toBe(75);
    expect(bfAfter.matchScore).toBe(67);

    // 6. Kanban move updates application stage
    store.getState().moveApplication("national-cybersecurity-ctf", "preparing");
    const moved = store
      .getState()
      .applications.find(
        (a) => a.opportunityId === "national-cybersecurity-ctf"
      );
    expect(moved?.stage).toBe("preparing");

    // 7. Side-by-side Compare enforces max 3 items
    store.getState().toggleCompare("technova-summer-internship");
    store.getState().toggleCompare("bright-future-scholarship-2027");
    store.getState().toggleCompare("deeplab-research-internship");
    store.getState().toggleCompare("campus-leadership-camp"); // ignored, max 3
    expect(store.getState().compareIds.length).toBe(3);

    // 8. Fast-forward demo clock +3 days (29 Nov -> 2 Dec 2026) fires D-3 smart reminder naming incomplete items
    const prevNotifCount = store.getState().notifications.length;
    store.getState().advanceClock(3);
    expect(store.getState().currentDate).toBe("2026-12-02");
    expect(store.getState().notifications.length).toBeGreaterThan(
      prevNotifCount
    );

    const d3Reminder = store
      .getState()
      .notifications.find((n) => n.tier === "D-3");
    expect(d3Reminder).toBeDefined();
    expect(d3Reminder?.message).toContain("still incomplete");
    expect(d3Reminder?.message).toContain("Personal & Leadership Essay");

    // 9. Admin verification toggle creates a source update alert
    store.getState().updateOpportunity("asean-student-exchange-2027", {
      verification: "verified",
    });
    const sourceAlert = store
      .getState()
      .notifications.find(
        (n) =>
          n.category === "sources" &&
          n.opportunityId === "asean-student-exchange-2027" &&
          n.title.includes("Verified")
      );
    expect(sourceAlert).toBeDefined();

    // 10. Reset restores exact initial seed
    store.getState().resetDemoData();
    expect(store.getState().currentDate).toBe(INITIAL_DEMO_DATE);
    expect(store.getState().student.availabilityMonths).toBeNull();
    expect(
      store
        .getState()
        .documents.find((d) => d.id === "recommendation_letter")?.status
    ).toBe("missing");
  });
});
