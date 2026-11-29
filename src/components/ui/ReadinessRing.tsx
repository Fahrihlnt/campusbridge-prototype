"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import { PALETTE } from "./Shapes";

interface ReadinessRingProps {
  value: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
  colorMode?: "auto" | "blue" | "green" | "yellow" | "red" | "ink";
  className?: string;
}

/**
 * Flat geometric readiness ring — zero neon drop shadows.
 */
export function ReadinessRing({
  value,
  size = 92,
  strokeWidth = 8,
  label,
  sublabel,
  colorMode = "auto",
  className,
}: ReadinessRingProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const reducedMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(reducedMotion ? clamped : 0);
  const circleRef = useRef<SVGCircleElement | null>(null);
  const proxyRef = useRef({ val: reducedMotion ? clamped : 0 });

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const strokeColor = (() => {
    if (colorMode === "blue") return PALETTE.cobalt;
    if (colorMode === "green") return PALETTE.mint;
    if (colorMode === "yellow") return PALETTE.butter;
    if (colorMode === "red") return PALETTE.vermilion;
    if (colorMode === "ink") return PALETTE.ink;
    if (clamped >= 75) return PALETTE.mint;
    if (clamped >= 45) return PALETTE.butter;
    return PALETTE.vermilion;
  })();

  useEffect(() => {
    if (reducedMotion) {
      setDisplayValue(clamped);
      if (circleRef.current) {
        circleRef.current.style.strokeDashoffset = String(
          circumference * (1 - clamped / 100)
        );
      }
      return;
    }

    const tween = gsap.to(proxyRef.current, {
      val: clamped,
      duration: 0.72,
      ease: "power2.out",
      onUpdate: () => {
        const current = proxyRef.current.val;
        setDisplayValue(Math.round(current));
        if (circleRef.current) {
          circleRef.current.style.strokeDashoffset = String(
            circumference * (1 - current / 100)
          );
        }
      },
    });

    return () => {
      tween.kill();
    };
  }, [clamped, circumference, reducedMotion]);

  return (
    <div
      className={cn(
        "relative inline-flex flex-col items-center justify-center shrink-0",
        className
      )}
      style={{ width: size, height: size }}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label ?? "Readiness score"}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={PALETTE.creamDeep}
          strokeWidth={strokeWidth}
        />
        <circle
          ref={circleRef}
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={
            reducedMotion
              ? circumference * (1 - clamped / 100)
              : circumference
          }
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
        <span
          className="font-display font-semibold leading-none text-[#383030]"
          style={{
            fontSize: size >= 110 ? "1.6rem" : size >= 80 ? "1.15rem" : "0.88rem",
          }}
        >
          {displayValue}%
        </span>
        {sublabel && (
          <span className="text-[11px] text-[#707070] mt-0.5 leading-tight px-1">
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
}
