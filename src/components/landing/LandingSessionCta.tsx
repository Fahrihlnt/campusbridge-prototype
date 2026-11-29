"use client";

import React from "react";
import { ArrowRight } from "lucide-react";
import { TransitionLink } from "@/components/transitions/TransitionLink";
import { PillButton } from "@/components/ui/PillButton";
import { useCampusBridgeStore } from "@/store/useCampusBridgeStore";
import { cn } from "@/lib/utils";

interface LandingSessionCtaProps {
  variant?: "nav" | "hero-band" | "text-link";
  className?: string;
}

/**
 * Hydration-safe landing CTA pill/link.
 * - Before store hydration: neutral placeholder pill (never flashes wrong text)
 * - hasProfile = false: "Start my profile" -> /onboarding
 * - hasProfile = true: "Go to dashboard" -> /dashboard
 */
export function LandingSessionCta({
  variant = "nav",
  className,
}: LandingSessionCtaProps) {
  const hasHydrated = useCampusBridgeStore((s) => s._hasHydrated);
  const hasProfile = useCampusBridgeStore((s) => s.hasProfile);

  if (!hasHydrated) {
    if (variant === "hero-band") {
      return (
        <span
          aria-hidden="true"
          className={cn(
            "inline-block h-[52px] w-[196px] rounded-full bg-white/25",
            className
          )}
        />
      );
    }
    if (variant === "text-link") {
      return (
        <span
          aria-hidden="true"
          className={cn(
            "inline-block h-4 w-28 rounded-full bg-[#E5DFD5]",
            className
          )}
        />
      );
    }
    return (
      <span
        aria-hidden="true"
        className={cn(
          "inline-block h-[40px] w-[148px] rounded-full bg-[#F6F0E5]",
          className
        )}
      />
    );
  }

  const href = hasProfile ? "/dashboard" : "/onboarding";
  const label = hasProfile ? "Go to dashboard" : "Start my profile";

  if (variant === "text-link") {
    return (
      <TransitionLink
        href={href}
        className={cn(
          "cb-link text-[#3658D3] font-medium inline-flex items-center gap-1",
          className
        )}
      >
        {label}
      </TransitionLink>
    );
  }

  if (variant === "hero-band") {
    return (
      <TransitionLink href={href}>
        <PillButton
          variant="secondary"
          size="lg"
          className={cn(
            "bg-[#FFD37D] hover:bg-[#FFC655] text-[#383030] font-semibold",
            className
          )}
        >
          {label}
          <ArrowRight className="w-4 h-4" />
        </PillButton>
      </TransitionLink>
    );
  }

  return (
    <TransitionLink href={href}>
      <PillButton
        variant="primary"
        size="sm"
        className={cn("px-5 py-2.5 text-[14px]", className)}
      >
        {label}
      </PillButton>
    </TransitionLink>
  );
}
