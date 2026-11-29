"use client";

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { useCampusBridgeStore } from "@/store/useCampusBridgeStore";
import { SCREEN_GUIDES, TourStep } from "@/data/tours";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import {
  animateSpotlightCutout,
  SpotlightRect,
} from "@/animations/tutorialTimelines";
import { PALETTE } from "@/components/ui/Shapes";
import { PillButton } from "@/components/ui/PillButton";

function StepShapeBadge({
  shape,
  color,
  size = 18,
}: {
  shape: TourStep["shape"];
  color: string;
  size?: number;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      {shape === "circle" && <circle cx="10" cy="10" r="8" fill={color} />}
      {shape === "half" && <path d="M 2 14 A 8 8 0 0 1 18 14 Z" fill={color} />}
      {shape === "triangle" && <polygon points="10,2 18,17 2,17" fill={color} />}
      {shape === "square" && <rect x="3" y="3" width="14" height="14" rx="4" fill={color} />}
      {shape === "pill" && <rect x="2" y="5" width="16" height="10" rx="5" fill={color} />}
    </svg>
  );
}

/**
 * Layer 1: Custom GSAP Guided Spotlight Tour Overlay.
 * Charcoal 55% overlay with animated SVG rounded cutout, thin charcoal stem + hollow node connector,
 * flat white callout (zero shadow), interactive step listeners, keyboard & focus trap.
 */
