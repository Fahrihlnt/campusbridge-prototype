"use client";

import React, { useEffect, useRef } from "react";
import { X, Play } from "lucide-react";
import { useCampusBridgeStore } from "@/store/useCampusBridgeStore";
import { SCREEN_GUIDES } from "@/data/tours";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { createHowItWorksLoop } from "@/animations/tutorialTimelines";
import { PALETTE } from "@/components/ui/Shapes";
import { PillButton } from "@/components/ui/PillButton";

function MiniFeatureAnimation({
  screenId,
  reducedMotion,
}: {
  screenId: string;
  reducedMotion: boolean;
}) {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!svgRef.current) return;
    return createHowItWorksLoop(screenId, svgRef.current, reducedMotion);
  }, [screenId, reducedMotion]);

  return (
    <div className="rounded-[24px] bg-[#FDFAF5] p-5 border border-[#EFE7DA]">
      <svg
        ref={svgRef}
        viewBox="0 0 320 150"
        className="w-full h-auto block"
        role="img"
        aria-label={`Animated shapes preview explaining ${screenId}`}
      >
        {(screenId === "opportunity-detail" || screenId === "global") && (
          <g>
            {/* Score display */}
            <text
              className="mini-score-text"
              x="255"
              y="88"
              textAnchor="middle"
              fill={PALETTE.ink}
              fontFamily="Outfit, sans-serif"
              fontSize="34"
              fontWeight="700"
            >
              100%
            </text>
            {[0, 1, 2].map((row) => {
              const y = 32 + row * 40;
              return (
                <g key={row}>
                  <rect x="20" y={y - 12} width="170" height="28" rx="14" fill="#FFFFFF" />
                  <path
                    className="mini-half"
                    d={`M 30 ${y + 6} A 9 9 0 0 1 48 ${y + 6} Z`}
                    fill={PALETTE.butter}
                  />
                  <circle
                    className="mini-circle"
                    cx="39"
                    cy={y + 2}
                    r="9"
                    fill={PALETTE.mint}
                  />
                  <rect x="60" y={y - 2} width="108" height="8" rx="4" fill="#E5DFD5" />
                </g>
              );
            })}
          </g>
        )}

        {(screenId === "documents" ||
          screenId === "readiness-analyzer" ||
          screenId === "profile") && (
          <g>
            <text
              className="mini-doc-score"
              x="265"
              y="84"
              textAnchor="middle"
              fill={PALETTE.ink}
              fontFamily="Outfit, sans-serif"
              fontSize="32"
              fontWeight="700"
            >
              4/4
            </text>
            {[0, 1, 2, 3].map((idx) => (
              <g key={idx} transform={`translate(${24 + idx * 48}, 58)`}>
                <rect width="38" height="32" rx="16" fill="#E5DFD5" />
                <rect
                  className="mini-pill-fill"
                  width="38"
                  height="32"
                  rx="16"
                  fill={idx % 2 === 0 ? PALETTE.mint : PALETTE.cobalt}
                />
              </g>
            ))}
          </g>
        )}

        {screenId === "tracker" && (
          <g>
            {[PALETTE.framePink, PALETTE.frameButter, PALETTE.frameMint, PALETTE.frameSky].map(
              (col, i) => (
                <rect
                  key={i}
                  x={12 + i * 76}
                  y="16"
                  width="66"
                  height="118"
                  rx="16"
                  fill={col}
                />
              )
            )}
            <g className="mini-kanban-card">
              <rect x="20" y="34" width="50" height="44" rx="12" fill="#FFFFFF" />
              <circle cx="32" cy="48" r="5" fill={PALETTE.cobalt} />
              <rect x="27" y="60" width="34" height="6" rx="3" fill="#E5DFD5" />
            </g>
          </g>
        )}

        {(screenId === "roadmap" || screenId === "dashboard") && (
          <g>
            <line
              x1="28"
              y1="82"
              x2="292"
              y2="82"
              stroke={PALETTE.ink}
              strokeWidth="2.2"
            />
            {[46, 118, 198, 268].map((cx, i) => (
              <circle
                key={i}
                className="mini-road-node"
                cx={cx}
                cy="82"
                r="10"
                fill={
                  i === 0
                    ? PALETTE.butter
                    : i === 1
                      ? PALETTE.mint
                      : i === 2
                        ? PALETTE.cobalt
                        : PALETTE.peach
                }
                stroke={PALETTE.ink}
                strokeWidth="2"
              />
            ))}
            <polygon
              className="mini-today-tri"
              points="46,42 58,64 34,64"
              fill={PALETTE.vermilion}
            />
          </g>
        )}

        {screenId === "notifications" && (
          <g>
            {[
              { label: "D-7", color: PALETTE.butter, y: 22 },
              { label: "D-3", color: PALETTE.peach, y: 62 },
              { label: "D-1", color: PALETTE.vermilion, y: 102 },
            ].map((row) => (
              <g key={row.label} className="mini-alert-row">
                <rect x="24" y={row.y} width="272" height="30" rx="15" fill="#FFFFFF" />
                <rect x="32" y={row.y + 6} width="42" height="18" rx="9" fill={row.color} />
                <text
                  x="53"
                  y={row.y + 19}
                  textAnchor="middle"
                  fill={row.label === "D-1" ? "#FFFFFF" : PALETTE.ink}
                  fontFamily="Outfit, sans-serif"
                  fontSize="11"
                  fontWeight="700"
                >
                  {row.label}
                </text>
                <rect x="86" y={row.y + 11} width="182" height="8" rx="4" fill="#E5DFD5" />
              </g>
            ))}
          </g>
        )}

        {screenId === "discover" && (
          <g>
            <rect className="mini-disc-tile" x="22" y="20" width="84" height="72" rx="18" fill={PALETTE.mint} />
            <rect className="mini-disc-tile" x="118" y="20" width="84" height="72" rx="18" fill={PALETTE.butter} />
            <rect className="mini-disc-tile" x="214" y="20" width="84" height="72" rx="18" fill={PALETTE.sky} />
            <rect x="70" y="114" width="180" height="22" rx="11" fill={PALETTE.ink} />
          </g>
        )}

        {screenId === "bridge-ai" && (
          <g>
            {/* Source card -> stem -> BridgeAI arch+node -> cited answer */}
            <rect className="mini-ai-step" x="20" y="34" width="76" height="82" rx="18" fill={PALETTE.frameButter} />
            <circle cx="44" cy="58" r="7" fill={PALETTE.mint} />
            <rect x="34" y="74" width="48" height="7" rx="3.5" fill={PALETTE.ink} />
            <rect x="34" y="88" width="36" height="7" rx="3.5" fill="#9E9D9C" />
            <line x1="96" y1="75" x2="128" y2="75" stroke={PALETTE.ink} strokeWidth="2" />
            <g className="mini-ai-step" transform="translate(132, 46)">
              <path d="M 4 50 A 22 22 0 0 1 48 50 Z" fill={PALETTE.cobalt} />
              <line x1="26" y1="28" x2="26" y2="16" stroke={PALETTE.ink} strokeWidth="2.2" />
              <circle cx="26" cy="11" r="8" fill={PALETTE.mint} stroke={PALETTE.ink} strokeWidth="2" />
            </g>
            <line x1="184" y1="75" x2="212" y2="75" stroke={PALETTE.ink} strokeWidth="2" />
            <g className="mini-ai-step">
              <rect x="212" y="34" width="88" height="82" rx="18" fill="#FFFFFF" stroke="#E5DFD5" strokeWidth="1.5" />
              <rect x="224" y="48" width="42" height="12" rx="6" fill={PALETTE.mint} />
              <rect x="224" y="68" width="64" height="7" rx="3.5" fill={PALETTE.ink} />
              <rect x="224" y="82" width="52" height="7" rx="3.5" fill="#9E9D9C" />
              <rect x="224" y="96" width="46" height="10" rx="5" fill={PALETTE.frameSky} />
            </g>
          </g>
        )}
      </svg>
    </div>
  );
}

