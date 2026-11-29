"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface ProgressBarProps {
  value: number;
  className?: string;
  barClassName?: string;
  height?: "sm" | "md" | "lg";
  color?: "gradient" | "green" | "blue" | "yellow" | "red";
  ariaLabel?: string;
}

/**
 * Flat solid progress track — zero gradients.
 */
export function ProgressBar({
  value,
  className,
  barClassName,
  height = "md",
  color = "green",
  ariaLabel = "Progress",
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));

  const heightClass = {
    sm: "h-2",
    md: "h-2.5",
    lg: "h-3.5",
  }[height];

  const colorClass = {
    gradient: "bg-[#3658D3]",
    green: "bg-[#77C6B3]",
    blue: "bg-[#3658D3]",
    yellow: "bg-[#FFD37D]",
    red: "bg-[#EC5212]",
  }[color];

  return (
    <div
      className={cn(
        "w-full overflow-hidden rounded-full bg-[#F6F0E5]",
        heightClass,
        className
      )}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={ariaLabel}
    >
      <div
        className={cn(
          "h-full rounded-full transition-all duration-500 ease-out",
          colorClass,
          barClassName
        )}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
