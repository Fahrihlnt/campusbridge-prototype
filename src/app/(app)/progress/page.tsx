"use client";

import React from "react";
import Link from "next/link";
import { StatusBadge } from "@/components/ui/Badges";
import { PillButton } from "@/components/ui/PillButton";

interface FeatureRow {
  feature: string;
  group: string;
  status: "implemented" | "mock" | "planned";
  notes: string;
  route?: string;
}

const FEATURE_MATRIX: FeatureRow[] = [
  {
    feature: "Explainable rule-based eligibility engine",
    group: "Star 1",
    status: "implemented",
    notes:
      "Pure unit-testable rules computing Met circles, Unmet triangles, and Unverified half-circles live with inline profile fixes and ambiguous wording flags.",
    route: "/opportunities/technova-summer-internship",
  },
  {
    feature: "Side-by-side opportunity comparison (2–3 items)",
    group: "Star 1",
    status: "implemented",
    notes:
      "Compare match score, document pills, days left, and remaining gaps side by side from Discover.",
    route: "/discover",
  },
  {
    feature: "Document readiness library and reuse map",
    group: "Star 2",
    status: "implemented",
    notes:
      "Reusable student files, per-application readiness rings, TOEFL expiry warning (20 Mar 2027), simulated upload, and slide-in tips outlines.",
    route: "/documents",
  },
  {
    feature: "Readiness analyzer and dated checklist",
    group: "Star 2",
    status: "implemented",
    notes:
      "Turns unmet/unverified gaps into checkable steps with estimated minutes and target due dates spaced ahead of each deadline.",
    route: "/opportunities/bright-future-scholarship-2027",
  },
  {
    feature: "Smart tiered reminders (D-7, D-3, D-1) and preferences",
    group: "Star 3",
    status: "implemented",
    notes:
      "Names the exact missing document or unverified field, driven live by the mockable demo clock, with quiet hours and digest toggles.",
    route: "/notifications",
  },
  {
    feature: "Onboarding, Kanban tracker, Roadmap, and guided tutorials",
    group: "Core flow",
    status: "implemented",
    notes:
      "Drag-and-drop 4-column Kanban, charcoal node-line Roadmap + Month Calendar, and a 3-layer GSAP tutorial system.",
    route: "/tracker",
  },
  {
    feature: "AI Application Assistant (source-grounded)",
    group: "Planned",
    status: "mock",
    notes:
      "Interactive UI with scripted, rule-grounded replies citing original source metadata. Live RAG LLM backend is scheduled post-semifinal.",
    route: "/ai-assistant",
  },
  {
    feature: "Admin and source curation panel",
    group: "Planned",
    status: "mock",
    notes:
      "Local table to add/edit listings and toggle verification status. Campus curator role auth is scheduled post-semifinal.",
    route: "/admin",
  },
  {
    feature: "Production backend (Node/Express + PostgreSQL + SSO)",
    group: "Next step",
    status: "planned",
    notes:
      "Replace deterministic localStorage dummy data with persistent REST API, relational rule schema, encrypted file vault, and university SSO.",
  },
  {
    feature: "Single-university pilot cohort validation",
    group: "Next step",
    status: "planned",
    notes:
      "Measure completion rate with 50–100 undergraduate pilot testers against our survey baseline (90.3% abandonment).",
  },
];

const TEAM_MEMBERS = [
  { name: "Inger Ludwig Azarya Sihombing", role: "Team leader" },
  { name: "Alvia Setyani Putri", role: "Team member" },
  { name: "Fahri Halianto", role: "Team member" },
  { name: "Gabriel Alexander T Togatorop", role: "Team member" },
];