export function TourEngine() {
  const reducedMotion = useReducedMotion();

  const activeTourId = useCampusBridgeStore((s) => s.activeTourId);
  const activeTourStep = useCampusBridgeStore((s) => s.activeTourStep);
  const nextTourStep = useCampusBridgeStore((s) => s.nextTourStep);
  const prevTourStep = useCampusBridgeStore((s) => s.prevTourStep);
  const closeTour = useCampusBridgeStore((s) => s.closeTour);

  const guide = activeTourId ? SCREEN_GUIDES[activeTourId] : null;
  const step = guide ? guide.steps[activeTourStep] ?? guide.steps[0] : null;

  const [viewport, setViewport] = useState({ w: 1280, h: 800 });
  const [spotRect, setSpotRect] = useState<SpotlightRect>({
    x: 400,
    y: 220,
    width: 320,
    height: 120,
    rx: 24,
  });
  const [calloutPos, setCalloutPos] = useState({ left: 400, top: 380, docked: false });
  const [connectorD, setConnectorD] = useState("M 560 380 L 560 340");
  const [nodePoint, setNodePoint] = useState({ x: 560, y: 340 });
  const [interactiveSuccess, setInteractiveSuccess] = useState(false);

  const maskRectRef = useRef<SVGRectElement | null>(null);
  const pulseRectRef = useRef<SVGRectElement | null>(null);
  const connectorPathRef = useRef<SVGPathElement | null>(null);
  const connectorNodeRef = useRef<SVGCircleElement | null>(null);
  const calloutRef = useRef<HTMLDivElement | null>(null);

  const measureAndPosition = useCallback(() => {
    if (!step || typeof window === "undefined") return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    setViewport({ w: vw, h: vh });

    const el = document.querySelector<HTMLElement>(
      `[data-tour="${step.target}"]`
    );

    let targetRect: SpotlightRect;
    if (el) {
      const r = el.getBoundingClientRect();
      const pad = 10;
      targetRect = {
        x: Math.max(8, r.left - pad),
        y: Math.max(8, r.top - pad),
        width: Math.min(vw - 16, r.width + pad * 2),
        height: Math.min(vh - 16, r.height + pad * 2),
        rx: 24,
      };
    } else {
      targetRect = {
        x: vw / 2 - 140,
        y: vh / 2 - 60,
        width: 280,
        height: 120,
        rx: 24,
      };
    }

    setSpotRect(targetRect);

    const isMobile = vw < 768;
    const calloutW = isMobile ? vw - 24 : 360;
    const calloutH = 225;

    if (isMobile) {
      const left = 12;
      const top = vh - calloutH - 12;
      setCalloutPos({ left, top, docked: true });
      const startX = vw / 2;
      const startY = top;
      const endX = targetRect.x + targetRect.width / 2;
      const endY = targetRect.y + targetRect.height;
      setConnectorD(
        `M ${startX} ${startY} Q ${(startX + endX) / 2} ${(startY + endY) / 2}, ${endX} ${endY}`
      );
      setNodePoint({ x: endX, y: endY });
      return;
    }

    // Place callout below target if room, else above, else right/left
    const spaceBelow = vh - (targetRect.y + targetRect.height);
    const spaceAbove = targetRect.y;
    let left = Math.max(
      20,
      Math.min(
        vw - calloutW - 20,
        targetRect.x + targetRect.width / 2 - calloutW / 2
      )
    );
    let top: number;
    let startX: number;
    let startY: number;
    let endX = targetRect.x + targetRect.width / 2;
    let endY: number;

    if (spaceBelow >= calloutH + 46) {
      top = targetRect.y + targetRect.height + 36;
      startX = left + calloutW / 2;
      startY = top;
      endY = targetRect.y + targetRect.height;
    } else if (spaceAbove >= calloutH + 46) {
      top = targetRect.y - calloutH - 36;
      startX = left + calloutW / 2;
      startY = top + calloutH;
      endY = targetRect.y;
    } else {
      top = Math.max(24, Math.min(vh - calloutH - 24, targetRect.y));
      if (targetRect.x + targetRect.width + calloutW + 48 < vw) {
        left = targetRect.x + targetRect.width + 36;
        startX = left;
        startY = top + 60;
        endX = targetRect.x + targetRect.width;
        endY = targetRect.y + Math.min(60, targetRect.height / 2);
      } else {
        left = Math.max(20, targetRect.x - calloutW - 36);
        startX = left + calloutW;
        startY = top + 60;
        endX = targetRect.x;
        endY = targetRect.y + Math.min(60, targetRect.height / 2);
      }
    }

    setCalloutPos({ left, top, docked: false });
    const midX = (startX + endX) / 2 + 12;
    const midY = (startY + endY) / 2;
    setConnectorD(`M ${startX} ${startY} Q ${midX} ${midY}, ${endX} ${endY}`);
    setNodePoint({ x: endX, y: endY });
  }, [step]);

  // Scroll target into view smoothly & measure on step change
  useLayoutEffect(() => {
    if (!step) return;
    setInteractiveSuccess(false);
    const el = document.querySelector<HTMLElement>(
      `[data-tour="${step.target}"]`
    );
    if (el) {
      el.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "center",
      });
    }
    const t1 = setTimeout(() => {
      measureAndPosition();
    }, 180);

    window.addEventListener("resize", measureAndPosition);
    window.addEventListener("scroll", measureAndPosition, true);
    return () => {
      clearTimeout(t1);
      window.removeEventListener("resize", measureAndPosition);
      window.removeEventListener("scroll", measureAndPosition, true);
    };
  }, [step, reducedMotion, measureAndPosition]);

  // Run GSAP spotlight + stem connector + callout entrance whenever rect updates
  useEffect(() => {
    if (!step) return;
    const tl = animateSpotlightCutout(
      maskRectRef.current,
      pulseRectRef.current,
      connectorPathRef.current,
      connectorNodeRef.current,
      calloutRef.current,
      spotRect,
      reducedMotion
    );
    return () => {
      tl.kill();
    };
  }, [spotRect, step, reducedMotion]);

  // Interactive step listener: advances with a mint check flash when user interacts with target
  useEffect(() => {
    if (!step?.interactive || !guide) return;
    const el = document.querySelector<HTMLElement>(
      `[data-tour="${step.target}"]`
    );
    if (!el) return;

    const onAction = () => {
      setInteractiveSuccess(true);
      setTimeout(() => {
        nextTourStep(guide.steps.length);
      }, 480);
    };

    el.addEventListener("click", onAction, { capture: true, once: true });
    return () => {
      el.removeEventListener("click", onAction, { capture: true });
    };
  }, [step, guide, nextTourStep]);

  // Keyboard navigation + focus trap inside callout
  useEffect(() => {
    if (!guide || !step) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeTour(true);
      } else if (e.key === "ArrowRight" || e.key === "Enter") {
        if (document.activeElement?.tagName === "BUTTON") return;
        e.preventDefault();
        nextTourStep(guide.steps.length);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        prevTourStep();
      } else if (e.key === "Tab" && calloutRef.current) {
        const focusables = calloutRef.current.querySelectorAll<HTMLElement>(
          "button, [href], [tabindex]:not([tabindex='-1'])"
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    calloutRef.current?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [guide, step, closeTour, nextTourStep, prevTourStep]);

  if (!guide || !step) return null;

  const totalSteps = guide.steps.length;
  const isLast = activeTourStep === totalSteps - 1;

  return (
    <div
      className="fixed inset-0 z-[85] pointer-events-none"
      aria-live="polite"
    >
      {/* Charcoal 55% Overlay with Animated SVG Rounded Cutout + Stem Connector */}
      <svg
        width={viewport.w}
        height={viewport.h}
        viewBox={`0 0 ${viewport.w} ${viewport.h}`}
        className="fixed inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <mask id="cb-tour-spotlight-mask">
            <rect width={viewport.w} height={viewport.h} fill="white" />
            <rect
              ref={maskRectRef}
              x={spotRect.x}
              y={spotRect.y}
              width={spotRect.width}
              height={spotRect.height}
              rx={spotRect.rx}
              fill="black"
            />
          </mask>
        </defs>

        {/* Dimmed charcoal backdrop — interactive steps let clicks pass to highlighted target */}
        <rect
          width={viewport.w}
          height={viewport.h}
          fill={PALETTE.ink}
          fillOpacity="0.55"
          mask="url(#cb-tour-spotlight-mask)"
          className={step.interactive ? "pointer-events-none" : "pointer-events-auto"}
          onClick={() => !step.interactive && closeTour(true)}
        />

        {/* Flat Shape-Colored Pulse Ring around target */}
        <rect
          ref={pulseRectRef}
          x={spotRect.x - 4}
          y={spotRect.y - 4}
          width={spotRect.width + 8}
          height={spotRect.height + 8}
          rx={spotRect.rx + 4}
          fill="none"
          stroke={step.color}
          strokeWidth="3.5"
        />

        {/* Crisp solid target outline */}
        <rect
          x={spotRect.x}
          y={spotRect.y}
          width={spotRect.width}
          height={spotRect.height}
          rx={spotRect.rx}
          fill="none"
          stroke={step.color}
          strokeWidth="2.5"
        />

        {/* Nod Stem Connector + Hollow Circle Node */}
        <path
          ref={connectorPathRef}
          d={connectorD}
          fill="none"
          stroke={PALETTE.white}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle
          ref={connectorNodeRef}
          cx={nodePoint.x}
          cy={nodePoint.y}
          r="5"
          fill={PALETTE.white}
          stroke={PALETTE.ink}
          strokeWidth="2"
        />
      </svg>

      {/* Flat White Rounded Callout (Zero Drop Shadow) */}
      <div
        ref={calloutRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cb-tour-title"
        tabIndex={-1}
        className="fixed z-10 pointer-events-auto rounded-[28px] bg-white p-6 border-[2px] border-[#383030] focus:outline-none"
        style={{
          left: calloutPos.left,
          top: calloutPos.top,
          width: calloutPos.docked ? viewport.w - 24 : 360,
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <StepShapeBadge shape={step.shape} color={step.color} size={20} />
            <span className="text-[13px] font-medium text-[#707070]">
              {guide.label} · {activeTourStep + 1} of {totalSteps}
            </span>
          </div>
          <button
            type="button"
            onClick={() => closeTour(true)}
            aria-label="Skip tour"
            className="w-8 h-8 rounded-full bg-[#F6F0E5] hover:bg-[#EAE1D2] flex items-center justify-center text-[#383030] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <h3
          id="cb-tour-title"
          className="font-display text-xl font-semibold text-[#383030] mt-3 leading-snug"
        >
          {step.title}
        </h3>

        <p className="text-[14px] text-[#707070] mt-2 leading-relaxed">
          {step.body}
        </p>

        {step.interactive && (
          <div
            className="mt-3 rounded-2xl px-3.5 py-2 text-xs font-medium"
            style={{
              backgroundColor: interactiveSuccess ? "#E7F5F0" : "#FFF2D4",
              color: PALETTE.ink,
            }}
          >
            {interactiveSuccess
              ? "Nice — moving to the next step."
              : step.interactiveHint ?? "Try interacting with the highlighted control, or tap Next."}
          </div>
        )}

        {/* Shape Step Indicator + Pill Buttons */}
        <div className="mt-5 pt-4 border-t border-[#F2ECE2] flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {guide.steps.map((s, idx) => (
              <span
                key={s.id}
                className="rounded-full transition-all"
                style={{
                  width: idx === activeTourStep ? 18 : 7,
                  height: 7,
                  backgroundColor:
                    idx === activeTourStep ? step.color : "#E5DFD5",
                }}
              />
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {activeTourStep > 0 ? (
              <PillButton variant="secondary" size="sm" onClick={prevTourStep}>
                Back
              </PillButton>
            ) : (
              <button
                type="button"
                onClick={() => closeTour(true)}
                className="px-3 py-1.5 text-xs font-medium text-[#707070] hover:text-[#383030] cursor-pointer"
              >
                Skip
              </button>
            )}

            <PillButton
              variant="primary"
              size="sm"
              onClick={() => nextTourStep(totalSteps)}
            >
              {isLast ? "Done" : "Next"}
            </PillButton>
          </div>
        </div>
      </div>
    </div>
  );
}
