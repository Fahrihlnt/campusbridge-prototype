"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { PALETTE } from "./Shapes";

interface BrandLogoProps {
  size?: number;
  showWordmark?: boolean;
  className?: string;
  wordmarkClassName?: string;
  id?: string;
  inverted?: boolean;
}

/**
 * Flat Nod-style geometric wordmark "campusbridge" with a simple
 * circle node sitting on a half-circle arch. No shadows, no gradients.
 */
export function BrandLogo({
  size = 28,
  showWordmark = true,
  className,
  wordmarkClassName,
  id,
  inverted = false,
}: BrandLogoProps) {
  const ink = inverted ? "#FFFFFF" : PALETTE.ink;

  return (
    <span
      id={id}
      className={cn("inline-flex items-center gap-2 select-none", className)}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Flat half-circle arch */}
        <path d="M 4 29 A 14 14 0 0 1 32 29 Z" fill={PALETTE.vermilion} />
        {/* Inner cut-out arch */}
        <path
          d="M 11 29 A 7 7 0 0 1 25 29 Z"
          fill={inverted ? PALETTE.ink : PALETTE.cream}
        />
        {/* Sitting circle node */}
        <circle cx="18" cy="10" r="6" fill={PALETTE.cobalt} />
        <circle
          cx="18"
          cy="10"
          r="2.4"
          fill={PALETTE.white}
        />
      </svg>

      {showWordmark && (
        <span
          className={cn(
            "font-display font-bold tracking-[-0.03em] text-[21px] leading-none",
            wordmarkClassName
          )}
          style={{ color: ink }}
        >
          campusbridge
        </span>
      )}
    </span>
  );
}
