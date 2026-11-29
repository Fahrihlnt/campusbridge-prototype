"use client";

import React from "react";
import Link from "next/link";
import { Bookmark, ExternalLink } from "lucide-react";
import { EligibilityEvaluation, Opportunity } from "@/types";
import { daysUntil, formatDemoDate } from "@/lib/clock";
import {
  CATEGORY_COLORS,
  CategoryGlyph,
  PALETTE,
  PillMeter,
  StatusShape,
} from "@/components/ui/Shapes";
import { VerificationBadge } from "@/components/ui/Badges";
import { cn } from "@/lib/utils";

interface OpportunityCardProps {
  opportunity: Opportunity;
  evaluation: EligibilityEvaluation;
  currentDate: string;
  isBookmarked: boolean;
  isComparing: boolean;
  isTracked: boolean;
  layout?: "grid" | "list";
  index?: number;
  onToggleBookmark: () => void;
  onToggleCompare: () => void;
  onTrack: () => void;
}

export function OpportunityCard({
  opportunity,
  evaluation,
  currentDate,
  isBookmarked,
  isComparing,
  isTracked,
  layout = "grid",
  index = 0,
  onToggleBookmark,
  onToggleCompare,
  onTrack,
}: OpportunityCardProps) {
  const daysLeft = daysUntil(opportunity.deadline, currentDate);
  const theme =
    CATEGORY_COLORS[opportunity.category] ?? CATEGORY_COLORS.Scholarship;
  const isFirst = index === 0;

  // Dense list row layout (flat, hairline separated, same shape markers)
  if (layout === "list") {
    return (
      <article
        className={cn(
          "rounded-[24px] px-5 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-colors",
          isComparing ? "bg-[#DCE8FA]" : "bg-[#FDFAF5] hover:bg-[#F6F0E5]"
        )}
      >
        <div className="flex items-start gap-4 flex-1 min-w-0">
          <div className="pt-0.5">
            <CategoryGlyph category={opportunity.category} size={26} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/opportunities/${opportunity.id}`}
                className="font-display text-lg font-semibold text-[#383030] hover:text-[#3658D3]"
              >
                {opportunity.title}
              </Link>
              <VerificationBadge status={opportunity.verification} />
            </div>
            <p className="text-sm text-[#707070] mt-0.5">
              {opportunity.organizer} · {opportunity.location} ·{" "}
              {opportunity.fundingOrBenefit}
            </p>
          </div>
        </div>

        <div
          data-tour={isFirst ? "discover-card-strip" : undefined}
          className="flex flex-wrap items-center gap-5 shrink-0"
        >
          {/* Shape strip */}
          <div className="flex items-center gap-3 text-xs font-medium text-[#383030]">
            <span className="inline-flex items-center gap-1">
              <StatusShape status="met" size={12} />
              {evaluation.metCount}
            </span>
            {evaluation.unverifiedCount > 0 && (
              <span className="inline-flex items-center gap-1">
                <StatusShape status="unverified" size={12} />
                {evaluation.unverifiedCount}
              </span>
            )}
            {evaluation.unmetCount > 0 && (
              <span className="inline-flex items-center gap-1">
                <StatusShape status="unmet" size={12} />
                {evaluation.unmetCount}
              </span>
            )}
          </div>

          <div className="text-right min-w-[64px]">
            <p className="font-display text-2xl font-semibold text-[#383030] leading-none">
              {evaluation.matchScore}%
            </p>
            <p className="text-[11px] text-[#707070] mt-0.5">
              {daysLeft >= 0 ? `${daysLeft}d left` : "Closed"}
            </p>
          </div>

          <div
            data-tour={isFirst ? "discover-card-actions" : undefined}
            className="flex items-center gap-1.5"
          >
            <button
              type="button"
              onClick={onToggleCompare}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors",
                isComparing
                  ? "bg-[#383030] text-white"
                  : "bg-white text-[#383030] hover:bg-[#383030] hover:text-white"
              )}
            >
              {isComparing ? "Comparing" : "Compare"}
            </button>
            <button
              type="button"
              onClick={onToggleBookmark}
              aria-label={isBookmarked ? "Remove bookmark" : "Bookmark"}
              className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center cursor-pointer transition-colors",
                isBookmarked
                  ? "bg-[#FFD37D] text-[#383030]"
                  : "bg-white text-[#707070] hover:text-[#383030]"
              )}
            >
              <Bookmark
                className={cn("w-3.5 h-3.5", isBookmarked && "fill-current")}
              />
            </button>
          </div>
        </div>
      </article>
    );
  }

  // Color-block alternating-size card
  const isWideFeature = index % 5 === 0;

  return (
    <article
      className={cn(
        "group relative overflow-hidden rounded-[32px] p-6 sm:p-7 flex flex-col justify-between gap-6 transition-transform duration-300 hover:-translate-y-1",
        isComparing && "ring-2 ring-[#383030]",
        isWideFeature && "lg:col-span-2"
      )}
      style={{ backgroundColor: theme.bg }}
    >
      {/* Cropped flat corner shape shifting subtly on hover */}
      <svg
        width="130"
        height="130"
        viewBox="0 0 130 130"
        fill="none"
        aria-hidden="true"
        className="absolute -top-6 -right-6 transition-transform duration-300 group-hover:translate-x-1.5 group-hover:-translate-y-1.5 pointer-events-none"
      >
        {index % 3 === 0 && <circle cx="80" cy="48" r="48" fill={theme.shape} />}
        {index % 3 === 1 && (
          <path d="M 10 95 A 58 58 0 0 1 126 95 Z" fill={theme.shape} />
        )}
        {index % 3 === 2 && (
          <rect
            x="24"
            y="8"
            width="92"
            height="92"
            rx="28"
            fill={theme.shape}
          />
        )}
      </svg>

      {/* Top Section */}
      <div className="relative z-10 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <CategoryGlyph category={opportunity.category} size={24} />
            <span className="text-xs font-medium text-[#383030]">
              {opportunity.category}
            </span>
            {opportunity.verification === "unverified" && (
              <span className="text-xs text-[#707070]">· Unverified listing</span>
            )}
          </div>

          <div
            data-tour={isFirst ? "discover-card-actions" : undefined}
            className="flex items-center gap-1.5"
          >
            <button
              type="button"
              onClick={onToggleCompare}
              aria-pressed={isComparing}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors",
                isComparing
                  ? "bg-[#383030] text-white"
                  : "bg-white/85 text-[#383030] hover:bg-white"
              )}
            >
              {isComparing ? "Comparing" : "Compare"}
            </button>
            <button
              type="button"
              onClick={onToggleBookmark}
              aria-label={isBookmarked ? "Remove bookmark" : "Bookmark"}
              aria-pressed={isBookmarked}
              className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center cursor-pointer transition-colors",
                isBookmarked
                  ? "bg-[#383030] text-[#FFD37D]"
                  : "bg-white/85 text-[#383030] hover:bg-white"
              )}
            >
              <Bookmark
                className={cn("w-3.5 h-3.5", isBookmarked && "fill-current")}
              />
            </button>
          </div>
        </div>

        <Link
          href={`/opportunities/${opportunity.id}`}
          className="block pr-10"
        >
          <h3 className="font-display text-2xl sm:text-[26px] font-semibold text-[#383030] group-hover:text-[#3658D3] transition-colors leading-tight">
            {opportunity.title}
          </h3>
        </Link>

        <p className="text-sm text-[#383030]/75">
          {opportunity.organizer} · {opportunity.location}
        </p>

        <p className="text-[14px] text-[#383030]/80 leading-relaxed line-clamp-2 max-w-2xl">
          {opportunity.summary}
        </p>
      </div>

      {/* Bottom Asymmetric Metrics: Big Days Left + Big Match % + Status Shape Strip + Doc Pills */}
      <div className="relative z-10 space-y-4">
        <div
          data-tour={isFirst ? "discover-card-strip" : undefined}
          className="rounded-[22px] bg-white px-5 py-4 flex flex-wrap items-end justify-between gap-4"
        >
          <div className="space-y-2">
            {/* Status Shape Strip (Met / Unverified / Unmet) */}
            <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#383030]">
              <span className="inline-flex items-center gap-1.5">
                <StatusShape status="met" size={12} />
                {evaluation.metCount} of {evaluation.totalCount} met
              </span>
              {evaluation.unverifiedCount > 0 && (
                <span className="inline-flex items-center gap-1.5">
                  <StatusShape status="unverified" size={12} />
                  {evaluation.unverifiedCount} unverified
                </span>
              )}
              {evaluation.unmetCount > 0 && (
                <span className="inline-flex items-center gap-1.5">
                  <StatusShape status="unmet" size={12} />
                  {evaluation.unmetCount} unmet
                </span>
              )}
            </div>

            {/* Docs ready as filled pills */}
            <div className="flex items-center gap-2.5">
              <PillMeter
                filled={evaluation.documentReadiness.readyCount}
                total={evaluation.documentReadiness.totalCount}
                fillColor={PALETTE.mint}
                emptyColor="#EAE1D2"
                size="sm"
              />
              <span className="text-xs text-[#707070]">
                Docs {evaluation.documentReadiness.readyCount}/
                {evaluation.documentReadiness.totalCount} ready
              </span>
            </div>
          </div>

          <div className="flex items-baseline gap-5">
            <div className="text-right">
              <p className="font-display text-3xl sm:text-4xl font-semibold text-[#383030] leading-none">
                {daysLeft >= 0 ? `${daysLeft}d` : "—"}
              </p>
              <p className="text-[11px] text-[#707070] mt-1">
                {daysLeft >= 0 ? formatDemoDate(opportunity.deadline, "d MMM") : "Closed"}
              </p>
            </div>
            <div className="text-right">
              <p className="font-display text-3xl sm:text-4xl font-semibold text-[#3658D3] leading-none">
                {evaluation.matchScore}%
              </p>
              <p className="text-[11px] text-[#707070] mt-1">match</p>
            </div>
          </div>
        </div>

        {/* Quiet Source Line + Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <a
            href={opportunity.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-[#383030]/75 hover:text-[#383030] truncate max-w-[240px]"
          >
            <ExternalLink className="w-3 h-3 shrink-0" />
            <span className="truncate">{opportunity.sourceName}</span>
            <span className="shrink-0">
              · {formatDemoDate(opportunity.updatedAt, "d MMM")}
            </span>
          </a>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onTrack}
              disabled={isTracked}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors",
                isTracked
                  ? "bg-white/70 text-[#383030] cursor-default"
                  : "bg-white text-[#383030] hover:bg-[#383030] hover:text-white cursor-pointer"
              )}
            >
              {isTracked ? "Tracked" : "+ Track"}
            </button>

            <Link
              href={`/opportunities/${opportunity.id}`}
              className="rounded-full bg-[#383030] hover:bg-[#231D1D] text-white px-4 py-1.5 text-xs font-medium transition-colors"
            >
              Inspect rules →
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
