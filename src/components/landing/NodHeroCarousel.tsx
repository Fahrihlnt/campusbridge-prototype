"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { PALETTE } from "@/components/ui/Shapes";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { LandingSessionCta } from "@/components/landing/LandingSessionCta";
import {
  LANDING_ANCHORS,
  useLandingNav,
} from "@/components/landing/LandingScrollNav";
import { cn } from "@/lib/utils";
import {
  createHeroLettersTimeline,
  triggerLetterHoverImpulse,
} from "@/animations/heroLetters";
import { createHeroTileGridTimeline } from "@/animations/heroTileGrid";
import { createHeroHillsTimeline } from "@/animations/heroHills";
import { playEyeIrisTransition } from "@/animations/heroTransitions";

type HeroSlide = 0 | 1 | 2;

const FRAME_COLORS: Record<HeroSlide, string> = {
  0: PALETTE.framePink,
  1: PALETTE.ink,
  2: PALETTE.framePink,
};

const SLIDE_NAMES: Record<HeroSlide, string> = {
  0: "Letters",
  1: "Tile grid",
  2: "Hills",
};

/**
 * 12 flat geometric tiles mapped directly to CAMPUSBRIDGE's 12 opportunities
 * in a tight 3x4 Nod quilt composition.
 */
const TILE_SPECS = [
  { id: "bright-future-scholarship-2027", label: "Bright Future Scholarship", kind: "pill-h", fill: PALETTE.cobalt, accent: PALETTE.butter },
  { id: "technova-summer-internship", label: "TechNova Summer Internship", kind: "circle", fill: PALETTE.mint, accent: PALETTE.ink },
  { id: "national-cybersecurity-ctf", label: "Cybersecurity CTF Challenge", kind: "half-right", fill: PALETTE.vermilion, accent: PALETTE.butter },
  { id: "asean-student-exchange-2027", label: "ASEAN Student Exchange", kind: "quarter-tl", fill: PALETTE.sky, accent: PALETTE.cobalt },
  { id: "campus-leadership-camp", label: "Campus Leadership Camp", kind: "arch-up", fill: PALETTE.ink, accent: PALETTE.coral },
  { id: "uiux-design-sprint", label: "UI/UX Design Sprint", kind: "pill-v", fill: PALETTE.butter, accent: PALETTE.vermilion },
  { id: "nusantara-greentech-hackathon", label: "GreenTech Hackathon", kind: "circle-dot", fill: PALETTE.blush, accent: PALETTE.cobalt },
  { id: "deeplab-research-internship", label: "DeepLab Research Internship", kind: "rounded-sq", fill: PALETTE.cobalt, accent: PALETTE.mint },
  { id: "garuda-stem-scholarship", label: "Garuda STEM Scholarship", kind: "half-bottom", fill: PALETTE.peach, accent: PALETTE.ink },
  { id: "campusspark-startup-incubator", label: "CampusSpark Pre-Incubator", kind: "quarter-br", fill: PALETTE.mint, accent: PALETTE.butter },
  { id: "digital-literacy-volunteers", label: "Digital Literacy Volunteers", kind: "pill-h", fill: PALETTE.vermilion, accent: PALETTE.blush },
  { id: "east-asia-semester-exchange", label: "East Asia Tech Exchange", kind: "circle", fill: PALETTE.butter, accent: PALETTE.sky },
] as const;

