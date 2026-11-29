"use client";

import React from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { EligibilityEvaluation, Opportunity } from "@/types";
import { daysUntil, formatDemoDate } from "@/lib/clock";
import { Modal } from "@/components/ui/ModalDrawer";
import {
  CATEGORY_COLORS,
  CategoryGlyph,
  PALETTE,
  PillMeter,
  StatusShape,
} from "@/components/ui/Shapes";
import { VerificationBadge } from "@/components/ui/Badges";
import { PillButton } from "@/components/ui/PillButton";

interface CompareModalProps {
  open: boolean;
  onClose: () => void;
  items: { opportunity: Opportunity; evaluation: EligibilityEvaluation }[];
  currentDate: string;
  onRemove: (id: string) => void;
}

export function CompareModal({
  open,
  onClose,
  items,
  currentDate,
  onRemove,
}: CompareModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Compare opportunities side by side"
      subtitle="Weigh live rule match, document readiness, and remaining days before committing."
      maxWidthClass="max-w-5xl"
    >
      {items.length < 2 ? (
        <p className="text-[15px] text-[#707070] py-6 text-center">
          Pick at least 2 opportunities (up to 3) from Discover to compare them
          side by side.
        </p>
      ) : (
        <div
          className={`grid grid-cols-1 gap-4 ${
            items.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3"
          }`}
        >
          {items.map(({ opportunity, evaluation }) => {
            const daysLeft = daysUntil(opportunity.deadline, currentDate);
            const gaps = evaluation.results.filter((r) => r.status !== "met");
            const theme =
              CATEGORY_COLORS[opportunity.category] ?? CATEGORY_COLORS.Scholarship;

            return (
              <div
                key={opportunity.id}
                className="rounded-[28px] p-6 flex flex-col justify-between gap-5"
                style={{ backgroundColor: theme.bg }}
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <CategoryGlyph category={opportunity.category} size={22} />
                      <VerificationBadge status={opportunity.verification} />
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemove(opportunity.id)}
                      aria-label={`Remove ${opportunity.title}`}
                      className="w-7 h-7 rounded-full bg-white/80 hover:bg-white flex items-center justify-center text-[#383030] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div>
                    <h3 className="font-display text-xl font-semibold text-[#383030] leading-snug">
                      {opportunity.title}
                    </h3>
                    <p className="text-xs text-[#383030]/75 mt-1">
                      {opportunity.organizer}
                    </p>
                  </div>

                  {/* Big Numbers Band */}
                  <div className="rounded-[22px] bg-white p-4 grid grid-cols-2 gap-3">
                    <div>
                      <p className="font-display text-4xl font-semibold text-[#3658D3] leading-none">
                        {evaluation.matchScore}%
                      </p>
                      <p className="text-xs text-[#707070] mt-1">
                        Match (pot. {evaluation.potentialScore}%)
                      </p>
                    </div>
                    <div>
                      <p className="font-display text-4xl font-semibold text-[#383030] leading-none">
                        {daysLeft}d
                      </p>
                      <p className="text-xs text-[#707070] mt-1">
                        {formatDemoDate(opportunity.deadline, "d MMM yyyy")}
                      </p>
                    </div>
                  </div>

                  {/* Document Pills */}
                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-[#383030]">
                      Documents {evaluation.documentReadiness.readyCount}/
                      {evaluation.documentReadiness.totalCount} ready
                    </p>
                    <PillMeter
                      filled={evaluation.documentReadiness.readyCount}
                      total={evaluation.documentReadiness.totalCount}
                      fillColor={PALETTE.mint}
                      emptyColor="rgba(56,48,48,0.16)"
                      size="md"
                    />
                  </div>

                  {/* Remaining Gaps */}
                  <div className="space-y-1.5 pt-2 border-t border-[#383030]/10">
                    <p className="text-xs font-semibold text-[#383030]">
                      Still to resolve ({gaps.length})
                    </p>
                    {gaps.length === 0 ? (
                      <p className="text-xs text-[#383030]">
                        Every requirement is Met.
                      </p>
                    ) : (
                      <ul className="space-y-1.5 text-xs text-[#383030]">
                        {gaps.map((g) => (
                          <li
                            key={g.requirement.id}
                            className="flex items-start gap-2"
                          >
                            <StatusShape
                              status={g.status}
                              size={12}
                              className="mt-0.5"
                            />
                            <span>{g.requirement.label}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                <Link href={`/opportunities/${opportunity.id}`} onClick={onClose}>
                  <PillButton variant="dark" size="sm" className="w-full">
                    Open eligibility check →
                  </PillButton>
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </Modal>
  );
}
