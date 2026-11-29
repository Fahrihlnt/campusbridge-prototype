"use client";

import React, { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { X, RotateCcw, FastForward, Play, UserCheck } from "lucide-react";
import { useCampusBridgeStore } from "@/store/useCampusBridgeStore";
import { formatDemoDate } from "@/lib/clock";
import { cn } from "@/lib/utils";
import { PALETTE } from "@/components/ui/Shapes";

/**
 * Discreet Presenter Demo Controls (NOT part of the product UI).
 * Flat light charcoal/cream styling. Toggle with Alt+D or the small bottom-right pill.
 */
export function DemoControls() {
  const router = useRouter();
  const pathname = usePathname();

  const open = useCampusBridgeStore((s) => s.demoControlsOpen);
  const setOpen = useCampusBridgeStore((s) => s.setDemoControlsOpen);
  const hasProfile = useCampusBridgeStore((s) => s.hasProfile);
  const currentDate = useCampusBridgeStore((s) => s.currentDate);
  const student = useCampusBridgeStore((s) => s.student);
  const documents = useCampusBridgeStore((s) => s.documents);
  const tutorialsEnabled = useCampusBridgeStore((s) => s.tutorialsEnabled);

  const loadDemoProfile = useCampusBridgeStore((s) => s.loadDemoProfile);
  const advanceClock = useCampusBridgeStore((s) => s.advanceClock);
  const demoFillOrgExperience = useCampusBridgeStore(
    (s) => s.demoFillOrgExperience
  );
  const demoMarkAvailability = useCampusBridgeStore(
    (s) => s.demoMarkAvailability
  );
  const demoUploadRecommendationLetter = useCampusBridgeStore(
    (s) => s.demoUploadRecommendationLetter
  );
  const resetDemoData = useCampusBridgeStore((s) => s.resetDemoData);
  const setTutorialsEnabled = useCampusBridgeStore((s) => s.setTutorialsEnabled);
  const resetAllTours = useCampusBridgeStore((s) => s.resetAllTours);
  const startTour = useCampusBridgeStore((s) => s.startTour);

  const recDoc = documents.find((d) => d.id === "recommendation_letter");
  const orgFilled = student.organizationalExperienceMonths !== null;
  const availFilled = student.availabilityMonths !== null;
  const recUploaded = recDoc?.status === "ready";

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.key.toLowerCase() === "d") {
        e.preventDefault();
        setOpen(!useCampusBridgeStore.getState().demoControlsOpen);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [setOpen]);

  const handleReplayGlobalTour = () => {
    setTutorialsEnabled(true);
    setOpen(false);
    if (!hasProfile) {
      loadDemoProfile();
      setTimeout(() => startTour("global"), 1450);
      return;
    }
    if (pathname !== "/dashboard") {
      router.push("/dashboard");
      setTimeout(() => startTour("global"), 450);
    } else {
      startTour("global");
    }
  };

  return (
    <div className="fixed bottom-4 right-4 sm:right-6 z-40">
      {open && (
        <div
          className="mb-3 w-[320px] sm:w-[348px] rounded-[28px] bg-[#383030] text-white p-5"
          role="region"
          aria-label="Presenter Demo Controls"
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/15">
            <div>
              <p className="text-xs text-[#CFC7BE]">Presenter controls · Alt+D</p>
              <p className="font-display text-base font-semibold text-white">
                Demo controls
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close demo controls"
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Session Quick Action: Load demo profile (skip onboarding) */}
          <div className="mt-4">
            <button
              type="button"
              onClick={loadDemoProfile}
              className="w-full flex items-center justify-center gap-2 rounded-full bg-[#77C6B3] hover:bg-[#62B8A4] px-3.5 py-2 text-xs font-semibold text-[#383030] transition-colors cursor-pointer"
            >
              <UserCheck className="w-3.5 h-3.5" />
              Load demo profile (skip onboarding)
            </button>
          </div>

          {/* Demo Clock */}
          <div className="mt-4">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="text-[#CFC7BE]">Demo clock</span>
              <span className="font-semibold text-[#FFD37D]">
                {formatDemoDate(currentDate, "d MMM yyyy")}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => advanceClock(1)}
                className="flex items-center justify-center gap-1.5 rounded-full bg-[#70A2E1] hover:bg-[#3658D3] px-3 py-2 text-xs font-medium text-white transition-colors cursor-pointer"
              >
                <FastForward className="w-3.5 h-3.5" />
                +1 day
              </button>
              <button
                type="button"
                onClick={() => advanceClock(3)}
                className="flex items-center justify-center gap-1.5 rounded-full bg-[#FFD37D] hover:bg-[#FFC454] px-3 py-2 text-xs font-semibold text-[#383030] transition-colors cursor-pointer"
              >
                <FastForward className="w-3.5 h-3.5" />
                +3 days
              </button>
            </div>
          </div>

          {/* Quick-Fill Triggers */}
          <div className="mt-4 space-y-2">
            <p className="text-xs text-[#CFC7BE]">Quick-fill live triggers</p>
            <button
              type="button"
              onClick={demoFillOrgExperience}
              className={cn(
                "w-full flex items-center justify-between rounded-full px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer text-left",
                orgFilled
                  ? "bg-[#77C6B3] text-[#383030]"
                  : "bg-white/10 hover:bg-white/18 text-white"
              )}
            >
              <span>Fill organizational experience</span>
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{
                  backgroundColor: orgFilled ? PALETTE.ink : PALETTE.butter,
                }}
              />
            </button>

            <button
              type="button"
              onClick={demoMarkAvailability}
              className={cn(
                "w-full flex items-center justify-between rounded-full px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer text-left",
                availFilled
                  ? "bg-[#77C6B3] text-[#383030]"
                  : "bg-white/10 hover:bg-white/18 text-white"
              )}
            >
              <span>Mark availability (3 months)</span>
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{
                  backgroundColor: availFilled ? PALETTE.ink : PALETTE.butter,
                }}
              />
            </button>

            <button
              type="button"
              onClick={demoUploadRecommendationLetter}
              className={cn(
                "w-full flex items-center justify-between rounded-full px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer text-left",
                recUploaded
                  ? "bg-[#77C6B3] text-[#383030]"
                  : "bg-white/10 hover:bg-white/18 text-white"
              )}
            >
              <span>Upload recommendation letter</span>
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{
                  backgroundColor: recUploaded ? PALETTE.ink : PALETTE.vermilion,
                }}
              />
            </button>
          </div>

          {/* Tutorial Controls */}
          <div className="mt-4 pt-3.5 border-t border-white/15 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <div>
                <p className="font-medium text-white">Tutorials</p>
                <p className="text-[11px] text-[#CFC7BE]">
                  Auto-off when URL has ?tour=off
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={tutorialsEnabled}
                onClick={() => setTutorialsEnabled(!tutorialsEnabled)}
                className={cn(
                  "w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer",
                  tutorialsEnabled ? "bg-[#77C6B3]" : "bg-white/20"
                )}
              >
                <span
                  className={cn(
                    "block w-5 h-5 rounded-full bg-white transition-transform",
                    tutorialsEnabled ? "translate-x-5" : "translate-x-0"
                  )}
                />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={resetAllTours}
                className="rounded-full bg-white/10 hover:bg-white/18 px-3 py-2 text-xs font-medium text-white cursor-pointer"
              >
                Reset all tours
              </button>
              <button
                type="button"
                onClick={handleReplayGlobalTour}
                className="inline-flex items-center justify-center gap-1 rounded-full bg-white/10 hover:bg-white/18 px-3 py-2 text-xs font-medium text-white cursor-pointer"
              >
                <Play className="w-3 h-3" />
                Replay global tour
              </button>
            </div>
          </div>

          {/* Reset Demo Data */}
          <div className="mt-4 pt-3.5 border-t border-white/15">
            <button
              type="button"
              onClick={resetDemoData}
              className="w-full flex items-center justify-center gap-2 rounded-full bg-[#EC5212] hover:bg-[#D4470E] px-3 py-2 text-xs font-medium text-white transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset demo data (29 Nov 2026)
            </button>
          </div>
        </div>
      )}

      {/* Discreet Corner Pill */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        title="Presenter Demo Controls (Alt+D)"
        className={cn(
          "ml-auto flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer",
          open
            ? "bg-[#383030] text-white"
            : "bg-[#383030]/85 hover:bg-[#383030] text-[#FDFAF5]"
        )}
      >
        <span className="w-2 h-2 rounded-full bg-[#FFD37D]" aria-hidden="true" />
        <span>Demo</span>
        <span className="text-[#CFC7BE]">
          {formatDemoDate(currentDate, "d MMM")}
        </span>
      </button>
    </div>
  );
}
