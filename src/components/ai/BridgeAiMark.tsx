"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { PALETTE } from "@/components/ui/Shapes";
import { AssistantTier } from "@/lib/ai/types";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/**
 * Custom Nod-inspired geometric BridgeAI mark:
 * A crisp cobalt/mint circle node on a thin charcoal stem rising from a small flat arch.
 * Zero glow, zero shadow, zero gradients.
 */
export function BridgeAiMark({
  size = 24,
  inverted = false,
  className,
}: {
  size?: number;
  inverted?: boolean;
  className?: string;
}) {
  const stroke = inverted ? "#FFFFFF" : PALETTE.ink;
  const archFill = inverted ? PALETTE.butter : PALETTE.cobalt;
  const nodeFill = inverted ? PALETTE.mint : PALETTE.mint;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Flat half-circle arch base */}
      <path d="M 4 23 A 10 10 0 0 1 24 23 Z" fill={archFill} />
      {/* Thin charcoal stem */}
      <line
        x1="14"
        y1="13"
        x2="14"
        y2="8.5"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Top geometric node */}
      <circle
        cx="14"
        cy="6.5"
        r="3.8"
        fill={nodeFill}
        stroke={stroke}
        strokeWidth="1.8"
      />
    </svg>
  );
}

/**
 * Three-geometric-shape GSAP thinking indicator (circle, half-circle, triangle).
 * Never uses a generic spinner; respects prefers-reduced-motion.
 */
export function BridgeAiThinking({ label = "BridgeAI is checking your rules..." }: { label?: string }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const el = containerRef.current;
    if (!el || reducedMotion) return;

    const ctx = gsap.context(() => {
      const shapes = el.querySelectorAll(".cb-ai-think-shape");
      gsap.to(shapes, {
        y: -5,
        scale: 1.12,
        duration: 0.42,
        stagger: { each: 0.12, repeat: -1, yoyo: true },
        ease: "sine.inOut",
      });
    }, el);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div
      ref={containerRef}
      className="inline-flex items-center gap-3 rounded-[20px] bg-white border border-[#EFE7DA] px-4 py-3"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-1.5" aria-hidden="true">
        <svg width="14" height="14" viewBox="0 0 14 14" className="cb-ai-think-shape">
          <circle cx="7" cy="7" r="6" fill={PALETTE.mint} />
        </svg>
        <svg width="14" height="14" viewBox="0 0 14 14" className="cb-ai-think-shape">
          <path d="M 1 10.5 A 6 6 0 0 1 13 10.5 Z" fill={PALETTE.butter} />
        </svg>
        <svg width="14" height="14" viewBox="0 0 14 14" className="cb-ai-think-shape">
          <polygon points="7,1.5 13,12.5 1,12.5" fill={PALETTE.cobalt} />
        </svg>
      </div>
      <span className="text-xs font-medium text-[#707070]">{label}</span>
    </div>
  );
}

/**
 * Tier badge rendered on every BridgeAI message: small geometric shape + plain text.
 */
export function AssistantTierLabel({ tier }: { tier: AssistantTier }) {
  if (tier === "grounded") {
    return (
      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#383030]">
        <svg width="11" height="11" viewBox="0 0 12 12" aria-hidden="true">
          <circle cx="6" cy="6" r="5" fill={PALETTE.mint} />
        </svg>
        <span>Grounded in listing source</span>
      </span>
    );
  }
  if (tier === "general") {
    return (
      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#707070]">
        <svg width="11" height="11" viewBox="0 0 12 12" aria-hidden="true">
          <path d="M 1 8.5 A 5 5 0 0 1 11 8.5 Z" fill={PALETTE.butter} />
        </svg>
        <span>General advice, not from the listing&apos;s source</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#707070]">
      <svg width="11" height="11" viewBox="0 0 12 12" aria-hidden="true">
        <circle
          cx="6"
          cy="6"
          r="4.5"
          fill="none"
          stroke={PALETTE.ink}
          strokeWidth="1.5"
          strokeDasharray="2.5 2"
        />
      </svg>
      <span>Outside what BridgeAI helps with</span>
    </span>
  );
}