export default function ProgressPage() {
  const implementedCount = FEATURE_MATRIX.filter(
    (f) => f.status === "implemented"
  ).length;
  const mockCount = FEATURE_MATRIX.filter((f) => f.status === "mock").length;
  const plannedCount = FEATURE_MATRIX.filter(
    (f) => f.status === "planned"
  ).length;

  return (
    <div className="space-y-10 pb-16">
      {/* Asymmetric Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
        <div className="lg:col-span-7">
          <h1 className="font-display text-5xl sm:text-6xl font-semibold leading-[0.95] text-[#383030]">
            Prototype progress
          </h1>
          <p className="text-[16px] text-[#707070] mt-2 max-w-2xl">
            An honest accounting of what is running live in this semifinal
            prototype versus what is mocked for UX validation or planned next.
          </p>
        </div>

        <div className="lg:col-span-5 flex lg:justify-end">
          <Link href="/dashboard">
            <PillButton variant="dark" size="md">
              Back to dashboard →
            </PillButton>
          </Link>
        </div>
      </div>

      {/* Three Asymmetric Summary Color Blocks */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 rounded-[28px] bg-[#D9F0EA] p-7">
          <p className="font-display text-6xl font-semibold leading-none text-[#383030]">
            {implementedCount}
          </p>
          <p className="font-display text-xl font-semibold text-[#383030] mt-3">
            Implemented modules
          </p>
          <p className="text-sm text-[#383030]/80 mt-1">
            All three judge-validated Star features run live on deterministic
            dummy data with unit-tested rules.
          </p>
        </div>

        <div className="lg:col-span-4 cb-planned-block p-7">
          <p className="font-display text-6xl font-semibold leading-none text-[#383030]">
            {mockCount}
          </p>
          <p className="font-display text-xl font-semibold text-[#383030] mt-3">
            Scripted prototype mocks
          </p>
          <p className="text-sm text-[#707070] mt-1">
            AI Application Assistant and Admin Curation Panel are clearly badged
            Planned throughout the app.
          </p>
        </div>

        <div className="lg:col-span-3 rounded-[28px] bg-[#DCE8FA] p-7">
          <p className="font-display text-6xl font-semibold leading-none text-[#383030]">
            {plannedCount}
          </p>
          <p className="font-display text-xl font-semibold text-[#383030] mt-3">
            Next phase milestones
          </p>
          <p className="text-sm text-[#383030]/80 mt-1">
            Node/Express + PostgreSQL backend and single-university pilot.
          </p>
        </div>
      </div>

      {/* Honest Feature Status Table */}
      <section className="rounded-[32px] bg-[#FDFAF5] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E5DFD5] bg-[#F6F0E5] text-xs font-semibold text-[#707070]">
                <th className="px-6 py-4">Feature</th>
                <th className="px-6 py-4">Area</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Details</th>
                <th className="px-6 py-4 text-right">Open</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE7DA] bg-white">
              {FEATURE_MATRIX.map((row) => (
                <tr key={row.feature}>
                  <td className="px-6 py-4 font-display font-semibold text-[15px] text-[#383030]">
                    {row.feature}
                  </td>
                  <td className="px-6 py-4 text-xs font-medium text-[#707070] whitespace-nowrap">
                    {row.group}
                  </td>
                  <td className="px-6 py-4">
                    {row.status === "implemented" ? (
                      <StatusBadge status="met" label="Implemented" size="sm" />
                    ) : row.status === "mock" ? (
                      <StatusBadge
                        status="planned"
                        label="Planned: prototype mock"
                        size="sm"
                      />
                    ) : (
                      <StatusBadge
                        status="planned"
                        label="Planned next"
                        size="sm"
                      />
                    )}
                  </td>
                  <td className="px-6 py-4 text-[13px] text-[#707070] max-w-md leading-relaxed">
                    {row.notes}
                  </td>
                  <td className="px-6 py-4 text-right whitespace-nowrap text-xs font-medium">
                    {row.route ? (
                      <Link
                        href={row.route}
                        className="text-[#3658D3] hover:text-[#383030]"
                      >
                        Inspect →
                      </Link>
                    ) : (
                      <span className="text-[#9E9D9C]">Post-semifinal</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Architecture + Team Hopeless Rom */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-6 rounded-[28px] bg-[#FDFAF5] p-7 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#383030]">
            Simple, feasible architecture
          </h2>
          <p className="text-[15px] text-[#707070] leading-relaxed">
            <strong className="text-[#383030]">Prototype today:</strong> Next.js
            App Router, TypeScript, Tailwind CSS, pure rule functions verified
            with Vitest, and persisted Zustand state anchored to 29 November
            2026.
          </p>
          <p className="text-[15px] text-[#707070] leading-relaxed">
            <strong className="text-[#383030]">Production next:</strong> Node.js
            and Express REST API backed by PostgreSQL tables for students,
            structured eligibility rules, reusable documents, and scheduled D-7 /
            D-3 / D-1 reminder jobs.
          </p>
        </section>

        <section className="lg:col-span-6 rounded-[28px] bg-[#FFF0CC] p-7 space-y-4">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-2xl font-semibold text-[#383030]">
              Team Hopeless Rom
            </h2>
            <span className="text-xs font-medium text-[#383030]/75">
              Case 1 · Smarter Campus &amp; Learning
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {TEAM_MEMBERS.map((m) => (
              <div key={m.name} className="rounded-2xl bg-white px-4 py-3.5">
                <p className="font-display font-semibold text-sm text-[#383030]">
                  {m.name}
                </p>
                <p className="text-xs text-[#707070] mt-0.5">{m.role}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
