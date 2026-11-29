"use client";

import React, { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useCampusBridgeStore } from "@/store/useCampusBridgeStore";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { playSignatureEntryTransition } from "@/animations/entryTransition";
import { PALETTE } from "@/components/ui/Shapes";

const ENTRY_TILES = [
  { bg: PALETTE.cobalt, radius: "999px" },
  { bg: PALETTE.mint, radius: "50%" },
  { bg: PALETTE.vermilion, radius: "0 999px 999px 0" },
  { bg: PALETTE.sky, radius: "999px 0 0 0" },
  { bg: PALETTE.butter, radius: "999px 999px 0 0" },
  { bg: PALETTE.blush, radius: "999px" },
  { bg: PALETTE.peach, radius: "14px" },
  { bg: PALETTE.cobalt, radius: "50%" },
  { bg: PALETTE.mint, radius: "0 0 999px 999px" },
  { bg: PALETTE.coral, radius: "999px" },
  { bg: PALETTE.butter, radius: "50%" },
  { bg: PALETTE.vermilion, radius: "14px" },
];

/**
 * Signature Landing -> App Entry Transition:
 * Geometric 3x4 tile grid assembles in center over flat charcoal curtain,
 * then shrinks and travels directly into #navbar-brand-logo.
 */
export function NodeTransitionOverlay() {
  const router = useRouter();
  const reducedMotion = useReducedMotion();
  const nodeTransition = useCampusBridgeStore((s) => s.nodeTransition);
  const clearNodeTransition = useCampusBridgeStore((s) => s.clearNodeTransition);

  const overlayRef = useRef<HTMLDivElement | null>(null);
  const gridWrapRef = useRef<HTMLDivElement | null>(null);
  const captionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!nodeTransition.active || !nodeTransition.targetPath) return;
    const targetPath = nodeTransition.targetPath;
    const shouldReplace = Boolean(nodeTransition.replace);
    const go = () => {
      if (shouldReplace) {
        router.replace(targetPath);
      } else {
        router.push(targetPath);
      }
    };

    if (!overlayRef.current || !gridWrapRef.current || !captionRef.current) {
      go();
      clearNodeTransition();
      return;
    }

    const tl = playSignatureEntryTransition({
      overlay: overlayRef.current,
      gridWrap: gridWrapRef.current,
      caption: captionRef.current,
      reducedMotion,
      onNavigate: go,
      onComplete: () => clearNodeTransition(),
    });

    return () => {
      tl?.kill();
    };
  }, [
    nodeTransition.active,
    nodeTransition.targetPath,
    nodeTransition.replace,
    reducedMotion,
    router,
    clearNodeTransition,
  ]);

  if (!nodeTransition.active) return null;

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[100] bg-[#383030] flex flex-col items-center justify-center overflow-hidden"
      aria-live="assertive"
      aria-label={nodeTransition.message}
    >
      {/* Assembling 3x4 Geometric Tile Grid */}
      <div
        ref={gridWrapRef}
        className="grid grid-cols-3 gap-2.5 p-3 rounded-[28px] bg-[#FDFAF5]"
      >
        {ENTRY_TILES.map((t, i) => (
          <div
            key={i}
            className="cb-entry-tile w-14 h-14 sm:w-16 sm:h-16"
            style={{
              backgroundColor: t.bg,
              borderRadius: t.radius,
            }}
          />
        ))}
      </div>

      <div ref={captionRef} className="mt-7 text-center px-6">
        <p className="font-display text-2xl sm:text-3xl font-semibold text-white tracking-[-0.02em]">
          {nodeTransition.message}
        </p>
        <p className="text-sm text-[#CFC7BE] mt-1.5">
          Checking 12 opportunities against Raka Pratama&apos;s profile
        </p>
      </div>
    </div>
  );
}
