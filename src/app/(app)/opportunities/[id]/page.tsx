"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import gsap from "gsap";
import { ArrowLeft, Bookmark, ExternalLink } from "lucide-react";
import { useCampusBridgeStore } from "@/store/useCampusBridgeStore";
import {
  buildReadinessChecklist,
  evaluateOpportunity,
} from "@/lib/eligibility";
import { daysUntil, formatDemoDate, isExpiringSoon } from "@/lib/clock";
import {
  CategoryGlyph,
  DocumentStatusShape,
  NodeDivider,
  PALETTE,
  PillMeter,
  StatusShape,
} from "@/components/ui/Shapes";
import { AmbiguousFlag, VerificationBadge } from "@/components/ui/Badges";
import { PillButton } from "@/components/ui/PillButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { QuickProfileFixModal } from "@/components/opportunities/QuickProfileFixModal";
import { DocumentTipsDrawer } from "@/components/documents/DocumentTipsDrawer";
import {
  ScreenHelpButton,
  ScreenTourTrigger,
} from "@/components/tutorial/ScreenHelpButton";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import {
  DocumentId,
  EvaluatedRequirement,
  RequirementCategory,
  StudentDocument,
} from "@/types";
import { cn } from "@/lib/utils";

const CATEGORIES: RequirementCategory[] = [
  "Academic",
  "Documents",
  "Experience",
  "Administrative",
];

const SIMULATED_FILES: Record<DocumentId, string> = {
  cv: "Raka_Pratama_CV_2026.pdf",
  transcript: "Transcript_Sem3_RakaPratama.pdf",
  student_id: "KTM_Raka_Pratama.png",
  toefl_cert: "TOEFL_ITP_540_RakaPratama.pdf",
  portfolio: "Raka_UIUX_Web_Portfolio_2026.pdf",
  motivation_letter: "Motivation_Letter_Final_2026.pdf",
  recommendation_letter: "Recommendation_Letter_Dr_Budi.pdf",
  essay: "Personal_Essay_Final.pdf",
  passport: "Passport_BioPage_Raka.pdf",
};

