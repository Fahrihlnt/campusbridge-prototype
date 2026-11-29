"use client";

import React from "react";
import { cn } from "@/lib/utils";
import {
  DocumentStatusShape,
  PALETTE,
  StatusShape,
} from "@/components/ui/Shapes";
import {
  DocumentStatus,
  EligibilityStatus,
  VerificationStatus,
} from "@/types";

export function StatusBadge({
  status,
  label,
  size = "md",
  className,
}: {
  status: EligibilityStatus | "planned";
  label?: string;
  size?: "sm" | "md";
  className?: string;
}) {
  const defaults: Record<EligibilityStatus | "planned", string> = {
    met: "Met",
    unmet: "Unmet",
    unverified: "Unverified",
    planned: "Planned",
  };

  const bg: Record<EligibilityStatus | "planned", string> = {
    met: "bg-[#E7F5F0] text-[#383030]",
    unmet: "bg-[#FCE5DC] text-[#383030]",
    unverified: "bg-[#FFF2D4] text-[#383030]",
    planned: "bg-[#FDFAF5] text-[#383030] border-[1.5px] border-dashed border-[#383030]",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full font-medium whitespace-nowrap",
        size === "sm" ? "px-2.5 py-1 text-xs" : "px-3.5 py-1.5 text-[13px]",
        bg[status],
        className
      )}
    >
      <StatusShape status={status} size={size === "sm" ? 12 : 14} />
      <span>{label ?? defaults[status]}</span>
    </span>
  );
}

export function DocumentStatusBadge({
  status,
  className,
}: {
  status: DocumentStatus;
  className?: string;
}) {
  const cfg: Record<DocumentStatus, { label: string; style: string }> = {
    ready: { label: "Ready", style: "bg-[#E7F5F0] text-[#383030]" },
    draft: { label: "Draft", style: "bg-[#FFF2D4] text-[#383030]" },
    missing: { label: "Missing", style: "bg-[#FCE5DC] text-[#383030]" },
    needs_update: {
      label: "Needs update",
      style: "bg-[#FCE5DC] text-[#EC5212]",
    },
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap",
        cfg[status].style,
        className
      )}
    >
      <DocumentStatusShape status={status} size={13} />
      <span>{cfg[status].label}</span>
    </span>
  );
}

export function VerificationBadge({
  status,
  className,
}: {
  status: VerificationStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap",
        status === "verified"
          ? "bg-[#E7F5F0] text-[#383030]"
          : "bg-[#FFF2D4] text-[#383030]",
        className
      )}
    >
      <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        {status === "verified" ? (
          <>
            <circle cx="8" cy="8" r="7" fill={PALETTE.mint} />
            <path
              d="M5 8.2 L7.1 10.3 L11.2 6"
              stroke={PALETTE.ink}
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        ) : (
          <path
            d="M 1.5 11.5 A 6.5 6.5 0 0 1 14.5 11.5 Z"
            fill={PALETTE.butter}
            stroke={PALETTE.ink}
            strokeWidth="1.2"
          />
        )}
      </svg>
      <span>{status === "verified" ? "Verified source" : "Unverified listing"}</span>
    </span>
  );
}

export function AmbiguousFlag({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full bg-[#FFF2D4] px-3 py-1 text-xs font-medium text-[#383030]",
        className
      )}
      title="Organizer wording is ambiguous; clarify or confirm details"
    >
      <span className="w-2.5 h-2.5 rounded-full border-[1.5px] border-[#383030] bg-[#FFD37D] shrink-0" />
      <span>Unclear wording</span>
    </span>
  );
}

export function DeadlinePill({
  daysLeft,
  className,
}: {
  daysLeft: number;
  className?: string;
}) {
  let bg = "bg-[#F6F0E5] text-[#383030]";
  let dot: string = PALETTE.cobalt;
  let text = `${daysLeft} days left`;

  if (daysLeft < 0) {
    bg = "bg-[#F6F0E5] text-[#707070]";
    dot = PALETTE.quiet;
    text = `Closed ${Math.abs(daysLeft)}d ago`;
  } else if (daysLeft === 0) {
    bg = "bg-[#EC5212] text-white";
    dot = "#FFFFFF";
    text = "Closes today";
  } else if (daysLeft === 1) {
    bg = "bg-[#FCE5DC] text-[#383030]";
    dot = PALETTE.vermilion;
    text = "Tomorrow (D-1)";
  } else if (daysLeft <= 3) {
    bg = "bg-[#FCE5DC] text-[#383030]";
    dot = PALETTE.vermilion;
    text = `${daysLeft} days left (D-${daysLeft})`;
  } else if (daysLeft <= 7) {
    bg = "bg-[#FFF2D4] text-[#383030]";
    dot = PALETTE.vermilion;
    text = `${daysLeft} days left`;
  }

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap",
        bg,
        className
      )}
    >
      <span
        className="w-2 h-2 rounded-full shrink-0"
        style={{ backgroundColor: dot }}
        aria-hidden="true"
      />
      <span>{text}</span>
    </span>
  );
}

export function CategoryPill({
  category,
  className,
}: {
  category: string;
  className?: string;
}) {
  const styles: Record<string, string> = {
    Scholarship: "bg-[#FFF0CC] text-[#383030]",
    Internship: "bg-[#D9F0EA] text-[#383030]",
    Competition: "bg-[#FFE2D4] text-[#383030]",
    Exchange: "bg-[#DCE8FA] text-[#383030]",
    Leadership: "bg-[#FFDAD6] text-[#383030]",
    Hackathon: "bg-[#E2ECFC] text-[#383030]",
    Incubator: "bg-[#F6F0E5] text-[#383030]",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium",
        styles[category] ?? "bg-[#F6F0E5] text-[#383030]",
        className
      )}
    >
      {category}
    </span>
  );
}