/**
 * Layer 2: Slide-in right drawer with a looping 6-8s GSAP shapes-only mini animation,
 * 3 short human sentences, and a "Start the tour" pill button.
 */
export function HowItWorksDrawer() {
  const reducedMotion = useReducedMotion();
  const screenId = useCampusBridgeStore((s) => s.howItWorksScreenId);
  const closeHowItWorks = useCampusBridgeStore((s) => s.closeHowItWorks);
  const startTour = useCampusBridgeStore((s) => s.startTour);

  useEffect(() => {
    if (!screenId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeHowItWorks();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [screenId, closeHowItWorks]);

  if (!screenId) return null;
  const guide = SCREEN_GUIDES[screenId] ?? SCREEN_GUIDES.dashboard;

  return (
    <div
      className="fixed inset-0 z-[80] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cb-hiw-title"
    >
      <div
        className="fixed inset-0 bg-[#383030]/45"
        onClick={closeHowItWorks}
        aria-hidden="true"
      />
      <aside className="relative z-10 w-full max-w-md h-full bg-white rounded-l-[32px] p-6 sm:p-8 overflow-y-auto flex flex-col justify-between gap-6">
        <div className="space-y-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-[#707070]">
                Quick visual guide
              </p>
              <h2
                id="cb-hiw-title"
                className="font-display text-2xl font-semibold text-[#383030] mt-0.5"
              >
                {guide.drawerTitle}
              </h2>
            </div>
            <button
              type="button"
              onClick={closeHowItWorks}
              aria-label="Close guide"
              className="w-10 h-10 rounded-full bg-[#F6F0E5] hover:bg-[#EAE1D2] flex items-center justify-center text-[#383030] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* 6-8s Looping Shapes Mini-Animation */}
          <MiniFeatureAnimation
            screenId={guide.id}
            reducedMotion={reducedMotion}
          />

          {/* 3 Short Human Sentences */}
          <ul className="space-y-3.5">
            {guide.bullets.map((line, i) => (
              <li
                key={i}
                className="flex items-start gap-3 text-[15px] text-[#383030] leading-relaxed"
              >
                <span
                  className="w-3 h-3 rounded-full mt-1.5 shrink-0"
                  style={{
                    backgroundColor:
                      i === 0
                        ? PALETTE.mint
                        : i === 1
                          ? PALETTE.butter
                          : PALETTE.cobalt,
                  }}
                />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="pt-5 border-t border-[#F2ECE2] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={closeHowItWorks}
            className="text-sm font-medium text-[#707070] hover:text-[#383030] cursor-pointer"
          >
            Close
          </button>
          <PillButton
            variant="primary"
            size="md"
            onClick={() => startTour(guide.id)}
          >
            <Play className="w-3.5 h-3.5" />
            Start the tour
          </PillButton>
        </div>
      </aside>
    </div>
  );
}