export function NodHeroCarousel() {
  const reducedMotion = useReducedMotion();
  const { activeSection, scrollToSection, scrollToTop } = useLandingNav();

  const [activeSlide, setActiveSlide] = useState<HeroSlide>(0);
  const [isPaused, setIsPaused] = useState(false);
  const [hoveredTile, setHoveredTile] = useState<string | null>(null);

  const frameRef = useRef<HTMLElement | null>(null);
  const slideStageRef = useRef<HTMLDivElement | null>(null);
  const eyeOverlayRef = useRef<HTMLDivElement | null>(null);
  const eyePathRef = useRef<SVGPathElement | null>(null);
  const eyeIrisRef = useRef<SVGCircleElement | null>(null);
  const isTransitioningRef = useRef(false);

  // Run per-slide GSAP timeline whenever activeSlide mounts/changes
  useEffect(() => {
    const stage = slideStageRef.current;
    if (!stage) return;

    const handle =
      activeSlide === 0
        ? createHeroLettersTimeline(stage, reducedMotion)
        : activeSlide === 1
          ? createHeroTileGridTimeline(stage, reducedMotion)
          : createHeroHillsTimeline(stage, reducedMotion);

    return () => {
      handle.kill();
    };
  }, [activeSlide, reducedMotion]);

  const goToSlide = useCallback(
    (target: HeroSlide) => {
      if (target === activeSlide || isTransitioningRef.current) return;
      isTransitioningRef.current = true;

      playEyeIrisTransition({
        overlay: eyeOverlayRef.current,
        eyeShape: eyePathRef.current,
        irisCircle: eyeIrisRef.current,
        frameEl: frameRef.current,
        targetFrameColor: FRAME_COLORS[target],
        reducedMotion,
        onSwap: () => {
          setActiveSlide(target);
        },
        onComplete: () => {
          isTransitioningRef.current = false;
        },
      });
    },
    [activeSlide, reducedMotion]
  );

  const nextSlide = useCallback(() => {
    goToSlide(((activeSlide + 1) % 3) as HeroSlide);
  }, [activeSlide, goToSlide]);

  const prevSlide = useCallback(() => {
    goToSlide(((activeSlide + 2) % 3) as HeroSlide);
  }, [activeSlide, goToSlide]);

  // Auto-advance every 7.2s, paused on hover or reduced motion
  useEffect(() => {
    if (isPaused || reducedMotion) return;
    const timer = setInterval(() => {
      nextSlide();
    }, 7200);
    return () => clearInterval(timer);
  }, [isPaused, reducedMotion, nextSlide]);

  // Keyboard arrows left/right
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === "INPUT" ||
        document.activeElement?.tagName === "TEXTAREA"
      ) {
        return;
      }
      if (e.key === "ArrowRight") nextSlide();
      if (e.key === "ArrowLeft") prevSlide();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [nextSlide, prevSlide]);

  return (
    <section
      ref={frameRef}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative min-h-[100svh] w-full p-3 sm:p-5 lg:px-14 lg:py-6 flex items-center justify-center transition-colors"
      style={{ backgroundColor: FRAME_COLORS[activeSlide] }}
      aria-label="CAMPUSBRIDGE Hero Carousel"
    >
      {/* Outer Left Chevron Arrow (Nod edge style) */}
      <button
        type="button"
        onClick={prevSlide}
        aria-label="Previous hero slide"
        className="hidden lg:flex absolute left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-16 items-center justify-center text-white/90 hover:text-white hover:scale-110 transition-transform cursor-pointer"
      >
        <ChevronLeft className="w-8 h-8 stroke-[1.75]" />
      </button>

      {/* Outer Right Chevron Arrow (Nod edge style) */}
      <button
        type="button"
        onClick={nextSlide}
        aria-label="Next hero slide"
        className="hidden lg:flex absolute right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-16 items-center justify-center text-white/90 hover:text-white hover:scale-110 transition-transform cursor-pointer"
      >
        <ChevronRight className="w-8 h-8 stroke-[1.75]" />
      </button>

      {/* Rounded Cream Card Container (Zero shadow, zero border) */}
      <div className="relative w-full max-w-[1340px] min-h-[calc(100svh-1.5rem)] sm:min-h-[calc(100svh-2.5rem)] lg:min-h-[calc(100svh-3rem)] rounded-[28px] sm:rounded-[36px] bg-[#FDFAF5] overflow-hidden flex flex-col justify-between">
        {/* Accessible page heading for focus management */}
        <h1 className="sr-only">
          campusbridge — From opportunity discovery to application readiness
        </h1>

        {/* Top Bar Inside Card (Landing items ONLY: wordmark, 4 anchors, 1 CTA pill) */}
        <header className="relative z-20 px-6 sm:px-10 lg:px-14 pt-6 sm:pt-7 pb-3 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="campusbridge home"
            className="cursor-pointer shrink-0"
          >
            <BrandLogo size={30} />
          </button>

          <nav
            className="flex items-center gap-5 sm:gap-8 text-[15px] font-medium text-[#383030]"
            aria-label="Landing navigation"
          >
            {LANDING_ANCHORS.map((item) => {
              const active = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(item.id);
                  }}
                  aria-current={active ? "location" : undefined}
                  className={cn(
                    "hidden md:inline-flex relative py-1 transition-colors",
                    active
                      ? "text-[#383030] font-semibold"
                      : "text-[#383030] hover:text-[#3658D3]"
                  )}
                >
                  <span>{item.label}</span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full bg-[#383030] transition-transform duration-250 origin-left",
                      active ? "scale-x-100" : "scale-x-0"
                    )}
                  />
                </a>
              );
            })}
            <LandingSessionCta variant="nav" />
          </nav>
        </header>

        {/* Active Slide Stage + Lower White Band */}
        <div
          ref={slideStageRef}
          key={activeSlide}
          className="flex-1 flex flex-col justify-between"
        >
          {/* STATE 1: LETTERS (CAMPUS giant shapes + bridge small word + curved stems) */}
          {activeSlide === 0 && (
            <>
              <div className="relative flex-1 flex items-end justify-center px-3 sm:px-8 pt-2 overflow-hidden">
                <svg
                  viewBox="0 0 1120 420"
                  className="w-full max-w-[1040px] h-auto max-h-[420px] block overflow-visible select-none"
                  role="img"
                  aria-label="Giant flat geometric letters CAMPUS on curved stems above the word bridge"
                >
                  {/* Layer 1: Curved charcoal stems passing BEHIND the small word bridge down to bottom edge */}
                  <g>
                    <path
                      className="cb-hero-stem"
                      d="M 118 214 Q 106 318 140 422"
                      fill="none"
                      stroke={PALETTE.ink}
                      strokeWidth="2.2"
                    />
                    <path
                      className="cb-hero-stem"
                      d="M 280 210 Q 294 316 266 422"
                      fill="none"
                      stroke={PALETTE.ink}
                      strokeWidth="2.2"
                    />
                    <path
                      className="cb-hero-stem"
                      d="M 454 206 Q 442 316 462 422"
                      fill="none"
                      stroke={PALETTE.ink}
                      strokeWidth="2.2"
                    />
                    <path
                      className="cb-hero-stem"
                      d="M 618 208 Q 630 318 608 422"
                      fill="none"
                      stroke={PALETTE.ink}
                      strokeWidth="2.2"
                    />
                    <path
                      className="cb-hero-stem"
                      d="M 792 212 Q 778 318 804 422"
                      fill="none"
                      stroke={PALETTE.ink}
                      strokeWidth="2.2"
                    />
                    <path
                      className="cb-hero-stem"
                      d="M 960 212 Q 974 316 942 422"
                      fill="none"
                      stroke={PALETTE.ink}
                      strokeWidth="2.2"
                    />
                  </g>

                  {/* Layer 2: Small offset word "bridge" (right of center, flat-shape substitutions) */}
                  <g transform="translate(562, 294)">
                    {/* b */}
                    <text
                      className="cb-small-word-char"
                      x="0"
                      y="44"
                      fill={PALETTE.ink}
                      fontFamily="Outfit, sans-serif"
                      fontSize="56"
                      fontWeight="700"
                    >
                      b
                    </text>
                    {/* r */}
                    <text
                      className="cb-small-word-char"
                      x="38"
                      y="44"
                      fill={PALETTE.ink}
                      fontFamily="Outfit, sans-serif"
                      fontSize="56"
                      fontWeight="700"
                    >
                      r
                    </text>
                    {/* i with vermilion circle dot */}
                    <g className="cb-small-word-char" transform="translate(64, 0)">
                      <rect
                        x="3"
                        y="17"
                        width="9.5"
                        height="27"
                        rx="4.5"
                        fill={PALETTE.ink}
                      />
                      <circle cx="8" cy="7" r="6.5" fill={PALETTE.vermilion} />
                    </g>
                    {/* d with cobalt circle bowl */}
                    <g className="cb-small-word-char" transform="translate(86, 0)">
                      <circle cx="15" cy="30" r="15.5" fill={PALETTE.cobalt} />
                      <rect
                        x="26"
                        y="2"
                        width="9.5"
                        height="42"
                        rx="4.5"
                        fill={PALETTE.ink}
                      />
                    </g>
                    {/* g */}
                    <text
                      className="cb-small-word-char"
                      x="128"
                      y="44"
                      fill={PALETTE.ink}
                      fontFamily="Outfit, sans-serif"
                      fontSize="56"
                      fontWeight="700"
                    >
                      g
                    </text>
                    {/* e with butter yellow half circle + mint bottom wedge */}
                    <g className="cb-small-word-char" transform="translate(168, 12)">
                      <path
                        d="M 0 18 A 16 16 0 0 1 32 18 Z"
                        fill={PALETTE.butter}
                      />
                      <path
                        d="M 0 18 A 16 16 0 0 0 28 29 L 16 18 Z"
                        fill={PALETTE.mint}
                      />
                      <rect
                        x="0"
                        y="16"
                        width="32"
                        height="4.5"
                        rx="2"
                        fill={PALETTE.ink}
                      />
                    </g>
                  </g>

                  {/* Layer 3: GIANT 6-LETTER WORD "CAMPUS" from overlapping flat geometric shapes */}

                  {/* C — Butter yellow half-circle + rotated blush crescent */}
                  <g
                    className="cb-hero-letter cursor-pointer"
                    onMouseEnter={(e) =>
                      triggerLetterHoverImpulse(e.currentTarget, reducedMotion)
                    }
                  >
                    <g transform="rotate(-7 120 130)">
                      <path
                        d="M 164 46 A 84 84 0 1 0 164 214 Z"
                        fill={PALETTE.butter}
                      />
                      <path
                        d="M 164 80 A 50 50 0 1 0 164 180 Z"
                        fill={PALETTE.blush}
                        transform="translate(12, 4) rotate(8 140 130)"
                      />
                      <circle cx="152" cy="130" r="24" fill={PALETTE.cream} />
                    </g>
                    <circle
                      className="cb-hero-node"
                      cx="118"
                      cy="214"
                      r="5.5"
                      fill={PALETTE.white}
                      stroke={PALETTE.ink}
                      strokeWidth="2.2"
                    />
                  </g>

                  {/* A — Vermilion triangle peak + cobalt lower pill + butter crossbar */}
                  <g
                    className="cb-hero-letter cursor-pointer"
                    onMouseEnter={(e) =>
                      triggerLetterHoverImpulse(e.currentTarget, reducedMotion)
                    }
                  >
                    <g transform="rotate(4 282 130)">
                      <polygon
                        points="282,42 356,210 208,210"
                        fill={PALETTE.vermilion}
                      />
                      <path
                        d="M 244 102 A 38 38 0 0 1 320 102 Z"
                        fill={PALETTE.cobalt}
                      />
                      <rect
                        x="234"
                        y="138"
                        width="96"
                        height="26"
                        rx="13"
                        fill={PALETTE.butter}
                      />
                      <path
                        d="M 258 210 A 24 24 0 0 1 306 210 Z"
                        fill={PALETTE.cream}
                      />
                    </g>
                    <circle
                      className="cb-hero-node"
                      cx="280"
                      cy="210"
                      r="5.5"
                      fill={PALETTE.white}
                      stroke={PALETTE.ink}
                      strokeWidth="2.2"
                    />
                  </g>

                  {/* M — Mint left pill + Cobalt right pill + Peach double-arch bridge */}
                  <g
                    className="cb-hero-letter cursor-pointer"
                    onMouseEnter={(e) =>
                      triggerLetterHoverImpulse(e.currentTarget, reducedMotion)
                    }
                  >
                    <g transform="rotate(-4 454 130)">
                      <rect
                        x="380"
                        y="46"
                        width="52"
                        height="160"
                        rx="26"
                        fill={PALETTE.mint}
                      />
                      <rect
                        x="476"
                        y="46"
                        width="52"
                        height="160"
                        rx="26"
                        fill={PALETTE.cobalt}
                      />
                      <polygon
                        points="406,52 502,52 454,158"
                        fill={PALETTE.peach}
                      />
                      <circle cx="454" cy="148" r="22" fill={PALETTE.butter} />
                    </g>
                    <circle
                      className="cb-hero-node"
                      cx="454"
                      cy="206"
                      r="5.5"
                      fill={PALETTE.white}
                      stroke={PALETTE.ink}
                      strokeWidth="2.2"
                    />
                  </g>

                  {/* P — Charcoal vertical pill + Cobalt circle bowl + Mint half-circle */}
                  <g
                    className="cb-hero-letter cursor-pointer"
                    onMouseEnter={(e) =>
                      triggerLetterHoverImpulse(e.currentTarget, reducedMotion)
                    }
                  >
                    <g transform="rotate(5 622 130)">
                      <rect
                        x="562"
                        y="46"
                        width="52"
                        height="162"
                        rx="26"
                        fill={PALETTE.ink}
                      />
                      <circle cx="640" cy="106" r="60" fill={PALETTE.cobalt} />
                      <path
                        d="M 640 46 A 60 60 0 0 1 640 166 Z"
                        fill={PALETTE.mint}
                      />
                      <circle cx="634" cy="106" r="18" fill={PALETTE.cream} />
                    </g>
                    <circle
                      className="cb-hero-node"
                      cx="618"
                      cy="208"
                      r="5.5"
                      fill={PALETTE.white}
                      stroke={PALETTE.ink}
                      strokeWidth="2.2"
                    />
                  </g>

                  {/* U — Upward-opening Cobalt bowl + Butter right pill + Blush left pill */}
                  <g
                    className="cb-hero-letter cursor-pointer"
                    onMouseEnter={(e) =>
                      triggerLetterHoverImpulse(e.currentTarget, reducedMotion)
                    }
                  >
                    <g transform="rotate(-5 792 130)">
                      <path
                        d="M 720 132 A 72 72 0 0 0 864 132 Z"
                        fill={PALETTE.cobalt}
                      />
                      <rect
                        x="720"
                        y="48"
                        width="48"
                        height="98"
                        rx="24"
                        fill={PALETTE.blush}
                      />
                      <rect
                        x="816"
                        y="48"
                        width="48"
                        height="104"
                        rx="24"
                        fill={PALETTE.butter}
                      />
                      <path
                        d="M 768 128 A 24 24 0 0 0 816 128 Z"
                        fill={PALETTE.cream}
                      />
                    </g>
                    <circle
                      className="cb-hero-node"
                      cx="792"
                      cy="212"
                      r="5.5"
                      fill={PALETTE.white}
                      stroke={PALETTE.ink}
                      strokeWidth="2.2"
                    />
                  </g>

                  {/* S — Stacked offset Pink/Coral upper bowl + Vermilion lower bowl + Mint dot */}
                  <g
                    className="cb-hero-letter cursor-pointer"
                    onMouseEnter={(e) =>
                      triggerLetterHoverImpulse(e.currentTarget, reducedMotion)
                    }
                  >
                    <g transform="rotate(6 958 130)">
                      <path
                        d="M 998 44 A 46 46 0 1 0 960 132 L 998 132 Z"
                        fill={PALETTE.coral}
                      />
                      <path
                        d="M 920 212 A 46 46 0 1 0 958 124 L 920 124 Z"
                        fill={PALETTE.vermilion}
                      />
                      <circle cx="959" cy="128" r="22" fill={PALETTE.butter} />
                      <circle cx="994" cy="72" r="14" fill={PALETTE.mint} />
                    </g>
                    <circle
                      className="cb-hero-node"
                      cx="960"
                      cy="212"
                      r="5.5"
                      fill={PALETTE.white}
                      stroke={PALETTE.ink}
                      strokeWidth="2.2"
                    />
                  </g>
                </svg>
              </div>

              {/* Lower White Band — Nod Asymmetric Split */}
              <div className="bg-white px-6 sm:px-10 lg:px-14 py-7 sm:py-9 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
                <div className="lg:col-span-6 overflow-hidden">
                  <p className="cb-band-reveal font-display text-6xl sm:text-8xl lg:text-[112px] font-semibold leading-[0.88] tracking-[-0.035em] text-[#383030]">
                    96.8%
                  </p>
                  <p className="cb-band-reveal text-sm text-[#707070] mt-2">
                    of students feel confused about where to start (survey of 31 undergraduates)
                  </p>
                </div>
                <div className="lg:col-span-6 lg:pl-8 overflow-hidden space-y-2">
                  <p className="cb-band-reveal text-[17px] sm:text-[18px] font-semibold text-[#383030] leading-snug">
                    CAMPUSBRIDGE turns scattered listings into a clear next step.
                  </p>
                  <p className="cb-band-reveal text-[15px] sm:text-[16px] text-[#707070] leading-relaxed">
                    Scholarships, internships, competitions, and exchanges live
                    across dozens of posts. We evaluate every rule against your
                    profile so you know why you fit and what to prepare first.
                  </p>
                </div>
              </div>
            </>
          )}

          {/* STATE 2: TILE GRID (Charcoal frame, 3x4 vertical 12-opportunity quilt + horizontal node lines) */}
          {activeSlide === 1 && (
            <>
              <div className="relative flex-1 flex flex-col items-center justify-center px-4 sm:px-8 py-4">
                <div className="h-6 mb-2 text-center">
                  <span className="text-[13px] font-medium text-[#707070]">
                    {hoveredTile
                      ? hoveredTile
                      : "12 curated opportunities mapped to your rules — hover a tile"}
                  </span>
                </div>

                <svg
                  viewBox="0 0 980 390"
                  className="w-full max-w-[920px] h-auto max-h-[370px] overflow-visible select-none"
                  role="img"
                  aria-label="12 geometric tiles representing 12 student opportunities connected by horizontal node lines"
                >
                  {/* Horizontal charcoal connector lines from left & right card edges */}
                  <path
                    className="cb-grid-line"
                    d="M 10 112 L 352 112"
                    stroke={PALETTE.ink}
                    strokeWidth="1.8"
                    fill="none"
                  />
                  <path
                    className="cb-grid-line"
                    d="M 10 272 L 352 272"
                    stroke={PALETTE.ink}
                    strokeWidth="1.8"
                    fill="none"
                  />
                  <path
                    className="cb-grid-line"
                    d="M 970 152 L 628 152"
                    stroke={PALETTE.ink}
                    strokeWidth="1.8"
                    fill="none"
                  />
                  <path
                    className="cb-grid-line"
                    d="M 970 312 L 628 312"
                    stroke={PALETTE.ink}
                    strokeWidth="1.8"
                    fill="none"
                  />

                  {/* Hollow circle nodes where lines meet the tile block */}
                  {[
                    [352, 112],
                    [352, 272],
                    [628, 152],
                    [628, 312],
                  ].map(([cx, cy], idx) => (
                    <circle
                      key={idx}
                      className="cb-grid-node"
                      cx={cx}
                      cy={cy}
                      r="5.5"
                      fill={PALETTE.white}
                      stroke={PALETTE.ink}
                      strokeWidth="2"
                    />
                  ))}

                  {/* Compact 3x4 Geometric Tile Quilt (centered at x=364..616, y=28..364) */}
                  <g transform="translate(364, 24)">
                    {TILE_SPECS.map((tile, i) => {
                      const col = i % 3;
                      const row = Math.floor(i / 3);
                      const x = col * 84;
                      const y = row * 84;
                      return (
                        <g
                          key={tile.id}
                          className="cb-grid-tile cursor-pointer"
                          transform={`translate(${x}, ${y})`}
                          onMouseEnter={() => setHoveredTile(tile.label)}
                          onMouseLeave={() => setHoveredTile(null)}
                          onClick={() => scrollToSection("discover")}
                        >
                          {tile.kind === "pill-h" && (
                            <>
                              <rect
                                x="2"
                                y="14"
                                width="80"
                                height="56"
                                rx="28"
                                fill={tile.fill}
                              />
                              <circle cx="54" cy="42" r="18" fill={tile.accent} />
                            </>
                          )}
                          {tile.kind === "circle" && (
                            <>
                              <circle cx="42" cy="42" r="40" fill={tile.fill} />
                              <path
                                d="M 42 2 A 40 40 0 0 1 42 82 Z"
                                fill={tile.accent}
                              />
                            </>
                          )}
                          {tile.kind === "half-right" && (
                            <>
                              <path
                                d="M 2 2 H 42 A 40 40 0 0 1 42 82 H 2 Z"
                                fill={tile.fill}
                              />
                              <circle cx="42" cy="42" r="16" fill={tile.accent} />
                            </>
                          )}
                          {tile.kind === "quarter-tl" && (
                            <>
                              <path
                                d="M 82 2 A 80 80 0 0 0 2 82 H 82 Z"
                                fill={tile.fill}
                              />
                              <circle cx="58" cy="58" r="14" fill={tile.accent} />
                            </>
                          )}
                          {tile.kind === "arch-up" && (
                            <>
                              <path
                                d="M 2 82 A 40 40 0 0 1 82 82 Z"
                                fill={tile.fill}
                              />
                              <circle cx="42" cy="24" r="18" fill={tile.accent} />
                            </>
                          )}
                          {tile.kind === "pill-v" && (
                            <>
                              <rect
                                x="12"
                                y="2"
                                width="60"
                                height="80"
                                rx="30"
                                fill={tile.fill}
                              />
                              <rect
                                x="24"
                                y="44"
                                width="36"
                                height="28"
                                rx="14"
                                fill={tile.accent}
                              />
                            </>
                          )}
                          {tile.kind === "circle-dot" && (
                            <>
                              <rect
                                x="2"
                                y="2"
                                width="80"
                                height="80"
                                rx="24"
                                fill={tile.fill}
                              />
                              <circle cx="42" cy="42" r="22" fill={tile.accent} />
                            </>
                          )}
                          {tile.kind === "rounded-sq" && (
                            <>
                              <rect
                                x="2"
                                y="2"
                                width="80"
                                height="80"
                                rx="18"
                                fill={tile.fill}
                              />
                              <path
                                d="M 2 42 A 40 40 0 0 1 82 42 Z"
                                fill={tile.accent}
                              />
                            </>
                          )}
                          {tile.kind === "half-bottom" && (
                            <>
                              <path
                                d="M 2 40 A 40 40 0 0 0 82 40 Z"
                                fill={tile.fill}
                              />
                              <rect
                                x="18"
                                y="6"
                                width="48"
                                height="24"
                                rx="12"
                                fill={tile.accent}
                              />
                            </>
                          )}
                          {tile.kind === "quarter-br" && (
                            <>
                              <path
                                d="M 2 2 H 82 V 82 A 80 80 0 0 1 2 2 Z"
                                fill={tile.fill}
                              />
                              <circle cx="24" cy="60" r="14" fill={tile.accent} />
                            </>
                          )}
                        </g>
                      );
                    })}
                  </g>
                </svg>
              </div>

              {/* Lower White Band */}
              <div className="bg-white px-6 sm:px-10 lg:px-14 py-7 sm:py-9 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
                <div className="lg:col-span-6 overflow-hidden">
                  <h2 className="cb-band-reveal font-display text-4xl sm:text-6xl lg:text-[68px] font-semibold leading-[0.95] tracking-[-0.03em] text-[#383030]">
                    Every requirement,
                    <br />
                    checked
                  </h2>
                </div>
                <div className="lg:col-span-6 lg:pl-8 overflow-hidden space-y-2">
                  <p className="cb-band-reveal text-[17px] sm:text-[18px] font-semibold text-[#383030]">
                    90.3% say organizers rarely state eligibility clearly.
                  </p>
                  <p className="cb-band-reveal text-[15px] sm:text-[16px] text-[#707070] leading-relaxed">
                    Every listing breaks down into Met circles, Unmet triangles,
                    and Unverified half-circles with plain-language reasons —
                    plus an explicit flag when organizer wording is ambiguous.
                  </p>
                </div>
              </div>
            </>
          )}

          {/* STATE 3: HILLS (Pink frame, overlapping semicircle hills + stem + geometric figure + floaters) */}
          {activeSlide === 2 && (
            <>
              <div className="relative flex-1 flex items-end justify-center px-3 sm:px-8 pt-4 overflow-hidden">
                <svg
                  viewBox="0 0 1120 400"
                  className="w-full max-w-[1040px] h-auto max-h-[395px] block overflow-visible select-none"
                  role="img"
                  aria-label="Geometric bird figure balanced on a stem rising above colorful semicircle hills with floating shapes"
                >
                  {/* Floating small geometric accents */}
                  <rect
                    className="cb-hill-floater"
                    x="270"
                    y="92"
                    width="32"
                    height="32"
                    rx="8"
                    fill="none"
                    stroke={PALETTE.cobalt}
                    strokeWidth="6"
                    transform="rotate(-14 286 108)"
                  />
                  <polygon
                    className="cb-hill-floater"
                    points="810,74 840,126 780,126"
                    fill={PALETTE.butter}
                  />
                  <circle
                    className="cb-hill-floater"
                    cx="360"
                    cy="210"
                    r="11"
                    fill={PALETTE.vermilion}
                  />
                  <rect
                    className="cb-hill-floater"
                    x="742"
                    y="198"
                    width="42"
                    height="18"
                    rx="9"
                    fill={PALETTE.mint}
                    transform="rotate(22 763 207)"
                  />
                  <circle
                    className="cb-hill-floater"
                    cx="695"
                    cy="86"
                    r="9"
                    fill={PALETTE.sky}
                  />

                  {/* Overlapping Semicircle Hills along the bottom edge */}
                  <path
                    className="cb-hill-arc"
                    d="M 110 400 A 150 150 0 0 1 410 400 Z"
                    fill={PALETTE.mint}
                  />
                  <path
                    className="cb-hill-arc"
                    d="M 330 400 A 145 145 0 0 1 620 400 Z"
                    fill={PALETTE.butter}
                  />
                  <path
                    className="cb-hill-arc"
                    d="M 520 400 A 155 155 0 0 1 830 400 Z"
                    fill={PALETTE.sky}
                  />
                  <path
                    className="cb-hill-arc"
                    d="M 730 400 A 140 140 0 0 1 1010 400 Z"
                    fill={PALETTE.blush}
                  />

                  {/* Center vertical stem rising from hills */}
                  <path
                    className="cb-hills-stem"
                    d="M 552 380 L 552 246"
                    stroke={PALETTE.ink}
                    strokeWidth="2.4"
                    fill="none"
                  />

                  {/* Geometric Figure Body (Vermilion lower half-circle bowl + hollow node) */}
                  <g className="cb-figure-body">
                    <path
                      d="M 468 188 A 84 84 0 0 0 636 188 Z"
                      fill={PALETTE.vermilion}
                    />
                    <circle
                      cx="552"
                      cy="272"
                      r="5.5"
                      fill={PALETTE.white}
                      stroke={PALETTE.ink}
                      strokeWidth="2.2"
                    />
                  </g>

                  {/* Assembling Figure Parts (Charcoal wing + Blush/Yellow geometric head + beak) */}
                  <path
                    className="cb-figure-part"
                    d="M 366 188 A 84 84 0 0 1 534 188 Z"
                    fill={PALETTE.ink}
                  />
                  <path
                    className="cb-figure-part"
                    d="M 534 188 A 68 68 0 0 1 602 120 L 602 188 Z"
                    fill={PALETTE.blush}
                  />
                  <path
                    className="cb-figure-part"
                    d="M 602 74 A 58 58 0 0 1 660 132 L 602 132 Z"
                    fill={PALETTE.butter}
                  />
                  <polygon
                    className="cb-figure-part"
                    points="660,104 708,132 660,132"
                    fill={PALETTE.cobalt}
                  />
                  <circle
                    className="cb-figure-part"
                    cx="634"
                    cy="112"
                    r="8"
                    fill={PALETTE.ink}
                  />
                  <circle
                    className="cb-figure-part"
                    cx="534"
                    cy="188"
                    r="11"
                    fill={PALETTE.butter}
                  />
                </svg>
              </div>

              {/* Lower White Band */}
              <div className="bg-white px-6 sm:px-10 lg:px-14 py-7 sm:py-9 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
                <div className="lg:col-span-6 overflow-hidden">
                  <h2 className="cb-band-reveal font-display text-4xl sm:text-6xl lg:text-[68px] font-semibold leading-[0.95] tracking-[-0.03em] text-[#383030]">
                    From unverified
                    <br />
                    to ready
                  </h2>
                </div>
                <div className="lg:col-span-6 lg:pl-8 overflow-hidden space-y-2">
                  <p className="cb-band-reveal text-[17px] sm:text-[18px] font-semibold text-[#383030]">
                    90.3% abandoned applications over deadlines or confusing admin.
                  </p>
                  <p className="cb-band-reveal text-[15px] sm:text-[16px] text-[#707070] leading-relaxed">
                    Reuse verified documents across applications, see expiry
                    warnings early, and get D-7, D-3, and D-1 reminders that
                    name the exact file still missing.
                  </p>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Bottom Subtle Slide Selector & Mobile Controls */}
        <div className="bg-white px-6 sm:px-10 lg:px-14 pb-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5" role="tablist" aria-label="Hero slides">
            {([0, 1, 2] as HeroSlide[]).map((idx) => {
              const active = activeSlide === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => goToSlide(idx)}
                  className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer"
                  style={{
                    backgroundColor: active ? PALETTE.ink : PALETTE.creamDeep,
                    color: active ? "#FFFFFF" : PALETTE.ink,
                  }}
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{
                      backgroundColor:
                        idx === 0
                          ? PALETTE.butter
                          : idx === 1
                            ? PALETTE.mint
                            : PALETTE.vermilion,
                    }}
                  />
                  <span>{SLIDE_NAMES[idx]}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <a
              href="#discover"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("discover");
              }}
              className="text-xs sm:text-sm font-medium text-[#3658D3] hover:text-[#383030] transition-colors"
            >
              Preview opportunities ↓
            </a>

            <div className="flex lg:hidden items-center gap-1 ml-2">
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous slide"
                className="w-8 h-8 rounded-full bg-[#F6F0E5] flex items-center justify-center text-[#383030] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next slide"
                className="w-8 h-8 rounded-full bg-[#F6F0E5] flex items-center justify-center text-[#383030] cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* EYE / IRIS TRANSITION OVERLAY (Replicates Nod Video 00:12-00:19) */}
        <div
          ref={eyeOverlayRef}
          className="absolute inset-0 z-30 bg-[#383030] flex items-center justify-center pointer-events-none opacity-0"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 800 320"
            className="w-[82%] max-w-[760px] h-auto overflow-visible"
          >
            <defs>
              <clipPath id="cb-eye-clip">
                <path d="M 30 160 Q 400 -40 770 160 Q 400 360 30 160 Z" />
              </clipPath>
            </defs>
            <path
              ref={eyePathRef}
              d="M 30 160 Q 400 -40 770 160 Q 400 360 30 160 Z"
              fill={PALETTE.white}
            />
            <g clipPath="url(#cb-eye-clip)">
              <circle
                ref={eyeIrisRef}
                cx="400"
                cy="160"
                r="102"
                fill={PALETTE.coral}
              />
            </g>
          </svg>
        </div>
      </div>
    </section>
  );
}
