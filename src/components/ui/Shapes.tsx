"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { DocumentStatus, EligibilityStatus, OpportunityCategory } from "@/types";

/**
 * Exact Nod-sampled flat color constants for SVG geometry.
 */
export const PALETTE = {
  cream: "#FDFAF5",
  creamDeep: "#F6F0E5",
  white: "#FFFFFF",
  ink: "#383030",
  inkDeep: "#231D1D",
  muted: "#707070",
  quiet: "#9E9D9C",
  hairline: "#E5DFD5",
  cobalt: "#3658D3",
  sky: "#70A2E1",
  vermilion: "#EC5212",
  mint: "#77C6B3",
  butter: "#FFD37D",
  blush: "#FFBABA",
  peach: "#FFA37C",
  coral: "#FF8787",
  framePink: "#FFDAD6",
  frameMint: "#D9F0EA",
  frameButter: "#FFF0CC",
  frameSky: "#DCE8FA",
  framePeach: "#FFE2D4",
  frameCoral: "#FFE0DE",
  frameStone: "#EDE8DF",
} as const;

export const CATEGORY_COLORS: Record<
  string,
  { bg: string; shape: string; text: string; pillFill: string }
> = {
  Scholarship: {
    bg: "#FFE8BA",
    shape: "#FFD37D",
    text: "#383030",
    pillFill: "#3658D3",
  },
  Internship: {
    bg: "#D8EFE8",
    shape: "#77C6B3",
    text: "#383030",
    pillFill: "#383030",
  },
  Competition: {
    bg: "#FFDCD0",
    shape: "#FFA37C",
    text: "#383030",
    pillFill: "#EC5212",
  },
  Exchange: {
    bg: "#DCE8FA",
    shape: "#70A2E1",
    text: "#383030",
    pillFill: "#3658D3",
  },
  Leadership: {
    bg: "#FFDAD6",
    shape: "#FFBABA",
    text: "#383030",
    pillFill: "#EC5212",
  },
  Hackathon: {
    bg: "#E3ECFA",
    shape: "#3658D3",
    text: "#383030",
    pillFill: "#3658D3",
  },
  Incubator: {
    bg: "#F6F0E5",
    shape: "#FF8787",
    text: "#383030",
    pillFill: "#383030",
  },
};

/**
 * Status system uses SHAPES + flat color (never color alone):
 * - Met = filled mint circle
 * - Unmet = filled vermilion triangle
 * - Unverified = filled butter yellow half circle
 * - Planned = outlined circle with dashed charcoal stroke
 */
export function StatusShape({
  status,
  size = 16,
  className,
}: {
  status: EligibilityStatus | "planned";
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      {status === "met" && (
        <circle cx="10" cy="10" r="8" fill={PALETTE.mint} />
      )}
      {status === "unmet" && (
        <polygon points="10,2.5 18,17 2,17" fill={PALETTE.vermilion} />
      )}
      {status === "unverified" && (
        <path
          d="M 2 14 A 8 8 0 0 1 18 14 Z"
          fill={PALETTE.butter}
          stroke={PALETTE.ink}
          strokeWidth="1.2"
        />
      )}
      {status === "planned" && (
        <circle
          cx="10"
          cy="10"
          r="7.5"
          fill="none"
          stroke={PALETTE.ink}
          strokeWidth="1.8"
          strokeDasharray="3.2 2.4"
        />
      )}
    </svg>
  );
}

export function DocumentStatusShape({
  status,
  size = 16,
  className,
}: {
  status: DocumentStatus;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      {status === "ready" && (
        <circle cx="10" cy="10" r="8" fill={PALETTE.mint} />
      )}
      {status === "draft" && (
        <path
          d="M 2 14 A 8 8 0 0 1 18 14 Z"
          fill={PALETTE.butter}
          stroke={PALETTE.ink}
          strokeWidth="1.2"
        />
      )}
      {status === "missing" && (
        <polygon points="10,2.5 18,17 2,17" fill={PALETTE.vermilion} />
      )}
      {status === "needs_update" && (
        <>
          <circle
            cx="10"
            cy="10"
            r="7.5"
            fill="none"
            stroke={PALETTE.vermilion}
            strokeWidth="2"
          />
          <circle cx="10" cy="10" r="3.5" fill={PALETTE.vermilion} />
        </>
      )}
    </svg>
  );
}

/**
 * Custom flat geometric SVG category glyphs:
 * - Scholarship = half circle on a stem with node
 * - Internship = rounded square
 * - Competition = triangle
 * - Exchange = two overlapping circles
 * - Leadership = quarter circle flag on stem
 * - Hackathon = pill + dot
 * - Incubator = half circle + dot
 */
