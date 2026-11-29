"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useCampusBridgeStore } from "@/store/useCampusBridgeStore";
import {
  computeProfileCompleteness,
  evaluateOpportunity,
} from "@/lib/eligibility";
import { daysUntil, formatDemoDate, isExpiringSoon } from "@/lib/clock";
import {
  CATEGORY_COLORS,
  CategoryGlyph,
  NodeDivider,
  PALETTE,
  PillMeter,
  StatusShape,
} from "@/components/ui/Shapes";
import { PillButton } from "@/components/ui/PillButton";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  ContextualHint,
  ScreenHelpButton,
  ScreenTourTrigger,
} from "@/components/tutorial/ScreenHelpButton";

export default function DashboardPage() {
  const currentDate = useCampusBridgeStore((s) => s.currentDate);
  const student = useCampusBridgeStore((s) => s.student);
  const documents = useCampusBridgeStore((s) => s.documents);
  const opportunities = useCampusBridgeStore((s) => s.opportunities);
  const applications = useCampusBridgeStore((s) => s.applications);
  const notifications = useCampusBridgeStore((s) => s.notifications);
  const seenTours = useCampusBridgeStore((s) => s.seenTours);

  const completeness = useMemo(
    () => computeProfileCompleteness(student, documents),
    [student, documents]
  );

  const evaluatedMap = useMemo(() => {
    const map = new Map<string, ReturnType<typeof evaluateOpportunity>>();
    for (const opp of opportunities) {
      map.set(opp.id, evaluateOpportunity(opp, student, documents, currentDate));
    }
    return map;
  }, [opportunities, student, documents, currentDate]);

  // All tracked deadlines sorted chronologically for the focal number & deadline line
  const trackedDeadlines = useMemo(() => {
    return applications
      .map((app) => {
        const opp = opportunities.find((o) => o.id === app.opportunityId);
        if (!opp) return null;
        return {
          app,
          opp,
          evaluation: evaluatedMap.get(opp.id)!,
          daysLeft: daysUntil(opp.deadline, currentDate),
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x))
      .sort((a, b) => a.daysLeft - b.daysLeft);
  }, [applications, opportunities, evaluatedMap, currentDate]);

  const closestAny = trackedDeadlines.find((x) => x.daysLeft >= 0) ?? trackedDeadlines[0];
  const nextBlocking = trackedDeadlines.find(
    (x) =>
      x.daysLeft >= 0 && x.app.stage !== "submitted" && x.app.stage !== "result"
  );

  // Top 3 recommendations ranked live by match + potential
  const topRecommendations = useMemo(() => {
    return opportunities
      .map((opp) => ({
        opp,
        evaluation: evaluatedMap.get(opp.id)!,
        daysLeft: daysUntil(opp.deadline, currentDate),
      }))
      .filter((x) => x.daysLeft >= 0)
      .sort(
        (a, b) =>
          b.evaluation.matchScore - a.evaluation.matchScore ||
          b.evaluation.potentialScore - a.evaluation.potentialScore ||
          a.daysLeft - b.daysLeft
      )
      .slice(0, 3);
  }, [opportunities, evaluatedMap, currentDate]);

  const toeflDoc = documents.find((d) => d.id === "toefl_cert");
  const toeflExp = isExpiringSoon(toeflDoc?.expiresAt ?? null, currentDate);

  const filledProfileCount = 10 - completeness.missingFields.length;

  // Build one specific human sentence explaining what is blocking Raka right now
  const blockingSentence = useMemo(() => {
    if (!nextBlocking) {
      return "Every tracked application is already submitted. Explore Discover to pick your next opportunity.";
    }
    const gaps = nextBlocking.evaluation.results.filter(
      (r) => r.status !== "met"
    );
    const closestNote =
      closestAny && closestAny.opp.id !== nextBlocking.opp.id
        ? `${closestAny.opp.title} is already submitted. `
        : "";
    if (gaps.length === 0) {
      return `${closestNote}${nextBlocking.opp.title} closes in ${nextBlocking.daysLeft} days and every requirement is Met — ready to submit.`;
    }
    const firstGap = gaps[0];
    return `${closestNote}Next up is ${nextBlocking.opp.title} in ${nextBlocking.daysLeft} days — ${
      firstGap.status === "unverified"
        ? `confirm "${firstGap.requirement.label.toLowerCase()}" to flip from ${nextBlocking.evaluation.matchScore}% up toward ${nextBlocking.evaluation.potentialScore}%.`
        : `${firstGap.requirement.label} is still holding back your submission.`
    }`;
  }, [closestAny, nextBlocking]);

  // Launch global tour on very first dashboard visit; otherwise screen dashboard tour
  const tourToRun = !seenTours.global ? "global" : "dashboard";

  return (
    <div className="space-y-10 pb-12">
      <ScreenTourTrigger tourId={tourToRun} />

      {/* Quiet Top Title + Help "?" Button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#383030]">
            Today for {student.name.split(" ")[0]}
          </h1>
          <ContextualHint
            hintId="dash-today-hint"
            label="Tap any deadline node"
            color={PALETTE.vermilion}
            className="hidden sm:inline-flex"
          />
        </div>
        <ScreenHelpButton screenId="dashboard" />
      </div>

      {/* FOCAL POINT: Huge Days-Left Number Left + Specific Human Sentence Right (Nod Asymmetric Band) */}
      <section
        data-tour="dashboard-focal"
        className="rounded-[32px] bg-[#FDFAF5] p-7 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end"
      >
        <div className="lg:col-span-6">
          {closestAny ? (
            <>
              <p className="font-display text-7xl sm:text-8xl lg:text-[124px] font-semibold leading-[0.86] tracking-[-0.035em] text-[#383030]">
                {closestAny.daysLeft} {closestAny.daysLeft === 1 ? "day" : "days"}
              </p>
              <p className="text-[16px] font-medium text-[#707070] mt-3">
                until{" "}
                <Link
                  href={`/opportunities/${closestAny.opp.id}`}
                  className="text-[#383030] font-semibold cb-link"
                >
                  {closestAny.opp.title}
                </Link>{" "}
                ({formatDemoDate(closestAny.opp.deadline)})
                {closestAny.app.stage === "submitted" && " · Submitted"}
              </p>
            </>
          ) : (
            <p className="font-display text-6xl font-semibold text-[#383030]">
              0 active
            </p>
          )}
        </div>

        <div className="lg:col-span-6 space-y-5">
          <p className="text-[17px] sm:text-[19px] text-[#383030] leading-relaxed">
            {blockingSentence}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            {nextBlocking ? (
              <Link href={`/opportunities/${nextBlocking.opp.id}`}>
                <PillButton variant="primary" size="md">
                  Check {nextBlocking.opp.title.split(" ").slice(0, 2).join(" ")}
                  <ArrowRight className="w-4 h-4" />
                </PillButton>
              </Link>
            ) : (
              <Link href="/discover">
                <PillButton variant="primary" size="md">
                  Browse 12 opportunities
                  <ArrowRight className="w-4 h-4" />
                </PillButton>
              </Link>
            )}
            <Link href="/roadmap">
              <PillButton variant="secondary" size="md">
                Open full roadmap
              </PillButton>
            </Link>
          </div>
        </div>
      </section>

      {/* HORIZONTAL DEADLINE LINE: Charcoal Line with Node Circles Positioned by Date */}
      <section data-tour="dashboard-deadline-line" className="space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-2xl sm:text-[28px] font-semibold text-[#383030]">
            Upcoming deadline line
          </h2>
          <Link
            href="/tracker"
            className="text-sm font-medium text-[#3658D3] cb-link"
          >
            {applications.length} tracked in pipeline →
          </Link>
        </div>

        {trackedDeadlines.length === 0 ? (
          <EmptyState
            variant="half-circle"
            title="Your deadline line is clear"
            description="Track an opportunity from Discover and its closing date will anchor right onto this line."
            action={
              <Link href="/discover">
                <PillButton variant="primary">Explore opportunities</PillButton>
              </Link>
            }
          />
        ) : (
          <div className="rounded-[28px] bg-[#FDFAF5] p-5 sm:p-8 overflow-x-auto max-w-full">
            <div className="relative min-w-[620px] pt-3 pb-2">
              {/* Continuous horizontal charcoal stem line connecting node centers */}
              <div
                className="absolute top-[22px] left-2.5 right-10 h-[2px] bg-[#383030]"
                aria-hidden="true"
              />
              <div
                className="grid gap-4 relative z-10"
                style={{
                  gridTemplateColumns: `repeat(${trackedDeadlines.length}, minmax(0, 1fr))`,
                }}
              >
                {trackedDeadlines.map(({ app, opp, evaluation, daysLeft }) => {
                  const isSubmitted =
                    app.stage === "submitted" || app.stage === "result";
                  const nodeFill = isSubmitted
                    ? PALETTE.mint
                    : daysLeft <= 7
                      ? PALETTE.vermilion
                      : daysLeft <= 14
                        ? PALETTE.butter
                        : PALETTE.white;

                  return (
                    <Link
                      key={app.id}
                      href={`/opportunities/${opp.id}`}
                      className="group flex flex-col items-start pr-2"
                    >
                      <span
                        className="w-5 h-5 rounded-full border-[2.2px] border-[#383030] transition-transform group-hover:scale-125 mb-3"
                        style={{ backgroundColor: nodeFill }}
                      />
                      <span className="text-xs font-semibold text-[#3658D3] mb-1">
                        {formatDemoDate(opp.deadline, "d MMM")}
                      </span>
                      <p className="font-display font-semibold text-[15px] text-[#383030] group-hover:text-[#3658D3] transition-colors leading-snug line-clamp-2">
                        {opp.title}
                      </p>
                      <p className="text-xs text-[#707070] mt-1">
                        {isSubmitted
                          ? "Submitted"
                          : `${daysLeft}d left · ${evaluation.matchScore}% match`}
                      </p>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* TOP 3 RECOMMENDATIONS: Large Color-Block Tiles with Cropped Corner Shapes */}
      <section data-tour="dashboard-recommendations" className="space-y-5">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-2xl sm:text-[28px] font-semibold text-[#383030]">
            Strongest matches right now
          </h2>
          <Link
            href="/discover"
            className="text-sm font-medium text-[#3658D3] cb-link"
          >
            All {opportunities.length} listings →
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {topRecommendations.map(({ opp, evaluation, daysLeft }, idx) => {
            const theme =
              CATEGORY_COLORS[opp.category] ?? CATEGORY_COLORS.Scholarship;
            const colSpan =
              idx === 0
                ? "lg:col-span-5"
                : idx === 1
                  ? "lg:col-span-4"
                  : "lg:col-span-3";

            return (
              <Link
                key={opp.id}
                href={`/opportunities/${opp.id}`}
                className={`group relative overflow-hidden rounded-[32px] p-7 flex flex-col justify-between min-h-[290px] transition-transform duration-300 hover:-translate-y-1 ${colSpan}`}
                style={{ backgroundColor: theme.bg }}
              >
                {/* Cropped geometric corner shape that shifts subtly on hover */}
                <svg
                  width="136"
                  height="136"
                  viewBox="0 0 136 136"
                  fill="none"
                  aria-hidden="true"
                  className="absolute -top-7 -right-7 transition-transform duration-300 group-hover:translate-x-1.5 group-hover:-translate-y-1.5 pointer-events-none"
                >
                  {idx === 0 && (
                    <circle cx="84" cy="52" r="52" fill={theme.shape} />
                  )}
                  {idx === 1 && (
                    <path
                      d="M 16 100 A 60 60 0 0 1 136 100 Z"
                      fill={theme.shape}
                    />
                  )}
                  {idx === 2 && (
                    <rect
                      x="28"
                      y="10"
                      width="96"
                      height="96"
                      rx="28"
                      fill={theme.shape}
                    />
                  )}
                </svg>

                <div className="relative z-10 space-y-3">
                  <div className="flex items-center gap-2.5">
                    <CategoryGlyph category={opp.category} size={24} />
                    <span className="text-xs font-medium text-[#383030]/80">
                      {opp.category} · {daysLeft}d left
                    </span>
                  </div>
                  <h3 className="font-display text-2xl font-semibold text-[#383030] leading-tight pr-8">
                    {opp.title}
                  </h3>
                  <p className="text-sm text-[#383030]/75">{opp.organizer}</p>
                </div>

                <div className="relative z-10 pt-6 flex items-end justify-between gap-4">
                  <div className="space-y-2">
                    <PillMeter
                      filled={evaluation.documentReadiness.readyCount}
                      total={evaluation.documentReadiness.totalCount}
                      fillColor={theme.pillFill}
                      emptyColor="rgba(56, 48, 48, 0.16)"
                      size="sm"
                      ariaLabel={`Documents ${evaluation.documentReadiness.readyCount} of ${evaluation.documentReadiness.totalCount} ready`}
                    />
                    <p className="text-xs font-medium text-[#383030]/80">
                      {evaluation.metCount} of {evaluation.totalCount} met · Docs{" "}
                      {evaluation.documentReadiness.readyCount}/
                      {evaluation.documentReadiness.totalCount}
                    </p>
                  </div>

                  <p className="font-display text-4xl sm:text-5xl font-semibold leading-none tracking-[-0.03em] text-[#383030]">
                    {evaluation.matchScore}%
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <NodeDivider />

      {/* BOTTOM ASYMMETRIC SPLIT: Profile Completeness Pills + Plain Notifications List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left: Profile Completeness as a Row of Filled/Unfilled Pills */}
        <section
          data-tour="dashboard-profile-pills"
          className="lg:col-span-5 rounded-[28px] bg-[#FDFAF5] p-7 space-y-5"
        >
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-display text-2xl font-semibold text-[#383030]">
              Profile readiness
            </h2>
            <span className="font-display text-3xl font-semibold text-[#383030]">
              {filledProfileCount}/10
            </span>
          </div>

          <PillMeter
            filled={filledProfileCount}
            total={10}
            fillColor={PALETTE.mint}
            emptyColor="#E5DFD5"
            size="lg"
            ariaLabel={`Profile ${completeness.percentage}% complete`}
          />

          {completeness.missingFields.length > 0 ? (
            <p className="text-[15px] text-[#707070] leading-relaxed">
              Still blank:{" "}
              <strong className="text-[#383030] font-medium">
                {completeness.missingFields.join(", ")}
              </strong>
              . Filling these clears Unverified half-circles across your
              matches.
            </p>
          ) : (
            <p className="text-[15px] text-[#383030]">
              Every profile dimension is verified. Your rule engine runs at full
              precision.
            </p>
          )}

          {toeflDoc && toeflExp.expiringSoon && toeflDoc.expiresAt && (
            <p className="text-sm text-[#383030] rounded-2xl bg-[#FFF2D4] px-4 py-3 leading-relaxed">
              Your TOEFL expires {formatDemoDate(toeflDoc.expiresAt)}. Exchange
              programs usually want 6 months of validity.
            </p>
          )}

          <div className="flex flex-wrap gap-3 pt-1">
            <Link href="/profile">
              <PillButton variant="dark" size="sm">
                Update profile
              </PillButton>
            </Link>
            <Link href="/documents">
              <PillButton variant="secondary" size="sm">
                Document library
              </PillButton>
            </Link>
          </div>
        </section>

        {/* Right: Latest Notifications as Plain List with Shape Markers */}
        <section className="lg:col-span-7 space-y-4">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-display text-2xl font-semibold text-[#383030]">
              Latest reminders
            </h2>
            <Link
              href="/notifications"
              className="text-sm font-medium text-[#3658D3] cb-link"
            >
              All {notifications.length} alerts →
            </Link>
          </div>

          <ul className="divide-y divide-[#EFE7DA]">
            {notifications.slice(0, 4).map((n) => {
              const shapeStatus =
                n.tier === "D-3" || n.tier === "D-1" || n.tier === "D-0"
                  ? "unmet"
                  : n.category === "documents"
                    ? "unverified"
                    : "met";

              return (
                <li key={n.id} className="py-4 first:pt-1">
                  <Link
                    href={
                      n.opportunityId
                        ? `/opportunities/${n.opportunityId}`
                        : n.documentId
                          ? "/documents"
                          : "/notifications"
                    }
                    className="group flex items-start gap-4"
                  >
                    <div className="pt-1">
                      <StatusShape status={shapeStatus} size={16} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline justify-between gap-3">
                        <p className="font-display font-semibold text-[16px] text-[#383030] group-hover:text-[#3658D3] transition-colors">
                          {n.title}
                        </p>
                        <span className="text-xs text-[#9E9D9C] shrink-0">
                          {formatDemoDate(n.createdAt, "d MMM")}
                        </span>
                      </div>
                      <p className="text-[14px] text-[#707070] mt-1 leading-relaxed">
                        {n.message}
                      </p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}
