"use client";

import React, { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { useCampusBridgeStore } from "@/store/useCampusBridgeStore";
import { evaluateOpportunity } from "@/lib/eligibility";
import { daysUntil } from "@/lib/clock";
import { OpportunityCard } from "@/components/opportunities/OpportunityCard";
import { CompareModal } from "@/components/opportunities/CompareModal";
import { EmptyState } from "@/components/ui/EmptyState";
import { PillButton } from "@/components/ui/PillButton";
import {
  ScreenHelpButton,
  ScreenTourTrigger,
} from "@/components/tutorial/ScreenHelpButton";
import { OpportunityCategory } from "@/types";
import { cn } from "@/lib/utils";

const CATEGORIES: ("All" | OpportunityCategory)[] = [
  "All",
  "Scholarship",
  "Internship",
  "Competition",
  "Exchange",
  "Leadership",
  "Hackathon",
  "Incubator",
];

export default function DiscoverPage() {
  const currentDate = useCampusBridgeStore((s) => s.currentDate);
  const student = useCampusBridgeStore((s) => s.student);
  const documents = useCampusBridgeStore((s) => s.documents);
  const opportunities = useCampusBridgeStore((s) => s.opportunities);
  const applications = useCampusBridgeStore((s) => s.applications);
  const bookmarks = useCampusBridgeStore((s) => s.bookmarks);
  const compareIds = useCampusBridgeStore((s) => s.compareIds);

  const toggleBookmark = useCampusBridgeStore((s) => s.toggleBookmark);
  const toggleCompare = useCampusBridgeStore((s) => s.toggleCompare);
  const clearCompare = useCampusBridgeStore((s) => s.clearCompare);
  const addApplication = useCampusBridgeStore((s) => s.addApplication);

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"All" | OpportunityCategory>("All");
  const [matchLevel, setMatchLevel] = useState<"all" | "high" | "medium" | "stretch">("all");
  const [deadlineFilter, setDeadlineFilter] = useState<"all" | "7" | "30">("all");
  const [sortBy, setSortBy] = useState<"match" | "deadline" | "docs">("match");
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [compareOpen, setCompareOpen] = useState(false);

  const evaluatedList = useMemo(
    () =>
      opportunities.map((opp) => ({
        opportunity: opp,
        evaluation: evaluateOpportunity(opp, student, documents, currentDate),
        daysLeft: daysUntil(opp.deadline, currentDate),
      })),
    [opportunities, student, documents, currentDate]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return evaluatedList
      .filter(({ opportunity, evaluation, daysLeft }) => {
        if (q) {
          const hay =
            `${opportunity.title} ${opportunity.organizer} ${opportunity.field} ${opportunity.location} ${opportunity.tags.join(" ")} ${opportunity.summary}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        if (category !== "All" && opportunity.category !== category) return false;
        if (matchLevel === "high" && evaluation.matchScore < 75) return false;
        if (
          matchLevel === "medium" &&
          (evaluation.matchScore < 50 || evaluation.matchScore >= 75)
        )
          return false;
        if (matchLevel === "stretch" && evaluation.matchScore >= 50)
          return false;
        if (deadlineFilter === "7" && (daysLeft < 0 || daysLeft > 7))
          return false;
        if (deadlineFilter === "30" && (daysLeft < 0 || daysLeft > 30))
          return false;
        if (bookmarkedOnly && !bookmarks.includes(opportunity.id)) return false;
        if (verifiedOnly && opportunity.verification !== "verified")
          return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "match") {
          return (
            b.evaluation.matchScore - a.evaluation.matchScore ||
            b.evaluation.potentialScore - a.evaluation.potentialScore
          );
        }
        if (sortBy === "deadline") return a.daysLeft - b.daysLeft;
        return (
          b.evaluation.documentReadiness.percentage -
          a.evaluation.documentReadiness.percentage
        );
      });
  }, [
    evaluatedList,
    query,
    category,
    matchLevel,
    deadlineFilter,
    bookmarkedOnly,
    verifiedOnly,
    bookmarks,
    sortBy,
  ]);

  const compareItems = useMemo(
    () =>
      compareIds
        .map((id) => evaluatedList.find((item) => item.opportunity.id === id))
        .filter((item): item is NonNullable<typeof item> => Boolean(item)),
    [compareIds, evaluatedList]
  );

  const resetFilters = () => {
    setQuery("");
    setCategory("All");
    setMatchLevel("all");
    setDeadlineFilter("all");
    setBookmarkedOnly(false);
    setVerifiedOnly(false);
  };

  const hasActiveFilters =
    query !== "" ||
    category !== "All" ||
    matchLevel !== "all" ||
    deadlineFilter !== "all" ||
    bookmarkedOnly ||
    verifiedOnly;

  return (
    <div className="space-y-8 pb-20">
      <ScreenTourTrigger tourId="discover" />

      {/* Asymmetric Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
        <div className="lg:col-span-6">
          <h1 className="font-display text-5xl sm:text-6xl font-semibold leading-[0.95] text-[#383030]">
            Discover
          </h1>
          <p className="text-[16px] text-[#707070] mt-2">
            {filtered.length} of {opportunities.length} opportunities checked
            live against {student.name}&apos;s profile.
          </p>
        </div>

        <div className="lg:col-span-6 flex flex-wrap lg:justify-end items-center gap-2.5">
          <div
            data-tour="discover-compare-trigger"
            className="inline-flex items-center"
          >
            <PillButton
              variant={compareIds.length >= 2 ? "dark" : "secondary"}
              size="sm"
              disabled={compareIds.length < 2}
              onClick={() => setCompareOpen(true)}
            >
              Compare ({compareIds.length}/3)
            </PillButton>
          </div>

          <div
            data-tour="discover-view-toggle"
            className="inline-flex rounded-full bg-[#F6F0E5] p-1"
            role="group"
            aria-label="Layout view"
          >
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-colors",
                viewMode === "grid"
                  ? "bg-[#383030] text-white"
                  : "text-[#707070] hover:text-[#383030]"
              )}
            >
              Blocks
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-colors",
                viewMode === "list"
                  ? "bg-[#383030] text-white"
                  : "text-[#707070] hover:text-[#383030]"
              )}
            >
              Rows
            </button>
          </div>

          <ScreenHelpButton screenId="discover" />
        </div>
      </div>

      {/* Pill Search & Flat Filters */}
      <div
        data-tour="discover-filters"
        className="rounded-[28px] bg-[#FDFAF5] p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#707070] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search TechNova, scholarship, CTF, Figma, Bandung..."
              className="w-full rounded-full bg-white pl-11 pr-5 py-3 text-[15px] text-[#383030] placeholder:text-[#9E9D9C]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ["match", "Highest match"],
                ["deadline", "Soonest deadline"],
                ["docs", "Most docs ready"],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setSortBy(val)}
                className={cn(
                  "rounded-full px-4 py-2.5 text-xs font-medium cursor-pointer transition-colors",
                  sortBy === val
                    ? "bg-[#383030] text-white"
                    : "bg-white text-[#383030] hover:bg-[#F6F0E5]"
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                "rounded-full px-4 py-1.5 text-[13px] font-medium cursor-pointer transition-colors",
                category === cat
                  ? "bg-[#3658D3] text-white"
                  : "bg-white text-[#383030] hover:bg-[#F6F0E5]"
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Secondary Flat Pill Filters */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {(
            [
              ["all", "Any match"],
              ["high", "High ≥ 75%"],
              ["medium", "Medium 50–74%"],
              ["stretch", "Stretch < 50%"],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setMatchLevel(val)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-colors",
                matchLevel === val
                  ? "bg-[#77C6B3] text-[#383030]"
                  : "bg-[#F6F0E5] text-[#707070] hover:text-[#383030]"
              )}
            >
              {label}
            </button>
          ))}

          <button
            type="button"
            onClick={() =>
              setDeadlineFilter((d) =>
                d === "all" ? "7" : d === "7" ? "30" : "all"
              )
            }
            className={cn(
              "rounded-full px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-colors",
              deadlineFilter !== "all"
                ? "bg-[#FFD37D] text-[#383030]"
                : "bg-[#F6F0E5] text-[#707070] hover:text-[#383030]"
            )}
          >
            {deadlineFilter === "all"
              ? "Any deadline"
              : `Within ${deadlineFilter} days`}
          </button>

          <button
            type="button"
            onClick={() => setBookmarkedOnly((v) => !v)}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-colors",
              bookmarkedOnly
                ? "bg-[#FFD37D] text-[#383030]"
                : "bg-[#F6F0E5] text-[#707070] hover:text-[#383030]"
            )}
          >
            Bookmarked ({bookmarks.length})
          </button>

          <button
            type="button"
            onClick={() => setVerifiedOnly((v) => !v)}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-colors",
              verifiedOnly
                ? "bg-[#77C6B3] text-[#383030]"
                : "bg-[#F6F0E5] text-[#707070] hover:text-[#383030]"
            )}
          >
            Verified only
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-medium text-[#EC5212] hover:underline px-2 py-1 cursor-pointer"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Results Alternating Color-Block Grid / Dense Rows */}
      {filtered.length === 0 ? (
        <EmptyState
          variant="triangle"
          title="No listings match those filters"
          description="Try resetting your category, deadline window, or search term to inspect all 12 curated opportunities."
          action={
            <PillButton variant="primary" onClick={resetFilters}>
              Reset all filters
            </PillButton>
          }
        />
      ) : (
        <div
          className={cn(
            viewMode === "grid"
              ? "grid grid-cols-1 lg:grid-cols-2 gap-5"
              : "flex flex-col gap-3"
          )}
        >
          {filtered.map(({ opportunity, evaluation }, idx) => (
            <OpportunityCard
              key={opportunity.id}
              index={idx}
              opportunity={opportunity}
              evaluation={evaluation}
              currentDate={currentDate}
              isBookmarked={bookmarks.includes(opportunity.id)}
              isComparing={compareIds.includes(opportunity.id)}
              isTracked={applications.some(
                (a) => a.opportunityId === opportunity.id
              )}
              layout={viewMode}
              onToggleBookmark={() => toggleBookmark(opportunity.id)}
              onToggleCompare={() => toggleCompare(opportunity.id)}
              onTrack={() => addApplication(opportunity.id, "saved")}
            />
          ))}
        </div>
      )}

      {/* Bottom Pill Compare Tray */}
      {compareIds.length > 0 && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 rounded-full bg-[#383030] text-white px-5 py-2.5 flex items-center gap-3 max-w-[92vw]">
          <span className="text-xs font-medium text-[#FFD37D]">
            Compare {compareIds.length}/3
          </span>
          <div className="hidden sm:flex items-center gap-1.5">
            {compareItems.map(({ opportunity }) => (
              <span
                key={opportunity.id}
                className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs text-white"
              >
                {opportunity.title.split(" ").slice(0, 2).join(" ")}
                <button
                  type="button"
                  onClick={() => toggleCompare(opportunity.id)}
                  aria-label={`Remove ${opportunity.title}`}
                  className="hover:text-[#FFD37D] cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
          <button
            type="button"
            onClick={clearCompare}
            className="text-xs text-[#CFC7BE] hover:text-white cursor-pointer"
          >
            Clear
          </button>
          <PillButton
            variant="primary"
            size="sm"
            disabled={compareIds.length < 2}
            onClick={() => setCompareOpen(true)}
          >
            Compare side by side
          </PillButton>
        </div>
      )}

      <CompareModal
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        items={compareItems}
        currentDate={currentDate}
        onRemove={toggleCompare}
      />
    </div>
  );
}