export function CategoryGlyph({
  category,
  size = 24,
  className,
}: {
  category: OpportunityCategory | string;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      {category === "Scholarship" && (
        <>
          <path d="M 4 14 A 10 10 0 0 1 24 14 Z" fill={PALETTE.cobalt} />
          <line
            x1="14"
            y1="14"
            x2="14"
            y2="25"
            stroke={PALETTE.ink}
            strokeWidth="1.8"
          />
          <circle
            cx="14"
            cy="14"
            r="2.6"
            fill={PALETTE.white}
            stroke={PALETTE.ink}
            strokeWidth="1.6"
          />
        </>
      )}

      {category === "Internship" && (
        <rect
          x="4"
          y="4"
          width="20"
          height="20"
          rx="6"
          fill={PALETTE.mint}
        />
      )}

      {category === "Competition" && (
        <polygon points="14,3 25,24 3,24" fill={PALETTE.vermilion} />
      )}

      {category === "Exchange" && (
        <>
          <circle cx="10.5" cy="14" r="7.5" fill={PALETTE.sky} />
          <circle
            cx="17.5"
            cy="14"
            r="7.5"
            fill={PALETTE.cobalt}
            fillOpacity="0.88"
          />
        </>
      )}

      {category === "Leadership" && (
        <>
          <line
            x1="8"
            y1="4"
            x2="8"
            y2="25"
            stroke={PALETTE.ink}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path d="M 8 4 A 13 13 0 0 1 21 17 L 8 17 Z" fill={PALETTE.coral} />
          <circle
            cx="8"
            cy="17"
            r="2.4"
            fill={PALETTE.white}
            stroke={PALETTE.ink}
            strokeWidth="1.5"
          />
        </>
      )}

      {category === "Hackathon" && (
        <>
          <rect
            x="3"
            y="8"
            width="16"
            height="12"
            rx="6"
            fill={PALETTE.butter}
          />
          <circle cx="22.5" cy="14" r="3.5" fill={PALETTE.vermilion} />
        </>
      )}

      {category === "Incubator" && (
        <>
          <path d="M 4 21 A 10 10 0 0 1 24 21 Z" fill={PALETTE.peach} />
          <circle cx="14" cy="8" r="4" fill={PALETTE.ink} />
        </>
      )}

      {![
        "Scholarship",
        "Internship",
        "Competition",
        "Exchange",
        "Leadership",
        "Hackathon",
        "Incubator",
      ].includes(category) && (
        <circle cx="14" cy="14" r="9" fill={PALETTE.sky} />
      )}
    </svg>
  );
}

/**
 * Thin charcoal divider line with hollow circle node ends (the Nod stem motif).
 */
export function NodeDivider({
  className,
  showRightNode = true,
}: {
  className?: string;
  showRightNode?: boolean;
}) {
  return (
    <div
      className={cn("w-full flex items-center", className)}
      aria-hidden="true"
    >
      <span className="w-2.5 h-2.5 rounded-full border-[1.75px] border-[#383030] bg-white shrink-0" />
      <span className="flex-1 h-[1.5px] bg-[#383030]/25" />
      {showRightNode && (
        <span className="w-2.5 h-2.5 rounded-full border-[1.75px] border-[#383030] bg-white shrink-0" />
      )}
    </div>
  );
}

/**
 * Flat pill meter replacing generic SaaS progress bars.
 */
export function PillMeter({
  filled,
  total,
  fillColor = PALETTE.mint,
  emptyColor = "#E5DFD5",
  size = "md",
  ariaLabel,
  className,
}: {
  filled: number;
  total: number;
  fillColor?: string;
  emptyColor?: string;
  size?: "sm" | "md" | "lg";
  ariaLabel?: string;
  className?: string;
}) {
  const safeTotal = Math.max(1, Math.min(12, total));
  const safeFilled = Math.max(0, Math.min(safeTotal, filled));
  const dims =
    size === "sm"
      ? "h-2 w-5"
      : size === "lg"
        ? "h-3.5 w-8"
        : "h-2.5 w-6";

  return (
    <div
      className={cn("inline-flex items-center gap-1.5 flex-wrap", className)}
      role="progressbar"
      aria-valuenow={safeFilled}
      aria-valuemin={0}
      aria-valuemax={safeTotal}
      aria-label={ariaLabel ?? `${safeFilled} of ${safeTotal} complete`}
    >
      {Array.from({ length: safeTotal }).map((_, idx) => {
        const isFilled = idx < safeFilled;
        return (
          <span
            key={idx}
            className={cn(
              "rounded-full transition-colors duration-300",
              dims
            )}
            style={{
              backgroundColor: isFilled ? fillColor : emptyColor,
            }}
          />
        );
      })}
    </div>
  );
}

/**
 * Lonely geometric figure perched on a curved stem with hollow node for empty / error states.
 */
export function EmptyStateFigure({
  variant = "half-circle",
}: {
  variant?: "half-circle" | "triangle" | "circle";
}) {
  return (
    <svg
      width="112"
      height="112"
      viewBox="0 0 112 112"
      fill="none"
      aria-hidden="true"
      className="mx-auto"
    >
      {/* Curved charcoal stem */}
      <path
        d="M 56 60 Q 48 84 60 106"
        stroke={PALETTE.ink}
        strokeWidth="2"
        strokeLinecap="round"
      />
      {variant === "half-circle" && (
        <path d="M 24 58 A 32 32 0 0 1 88 58 Z" fill={PALETTE.butter} />
      )}
      {variant === "triangle" && (
        <polygon points="56,16 88,60 24,60" fill={PALETTE.peach} />
      )}
      {variant === "circle" && (
        <circle cx="56" cy="40" r="24" fill={PALETTE.mint} />
      )}
      {/* Hollow node at underside */}
      <circle
        cx="56"
        cy="60"
        r="4.5"
        fill={PALETTE.white}
        stroke={PALETTE.ink}
        strokeWidth="2"
      />
      {/* Tiny floating helper dot */}
      <circle cx="88" cy="24" r="5" fill={PALETTE.cobalt} />
    </svg>
  );
}
