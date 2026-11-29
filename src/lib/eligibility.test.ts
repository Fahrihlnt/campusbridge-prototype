import { describe, expect, it } from "vitest";
import { INITIAL_STUDENT } from "@/data/student";
import { INITIAL_DOCUMENTS } from "@/data/documents";
import { INITIAL_OPPORTUNITIES } from "@/data/opportunities";
import { INITIAL_DEMO_DATE } from "./clock";
import { buildReadinessChecklist, evaluateOpportunity } from "./eligibility";

describe("CAMPUSBRIDGE Rule-Based Eligibility Engine", () => {
  it("evaluates TechNova Summer Internship as 5/6 Met and 1 Unverified initially, then 100% Met after filling availability", () => {
    const techNova = INITIAL_OPPORTUNITIES.find(
      (o) => o.id === "technova-summer-internship"
    )!;
    const before = evaluateOpportunity(
      techNova,
      INITIAL_STUDENT,
      INITIAL_DOCUMENTS,
      INITIAL_DEMO_DATE
    );

    expect(before.metCount).toBe(5);
    expect(before.unverifiedCount).toBe(1);
    expect(before.unmetCount).toBe(0);
    expect(before.matchScore).toBe(83);
    expect(before.potentialScore).toBe(92);

    const updatedStudent = { ...INITIAL_STUDENT, availabilityMonths: 3 };
    const after = evaluateOpportunity(
      techNova,
      updatedStudent,
      INITIAL_DOCUMENTS,
      INITIAL_DEMO_DATE
    );

    expect(after.metCount).toBe(6);
    expect(after.unverifiedCount).toBe(0);
    expect(after.matchScore).toBe(100);
  });

  it("evaluates Bright Future Scholarship: 3 Met, 2 Unmet (Draft motivation + Missing rec), 1 Unverified (Org exp)", () => {
    const brightFuture = INITIAL_OPPORTUNITIES.find(
      (o) => o.id === "bright-future-scholarship-2027"
    )!;
    const eval1 = evaluateOpportunity(
      brightFuture,
      INITIAL_STUDENT,
      INITIAL_DOCUMENTS,
      INITIAL_DEMO_DATE
    );

    expect(eval1.metCount).toBe(3);
    expect(eval1.unmetCount).toBe(2);
    expect(eval1.unverifiedCount).toBe(1);
    expect(eval1.matchScore).toBe(50);

    // Upload recommendation letter + fill org experience
    const updatedDocs = INITIAL_DOCUMENTS.map((d) =>
      d.id === "recommendation_letter" ? { ...d, status: "ready" as const } : d
    );
    const updatedStudent = {
      ...INITIAL_STUDENT,
      organizationalExperienceMonths: 14,
    };
    const eval2 = evaluateOpportunity(
      brightFuture,
      updatedStudent,
      updatedDocs,
      INITIAL_DEMO_DATE
    );

    expect(eval2.metCount).toBe(5);
    expect(eval2.unmetCount).toBe(1); // motivation letter still draft
    expect(eval2.unverifiedCount).toBe(0);
    expect(eval2.matchScore).toBe(83);
  });

  it("builds actionable readiness checklist tasks with due dates before deadline", () => {
    const brightFuture = INITIAL_OPPORTUNITIES.find(
      (o) => o.id === "bright-future-scholarship-2027"
    )!;
    const evaluation = evaluateOpportunity(
      brightFuture,
      INITIAL_STUDENT,
      INITIAL_DOCUMENTS,
      INITIAL_DEMO_DATE
    );
    const tasks = buildReadinessChecklist(
      brightFuture,
      evaluation,
      {},
      INITIAL_DEMO_DATE
    );

    // 3 gaps + 1 final review = 4 tasks
    expect(tasks.length).toBe(4);
    for (const t of tasks) {
      expect(t.dueDate <= brightFuture.deadline).toBe(true);
      expect(t.dueDate >= INITIAL_DEMO_DATE).toBe(true);
    }
  });
});
