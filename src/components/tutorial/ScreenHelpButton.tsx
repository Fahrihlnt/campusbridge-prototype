"use client";

import React, { useEffect } from "react";
import { useCampusBridgeStore } from "@/store/useCampusBridgeStore";
import { PALETTE } from "@/components/ui/Shapes";
import { cn } from "@/lib/utils";

/**
 * Circular flat "?" button placed in every screen header.
 * Opens Layer 2 ("How this works" looping mini-animation drawer), from which
 * the user can also launch Layer 1 (the interactive spotlight tour).
 */
export function ScreenHelpButton({
  screenId,
  className,
}: {
  screenId: string;
  className?: string;
}) {
  const openHowItWorks = useCampusBridgeStore((s) => s.openHowItWorks);

  return (
    <button
      type="button"
      onClick={() => openHowItWorks(screenId)}
      title="How this screen works & interactive tour"
      aria-label="How this screen works"
      className={cn(
        "w-10 h-10 rounded-full bg-[#F6F0E5] hover:bg-[#FFD37D] text-[#383030] font-display font-semibold text-base inline-flex items-center justify-center transition-colors cursor-pointer shrink-0",
        className
      )}
    >
      ?
    </button>
  );
}

/**
 * Auto-launches a screen's Layer 1 tour once on first visit if:
 * - tutorialsEnabled is true
 * - URL does NOT include ?tour=off
 * - user has not yet seen this tourId
 * - no entry transition is currently active
 */
export function ScreenTourTrigger({ tourId }: { tourId: string }) {
  const tutorialsEnabled = useCampusBridgeStore((s) => s.tutorialsEnabled);
  const seenTours = useCampusBridgeStore((s) => s.seenTours);
  const activeTourId = useCampusBridgeStore((s) => s.activeTourId);
  const nodeTransitionActive = useCampusBridgeStore(
    (s) => s.nodeTransition.active
  );
  const startTour = useCampusBridgeStore((s) => s.startTour);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("tour") === "off") return;
    if (!tutorialsEnabled || seenTours[tourId] || activeTourId || nodeTransitionActive) {
      return;
    }

    const timer = setTimeout(() => {
      const state = useCampusBridgeStore.getState();
      if (
        state.tutorialsEnabled &&
        !state.seenTours[tourId] &&
        !state.activeTourId &&
        !state.nodeTransition.active
      ) {
        startTour(tourId);
      }
    }, 650);

    return () => clearTimeout(timer);
  }, [tourId, tutorialsEnabled, seenTours, activeTourId, nodeTransitionActive, startTour]);

  return null;
}

/**
 * Layer 3: Small pulsing geometric shape hint (tiny circle on a stem line)
 * dismissed after first interaction.
 */
export function ContextualHint({
  hintId,
  label,
  color = PALETTE.cobalt,
  className,
}: {
  hintId: string;
  label: string;
  color?: string;
  className?: string;
}) {
  const tutorialsEnabled = useCampusBridgeStore((s) => s.tutorialsEnabled);
  const dismissedHints = useCampusBridgeStore((s) => s.dismissedHints);
  const dismissHint = useCampusBridgeStore((s) => s.dismissHint);

  if (!tutorialsEnabled || dismissedHints[hintId]) return null;

  return (
    <button
      type="button"
      onClick={() => dismissHint(hintId)}
      title="Dismiss hint"
      className={cn(
        "inline-flex items-center gap-2 rounded-full bg-[#FDFAF5] border border-[#E5DFD5] px-3 py-1 text-xs font-medium text-[#383030] hover:bg-[#F6F0E5] transition-colors cursor-pointer",
        className
      )}
    >
      <svg width="20" height="12" viewBox="0 0 20 12" fill="none" aria-hidden="true">
        <line x1="6" y1="6" x2="18" y2="6" stroke={PALETTE.ink} strokeWidth="1.5" />
        <circle cx="5" cy="6" r="4" fill={color} className="animate-pulse" />
        <circle cx="17" cy="6" r="2.2" fill="#FFFFFF" stroke={PALETTE.ink} strokeWidth="1.3" />
      </svg>
      <span>{label}</span>
    </button>
  );
}
