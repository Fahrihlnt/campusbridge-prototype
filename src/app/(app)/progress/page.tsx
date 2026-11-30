"use client";

import React from "react";
import { TransitionLink } from "@/components/transitions/TransitionLink";
import { StatusBadge } from "@/components/ui/Badges";
import { PillButton } from "@/components/ui/PillButton";
import { FEATURE_MATRIX, TEAM_MEMBERS } from "@/lib/progressData";

export default function ProgressPage() {
  const implementedCount = FEATURE_MATRIX.filter(
    (f) => f.status === "implemented" || f.status === "prototype"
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
          <TransitionLink href="/dashboard">
            <PillButton variant="dark" size="md">
              Back to dashboard →
            </PillButton>
          </TransitionLink>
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
            Admin Curation Panel remains a local Planned prototype mock; BridgeAI
            runs as an early prototype using the Gemini API with demo data.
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
                    ) : row.status === "prototype" ? (
                      <StatusBadge
                        status="met"
                        label="Early prototype"
                        size="sm"
                      />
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
                      <TransitionLink
                        href={row.route}
                        className="text-[#3658D3] hover:text-[#383030]"
                      >
                        Inspect →
                      </TransitionLink>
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