export default function OpportunityDetailPage() {
  const params = useParams<{ id: string }>();
  const oppId = params?.id;
  const reducedMotion = useReducedMotion();

  const currentDate = useCampusBridgeStore((s) => s.currentDate);
  const student = useCampusBridgeStore((s) => s.student);
  const documents = useCampusBridgeStore((s) => s.documents);
  const opportunities = useCampusBridgeStore((s) => s.opportunities);
  const applications = useCampusBridgeStore((s) => s.applications);
  const bookmarks = useCampusBridgeStore((s) => s.bookmarks);
  const checklistCompleted = useCampusBridgeStore((s) => s.checklistCompleted);
  const customChecklistTasks = useCampusBridgeStore(
    (s) => s.customChecklistTasks
  );
  const setBridgeAiScreenOverride = useCampusBridgeStore(
    (s) => s.setBridgeAiScreenOverride
  );
  const openBridgeAi = useCampusBridgeStore((s) => s.openBridgeAi);

  const toggleBookmark = useCampusBridgeStore((s) => s.toggleBookmark);
  const addApplication = useCampusBridgeStore((s) => s.addApplication);
  const toggleChecklistItem = useCampusBridgeStore((s) => s.toggleChecklistItem);
  const simulateDocumentUpload = useCampusBridgeStore(
    (s) => s.simulateDocumentUpload
  );
  const pushToast = useCampusBridgeStore((s) => s.pushToast);

  const opportunity = opportunities.find((o) => o.id === oppId);

  const [activeTab, setActiveTab] = useState<"eligibility" | "analyzer">(
    "eligibility"
  );
  const [fixTarget, setFixTarget] = useState<EvaluatedRequirement | null>(null);
  const [tipsDoc, setTipsDoc] = useState<StudentDocument | null>(null);
  const [flippedReqId, setFlippedReqId] = useState<string | null>(null);

  // Support deep links like /opportunities/[id]?tab=analyzer from BridgeAI actions
  useEffect(() => {
    const tabParam = new URLSearchParams(window.location.search).get("tab");
    if (tabParam === "analyzer") {
      setActiveTab("analyzer");
    }
  }, [oppId]);

  // Keep BridgeAI drawer aware of whether the student is on Eligibility or Readiness Analyzer
  useEffect(() => {
    setBridgeAiScreenOverride(
      activeTab === "analyzer" ? "readiness-analyzer" : null
    );
    return () => {
      setBridgeAiScreenOverride(null);
    };
  }, [activeTab, setBridgeAiScreenOverride]);

  const evaluation = useMemo(() => {
    if (!opportunity) return null;
    return evaluateOpportunity(opportunity, student, documents, currentDate);
  }, [opportunity, student, documents, currentDate]);

  const checklist = useMemo(() => {
    if (!opportunity || !evaluation) return [];
    const base = buildReadinessChecklist(
      opportunity,
      evaluation,
      checklistCompleted,
      currentDate
    );
    const custom = (customChecklistTasks[opportunity.id] ?? []).map((t) => ({
      ...t,
      completed: Boolean(checklistCompleted[t.id]),
    }));
    return [...base, ...custom];
  }, [opportunity, evaluation, checklistCompleted, customChecklistTasks, currentDate]);

  // GSAP animated match score count-up whenever matchScore changes
  const matchDisplayRef = useRef<HTMLSpanElement | null>(null);
  const matchProxyRef = useRef({ val: 0 });
  const targetMatch = evaluation?.matchScore ?? 0;

  useEffect(() => {
    const el = matchDisplayRef.current;
    if (!el) return;
    if (reducedMotion) {
      matchProxyRef.current.val = targetMatch;
      el.textContent = `${targetMatch}%`;
      return;
    }
    const tween = gsap.to(matchProxyRef.current, {
      val: targetMatch,
      duration: 0.72,
      ease: "power2.out",
      onUpdate: () => {
        el.textContent = `${Math.round(matchProxyRef.current.val)}%`;
      },
    });
    return () => {
      tween.kill();
    };
  }, [targetMatch, reducedMotion]);

  // GSAP morph pop when a requirement flips from Unverified/Unmet -> Met
  useEffect(() => {
    if (!flippedReqId || reducedMotion) return;
    const shapeEl = document.querySelector<HTMLElement>(
      `[data-req-shape="${flippedReqId}"]`
    );
    if (!shapeEl) return;
    const tween = gsap.fromTo(
      shapeEl,
      { scale: 0.35, rotation: -35 },
      {
        scale: 1,
        rotation: 0,
        duration: 0.62,
        ease: "elastic.out(1.05, 0.45)",
      }
    );
    const t = setTimeout(() => setFlippedReqId(null), 1200);
    return () => {
      tween.kill();
      clearTimeout(t);
    };
  }, [flippedReqId, reducedMotion]);

  if (!opportunity || !evaluation) {
    return (
      <div className="py-12">
        <EmptyState
          variant="half-circle"
          title="We could not find that opportunity"
          description="Head back to Discover to inspect all 12 curated opportunities evaluated against your profile."
          action={
            <Link href="/discover">
              <PillButton variant="primary">Back to Discover</PillButton>
            </Link>
          }
        />
      </div>
    );
  }

  const daysLeft = daysUntil(opportunity.deadline, currentDate);
  const isBookmarked = bookmarks.includes(opportunity.id);
  const trackedApp = applications.find(
    (a) => a.opportunityId === opportunity.id
  );
  const ambiguousCount = evaluation.results.filter(
    (r) => r.requirement.ambiguous
  ).length;

  const doneCount = checklist.filter((t) => t.completed).length;
  const remainingMins = checklist
    .filter((t) => !t.completed)
    .reduce((sum, t) => sum + t.effortMinutes, 0);

  // Identify first Met / Unmet / Unverified row IDs for tour spotlights
  const firstMetId = evaluation.results.find((r) => r.status === "met")?.requirement.id;
  const firstUnmetId = evaluation.results.find((r) => r.status === "unmet")?.requirement.id;
  const firstUnverifiedId = evaluation.results.find((r) => r.status === "unverified")?.requirement.id;

  const currentGuideId =
    activeTab === "analyzer" ? "readiness-analyzer" : "opportunity-detail";

  return (
    <div className="space-y-8 pb-24">
      <ScreenTourTrigger tourId={currentGuideId} />

      {/* Quiet Top Bar */}
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/discover"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#707070] hover:text-[#383030] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Discover
        </Link>

        <ScreenHelpButton screenId={currentGuideId} />
      </div>

      {/* ASYMMETRIC TWO-COLUMN HERO SCREEN */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* LEFT COLUMN: Huge Title + Big Animated Match Number + Required Document Pills + Source Box */}
        <aside className="lg:col-span-5 space-y-7 lg:sticky lg:top-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5 text-sm font-medium text-[#707070]">
              <CategoryGlyph category={opportunity.category} size={24} />
              <span>{opportunity.category}</span>
              <span>·</span>
              <span>{opportunity.organizer}</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl font-semibold leading-[0.98] text-[#383030]">
              {opportunity.title}
            </h1>

            <p className="text-[16px] text-[#707070] leading-relaxed">
              {opportunity.summary}
            </p>
          </div>

          {/* Giant Match Score Number Block */}
          <div
            data-tour="opp-match-score"
            className="rounded-[32px] bg-[#FDFAF5] p-7 space-y-4"
          >
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-sm text-[#707070]">Live rule match</p>
                <p className="font-display text-7xl sm:text-[88px] font-semibold leading-[0.88] tracking-[-0.035em] text-[#3658D3] mt-1">
                  <span ref={matchDisplayRef}>{evaluation.matchScore}%</span>
                </p>
              </div>
              <div className="text-right">
                <p className="font-display text-3xl font-semibold text-[#383030] leading-none">
                  {daysLeft >= 0 ? `${daysLeft}d` : "Closed"}
                </p>
                <p className="text-xs text-[#707070] mt-1">
                  Closes {formatDemoDate(opportunity.deadline)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#383030] pt-1">
              <span className="inline-flex items-center gap-1.5">
                <StatusShape status="met" size={13} />
                {evaluation.metCount} met
              </span>
              <span className="inline-flex items-center gap-1.5">
                <StatusShape status="unverified" size={13} />
                {evaluation.unverifiedCount} unverified
              </span>
              <span className="inline-flex items-center gap-1.5">
                <StatusShape status="unmet" size={13} />
                {evaluation.unmetCount} unmet
              </span>
            </div>

            {evaluation.potentialScore > evaluation.matchScore && (
              <p className="text-sm text-[#383030] rounded-2xl bg-[#FFF2D4] px-4 py-2.5">
                Fill {evaluation.unverifiedCount} unverified item
                {evaluation.unverifiedCount === 1 ? "" : "s"} to reach up to{" "}
                <strong>{evaluation.potentialScore}%</strong> match.
              </p>
            )}
          </div>

          {/* Required Documents as a Row of Filled/Unfilled Pills with Names */}
          <div
            data-tour="opp-required-docs"
            className="rounded-[28px] bg-[#FDFAF5] p-6 space-y-4"
          >
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-display text-xl font-semibold text-[#383030]">
                Required documents
              </h2>
              <span className="text-sm font-semibold text-[#383030]">
                {evaluation.documentReadiness.readyCount}/
                {evaluation.documentReadiness.totalCount} ready
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {evaluation.documentReadiness.items.map(({ document, isReady }) => {
                const exp = isExpiringSoon(document.expiresAt, currentDate);
                return (
                  <button
                    key={document.id}
                    type="button"
                    onClick={() => setTipsDoc(document)}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer",
                      isReady
                        ? "bg-[#77C6B3] text-[#383030]"
                        : document.status === "draft"
                          ? "bg-[#FFD37D] text-[#383030]"
                          : "bg-white border-[1.5px] border-[#EC5212] text-[#383030]"
                    )}
                  >
                    <DocumentStatusShape status={document.status} size={12} />
                    <span>{document.name}</span>
                    {exp.expiringSoon && (
                      <span className="text-[11px] font-semibold">
                        (exp. {formatDemoDate(document.expiresAt!, "MMM yy")})
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <p className="text-xs text-[#707070]">
              Tap any document pill for outlines, reuse count, or simulated upload.
            </p>
          </div>

          {/* Source Transparency Box */}
          <div
            data-tour="opp-source-box"
            className="rounded-[28px] bg-[#F6F0E5] p-6 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <VerificationBadge status={opportunity.verification} />
              {ambiguousCount > 0 && <AmbiguousFlag />}
            </div>

            <div className="text-sm text-[#383030] space-y-1">
              <a
                href={opportunity.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-[#3658D3] hover:text-[#383030]"
              >
                <span>{opportunity.sourceName}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <p className="text-xs text-[#707070]">
                Last checked {formatDemoDate(opportunity.updatedAt)} ·{" "}
                {opportunity.location} · {opportunity.fundingOrBenefit}
              </p>
            </div>

            <div className="pt-1">
              <PillButton
                variant="secondary"
                size="sm"
                className="bg-[#DCE8FA] hover:bg-[#3658D3] hover:text-white text-[#383030]"
                onClick={() =>
                  openBridgeAi({
                    focusListingId: opportunity.id,
                    screenOverride:
                      activeTab === "analyzer" ? "readiness-analyzer" : null,
                  })
                }
              >
                Ask BridgeAI about this listing
              </PillButton>
            </div>
          </div>
        </aside>

        {/* RIGHT COLUMN: Eligibility Checklist OR Readiness Analyzer */}
        <section className="lg:col-span-7 space-y-6">
          {/* Flat Pill Switcher */}
          <div
            className="inline-flex rounded-full bg-[#F6F0E5] p-1.5"
            role="tablist"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "eligibility"}
              onClick={() => setActiveTab("eligibility")}
              className={cn(
                "rounded-full px-5 py-2 text-sm font-medium transition-colors cursor-pointer",
                activeTab === "eligibility"
                  ? "bg-[#383030] text-white"
                  : "text-[#707070] hover:text-[#383030]"
              )}
            >
              Eligibility check ({evaluation.metCount}/{evaluation.totalCount})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "analyzer"}
              onClick={() => setActiveTab("analyzer")}
              className={cn(
                "rounded-full px-5 py-2 text-sm font-medium transition-colors cursor-pointer",
                activeTab === "analyzer"
                  ? "bg-[#383030] text-white"
                  : "text-[#707070] hover:text-[#383030]"
              )}
            >
              Readiness analyzer ({doneCount}/{checklist.length})
            </button>
          </div>

          {/* TAB 1: ELIGIBILITY CHECKLIST */}
          {activeTab === "eligibility" && (
            <div className="space-y-8">
              {CATEGORIES.map((category) => {
                const rows = evaluation.byCategory[category];
                if (rows.length === 0) return null;

                return (
                  <div key={category} className="space-y-4">
                    <div className="flex items-center gap-4">
                      <h2 className="font-display text-xl font-semibold text-[#383030] shrink-0">
                        {category}
                      </h2>
                      <NodeDivider showRightNode={false} />
                    </div>

                    <div className="space-y-3">
                      {rows.map((res) => {
                        const tourAttr =
                          res.requirement.id === firstMetId
                            ? "opp-row-met"
                            : res.requirement.id === firstUnmetId
                              ? "opp-row-unmet"
                              : res.requirement.id === firstUnverifiedId
                                ? "opp-row-unverified"
                                : undefined;

                        const rowBg =
                          res.status === "met"
                            ? "bg-[#FDFAF5]"
                            : res.status === "unverified"
                              ? "bg-[#FFF5DC]"
                              : "bg-[#FCECE6]";

                        return (
                          <div
                            key={res.requirement.id}
                            data-tour={tourAttr}
                            className={cn(
                              "rounded-[24px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors",
                              rowBg
                            )}
                          >
                            <div className="flex items-start gap-4 flex-1 min-w-0">
                              <div
                                data-req-shape={res.requirement.id}
                                className="pt-1 shrink-0"
                              >
                                <StatusShape status={res.status} size={20} />
                              </div>

                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h3 className="font-display font-semibold text-[16px] text-[#383030]">
                                    {res.requirement.label}
                                  </h3>
                                  <span className="text-xs font-medium text-[#707070]">
                                    ·{" "}
                                    {res.status === "met"
                                      ? "Met"
                                      : res.status === "unmet"
                                        ? "Unmet"
                                        : "Unverified"}
                                  </span>
                                  {res.requirement.ambiguous && <AmbiguousFlag />}
                                </div>
                                <p className="text-[14px] text-[#707070] leading-relaxed">
                                  {res.reason}
                                </p>
                              </div>
                            </div>

                            {/* Inline Fix Controls */}
                            <div className="flex items-center gap-2 shrink-0 pl-9 sm:pl-0">
                              {res.status === "unverified" &&
                                res.fixProfileField && (
                                  <PillButton
                                    variant="dark"
                                    size="sm"
                                    onClick={() => setFixTarget(res)}
                                  >
                                    Why unverified?
                                  </PillButton>
                                )}

                              {res.status === "unmet" && res.fixDocumentId && (
                                <PillButton
                                  variant="primary"
                                  size="sm"
                                  onClick={() => {
                                    simulateDocumentUpload(
                                      res.fixDocumentId!,
                                      SIMULATED_FILES[res.fixDocumentId!]
                                    );
                                    setFlippedReqId(res.requirement.id);
                                  }}
                                >
                                  Upload &amp; mark ready
                                </PillButton>
                              )}

                              {res.status === "unmet" &&
                                !res.fixDocumentId &&
                                res.fixProfileField && (
                                  <PillButton
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => setFixTarget(res)}
                                  >
                                    Edit profile
                                  </PillButton>
                                )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 2: READINESS ANALYZER CHECKLIST */}
          {activeTab === "analyzer" && (
            <div
              data-tour="analyzer-list"
              className="rounded-[32px] bg-[#FDFAF5] p-6 sm:p-8 space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-3xl font-semibold text-[#383030]">
                    Readiness checklist
                  </h2>
                  <p className="text-[15px] text-[#707070] mt-1">
                    Target dates are spaced backward from{" "}
                    <strong className="text-[#383030] font-medium">
                      {formatDemoDate(opportunity.deadline)}
                    </strong>
                    .
                  </p>
                </div>

                <div
                  data-tour="analyzer-effort"
                  className="sm:text-right shrink-0"
                >
                  <p className="font-display text-3xl font-semibold text-[#383030] leading-none">
                    {remainingMins >= 60
                      ? `${(remainingMins / 60).toFixed(1)} hrs`
                      : `${remainingMins} min`}
                  </p>
                  <p className="text-xs text-[#707070] mt-1">remaining work</p>
                </div>
              </div>

              {/* Readiness Pills Row */}
              <div
                data-tour="analyzer-pills"
                className="flex items-center justify-between gap-3 py-2"
              >
                <PillMeter
                  filled={doneCount}
                  total={checklist.length}
                  fillColor={PALETTE.mint}
                  emptyColor="#E5DFD5"
                  size="lg"
                />
                <span className="text-sm font-semibold text-[#383030]">
                  {doneCount} of {checklist.length} done
                </span>
              </div>

              <NodeDivider />

              <div className="space-y-3">
                {checklist.map((task, idx) => (
                  <div
                    key={task.id}
                    className={cn(
                      "rounded-[22px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors",
                      task.completed ? "bg-[#E7F5F0]" : "bg-white"
                    )}
                  >
                    <div className="flex items-start gap-3.5 flex-1">
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={task.completed}
                        data-tour={idx === 0 ? "analyzer-first-check" : undefined}
                        onClick={() => {
                          toggleChecklistItem(task.id);
                          if (!task.completed) {
                            pushToast({
                              title: "Step checked off",
                              description: task.title,
                              variant: "success",
                            });
                          }
                        }}
                        className={cn(
                          "w-7 h-7 rounded-full border-[2px] flex items-center justify-center shrink-0 mt-0.5 transition-all cursor-pointer",
                          task.completed
                            ? "bg-[#77C6B3] border-[#383030]"
                            : "bg-white border-[#383030] hover:bg-[#F6F0E5]"
                        )}
                      >
                        {task.completed && (
                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 14 14"
                            fill="none"
                            aria-hidden="true"
                          >
                            <path
                              d="M 2.5 7.2 L 5.6 10.3 L 11.5 3.8"
                              stroke={PALETTE.ink}
                              strokeWidth="2.2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        )}
                      </button>

                      <div>
                        <p
                          className={cn(
                            "text-[15px] font-medium",
                            task.completed
                              ? "line-through text-[#707070]"
                              : "text-[#383030]"
                          )}
                        >
                          {task.title}
                        </p>
                        <p className="text-xs text-[#707070] mt-1">
                          {task.category} · ~{task.effortMinutes} min · Target
                          due {formatDemoDate(task.dueDate)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pl-10 sm:pl-0 shrink-0">
                      {task.linkedDocumentId && !task.completed && (
                        <PillButton
                          variant="secondary"
                          size="sm"
                          onClick={() =>
                            simulateDocumentUpload(
                              task.linkedDocumentId!,
                              SIMULATED_FILES[task.linkedDocumentId!]
                            )
                          }
                        >
                          Upload doc
                        </PillButton>
                      )}
                      {task.linkedProfileField && !task.completed && (
                        <PillButton
                          variant="dark"
                          size="sm"
                          onClick={() => {
                            const found = evaluation.results.find(
                              (r) => r.requirement.id === task.linkedRequirementId
                            );
                            if (found) setFixTarget(found);
                          }}
                        >
                          Verify now
                        </PillButton>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* STICKY BOTTOM PILL BAR ("Add to my applications") */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 rounded-full bg-[#383030] text-white px-4 py-2.5 flex items-center gap-3 max-w-[92vw]">
        <button
          type="button"
          onClick={() => toggleBookmark(opportunity.id)}
          aria-pressed={isBookmarked}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer",
            isBookmarked
              ? "bg-[#FFD37D] text-[#383030]"
              : "bg-white/12 text-white hover:bg-white/20"
          )}
        >
          <Bookmark className={cn("w-3.5 h-3.5", isBookmarked && "fill-current")} />
          <span>{isBookmarked ? "Bookmarked" : "Bookmark"}</span>
        </button>

        {trackedApp ? (
          <Link href="/tracker">
            <PillButton variant="primary" size="sm">
              Tracked ({trackedApp.stage}) · Open Tracker →
            </PillButton>
          </Link>
        ) : (
          <PillButton
            variant="primary"
            size="sm"
            onClick={() => addApplication(opportunity.id, "preparing")}
          >
            Add to my applications
          </PillButton>
        )}
      </div>

      <QuickProfileFixModal
        open={Boolean(fixTarget)}
        onClose={() => setFixTarget(null)}
        evaluated={fixTarget}
        opportunity={opportunity}
        onSaved={(reqId) => setFlippedReqId(reqId)}
      />

      <DocumentTipsDrawer
        doc={tipsDoc}
        open={Boolean(tipsDoc)}
        onClose={() => setTipsDoc(null)}
        reusedByTitles={
          tipsDoc
            ? opportunities
                .filter((o) => o.requiredDocuments.includes(tipsDoc.id))
                .map((o) => o.title)
            : []
        }
      />
    </div>
  );
}
