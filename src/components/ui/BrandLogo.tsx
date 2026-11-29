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

export function BrandLogo({
  size = 28,
  showWordmark = true,
  className,
  wordmarkClassName,
  id,
  inverted = false,
}: BrandLogoProps) {
  const ink = inverted ? "#FFFFFF" : PALETTE.ink;
  const imgHeight = Math.round(size * 1.15);
  const imgWidth = Math.round(imgHeight * (240 / 332));

  return (
    <span
      id={id}
      className={cn("inline-flex items-center gap-2 select-none", className)}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo.png"
        alt=""
        aria-hidden="true"
        width={imgWidth}
        height={imgHeight}
        className="shrink-0 object-contain"
        style={{ height: imgHeight, width: imgWidth }}
      />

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
