"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useCampusBridgeStore } from "@/store/useCampusBridgeStore";
import { computeProfileCompleteness } from "@/lib/eligibility";
import { formatDemoDate, isExpiringSoon } from "@/lib/clock";
import { BridgeAiChat } from "@/components/ai/BridgeAiChat";
import { BridgeAiMark } from "@/components/ai/BridgeAiMark";
import { PALETTE, PillMeter, StatusShape } from "@/components/ui/Shapes";
import { TransitionLink } from "@/components/transitions/TransitionLink";
import {
  ScreenHelpButton,
  ScreenTourTrigger,
} from "@/components/tutorial/ScreenHelpButton";

export default function AiAssistantPage() {
  const currentDate = useCampusBridgeStore((s) => s.currentDate);
  const student = useCampusBridgeStore((s) => s.student);
  const documents = useCampusBridgeStore((s) => s.documents);
  const opportunities = useCampusBridgeStore((s) => s.opportunities);
  const applications = useCampusBridgeStore((s) => s.applications);

  const [focusListingId, setFocusListingId] = useState<string | null>(null);

  useEffect(() => {
    const oppParam = new URLSearchParams(window.location.search).get("opp");
    if (oppParam && opportunities.some((o) => o.id === oppParam)) {
      setFocusListingId(oppParam);
    }
  }, [opportunities]);

  const completeness = useMemo(
    () => computeProfileCompleteness(student, documents),
    [student, documents]
  );

  const readyDocsCount = useMemo(
    () =>
      documents.filter(
        (d) => d.status === "ready" && !isExpiringSoon(d.expiresAt, currentDate).expired
      ).length,
    [documents, currentDate]
  );

  const toeflDoc = documents.find((d) => d.id === "toefl_cert");
  const toeflExp = isExpiringSoon(toeflDoc?.expiresAt ?? null, currentDate);
  const verifiedCount = opportunities.filter(
    (o) => o.verification === "verified"
  ).length;
  const unverifiedListingsCount = opportunities.length - verifiedCount;
  const activeAppsCount = applications.filter(
    (a) => a.stage !== "result"
  ).length;

  return (
    <div className="space-y-8 pb-16">
      <ScreenTourTrigger tourId="bridge-ai" />

      {/* Asymmetric Nod Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Giant Heading + Honest Prototype Disclosure + Transparency Panel */}
        <aside className="lg:col-span-5 space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#D9F0EA] px-3.5 py-1.5 text-xs font-semibold text-[#383030]">
                <BridgeAiMark size={15} />
                <span>Prototype</span>
              </span>
              <ScreenHelpButton screenId="bridge-ai" />
            </div>

            <h1 className="font-display text-5xl sm:text-6xl lg:text-[68px] font-semibold leading-[0.94] tracking-[-0.03em] text-[#383030]">
              BridgeAI
            </h1>

            <p className="text-[16px] text-[#707070] leading-relaxed">
              Your source-grounded application guide. BridgeAI uses the Gemini
              API with only the synthetic demo data on screen to explain rules
              and plan next steps — the deterministic rule engine always decides
              eligibility.
            </p>
          </div>

          {/* Focus Listing Selector */}
          <div
            data-tour="bridgeai-focus"
            className="rounded-[24px] bg-[#FDFAF5] p-5 space-y-2.5"
          >
            <label
              htmlFor="bridgeai-focus-select"
              className="block text-xs font-semibold text-[#383030]"
            >
              Focus listing (optional)
            </label>
            <select
              id="bridgeai-focus-select"
              value={focusListingId ?? ""}
              onChange={(e) => setFocusListingId(e.target.value || null)}
              className="w-full rounded-full bg-white border border-[#E5DFD5] px-4 py-2.5 text-sm font-medium text-[#383030]"
            >
              <option value="">All 12 listings (workspace overview)</option>
              {opportunities.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.title} ({o.category})
                </option>
              ))}
            </select>
            <p className="text-xs text-[#707070]">
              Context rebuilds live on every message whenever you update your
              profile, upload a document, or advance the demo clock.
            </p>
          </div>

          {/* Explainability Panel: "What BridgeAI can see right now" */}
          <section
            data-tour="bridgeai-context-panel"
            className="rounded-[28px] bg-[#FDFAF5] p-6 space-y-5"
            aria-label="What BridgeAI can see right now"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-semibold text-[#383030]">
                What BridgeAI can see right now
              </h2>
              <span className="text-xs font-medium text-[#707070]">
                {formatDemoDate(currentDate, "d MMM yyyy")}
              </span>
            </div>

            <div className="space-y-3.5 text-sm">
              {/* Profile */}
              <div className="rounded-[20px] bg-white p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 font-semibold text-[#383030]">
                    <StatusShape
                      status={completeness.percentage >= 85 ? "met" : "unverified"}
                      size={13}
                    />
                    Student profile
                  </span>
                  <span className="font-display font-semibold text-base text-[#383030]">
                    {completeness.percentage}%
                  </span>
                </div>
                <PillMeter
                  filled={10 - completeness.missingFields.length}
                  total={10}
                  fillColor={PALETTE.cobalt}
                  emptyColor="#EFE7DA"
                  size="sm"
                />
                <p className="text-xs text-[#707070]">
                  {student.name} · {student.major}, Sem {student.semester}, GPA{" "}
                  {student.gpa.toFixed(2)}
                  {completeness.missingFields.length > 0
                    ? ` · ${completeness.missingFields.length} empty field(s)`
                    : ""}
                </p>
              </div>

              {/* Documents */}
              <div className="rounded-[20px] bg-white p-4 flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-2 font-semibold text-[#383030]">
                    <StatusShape
                      status={readyDocsCount === documents.length ? "met" : "unmet"}
                      size={13}
                    />
                    Documents library
                  </span>
                  <p className="text-xs text-[#707070]">
                    {readyDocsCount}/{documents.length} ready
                    {toeflDoc?.expiresAt && toeflExp.expiringSoon
                      ? ` · TOEFL expires ${formatDemoDate(toeflDoc.expiresAt)}`
                      : ""}
                  </p>
                </div>
                <TransitionLink
                  href="/documents"
                  className="text-xs font-medium text-[#3658D3] hover:text-[#383030] shrink-0"
                >
                  Open →
                </TransitionLink>
              </div>

              {/* Listings & Sources */}
              <div className="rounded-[20px] bg-white p-4 flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-2 font-semibold text-[#383030]">
                    <StatusShape status="met" size={13} />
                    Listings with source excerpts
                  </span>
                  <p className="text-xs text-[#707070]">
                    {opportunities.length} listings ({verifiedCount} verified,{" "}
                    {unverifiedListingsCount} unverified) · {activeAppsCount}{" "}
                    tracked in pipeline
                  </p>
                </div>
                <TransitionLink
                  href="/progress"
                  className="text-xs font-medium text-[#3658D3] hover:text-[#383030] shrink-0"
                >
                  Limits →
                </TransitionLink>
              </div>
            </div>
          </section>
        </aside>

        {/* Right Column: Live BridgeAI Conversation */}
        <section
          data-tour="bridgeai-chat"
          className="lg:col-span-7 rounded-[32px] bg-[#FDFAF5] border border-[#EFE7DA] p-5 sm:p-7 min-h-[600px] flex flex-col"
          aria-label="BridgeAI conversation"
        >
          <BridgeAiChat
            screen="ai-assistant"
            focusListingId={focusListingId}
            onClearFocusListing={() => setFocusListingId(null)}
          />
        </section>
      </div>
    </div>
  );
}
