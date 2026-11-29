"use client";

import React, { useEffect, useMemo, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { INITIAL_OPPORTUNITIES } from "@/data/opportunities";
import { INITIAL_STUDENT } from "@/data/student";
import { INITIAL_DOCUMENTS } from "@/data/documents";
import { INITIAL_DEMO_DATE, daysUntil } from "@/lib/clock";
import { evaluateOpportunity } from "@/lib/eligibility";
import {
  CATEGORY_COLORS,
  CategoryGlyph,
  PALETTE,
  StatusShape,
} from "@/components/ui/Shapes";
import { VerificationBadge } from "@/components/ui/Badges";
import { LandingSessionCta } from "@/components/landing/LandingSessionCta";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

const PREVIEW_IDS = [
  "technova-summer-internship",
  "bright-future-scholarship-2027",
  "national-cybersecurity-ctf",
  "asean-student-exchange-2027",
] as const;

const MOSAIC_TILES = [
  { label: "Scholarships", fill: PALETTE.cobalt, shape: "half" },
  { label: "Internships", fill: PALETTE.mint, shape: "square" },
  { label: "Competitions", fill: PALETTE.vermilion, shape: "triangle" },
  { label: "Exchange", fill: PALETTE.sky, shape: "circle" },
  { label: "Leadership", fill: PALETTE.butter, shape: "quarter" },
  { label: "Hackathons", fill: PALETTE.peach, shape: "pill" },
] as const;

/**
 * Landing "#discover" preview section.
 * Reuses deterministic dummy data + the live eligibility engine to preview
 * colored geometric category tiles and 4 sample opportunity cards with
 * Met / Unmet / Unverified shape strips — without navigating into the app.
 */
export function LandingDiscoverSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const reducedMotion = useReducedMotion();

  const sampleCards = useMemo(() => {
    return PREVIEW_IDS.map((id) => {
      const opp = INITIAL_OPPORTUNITIES.find((o) => o.id === id)!;
      const evaluation = evaluateOpportunity(
        opp,
        INITIAL_STUDENT,
        INITIAL_DOCUMENTS,
        INITIAL_DEMO_DATE
      );
      const daysLeft = daysUntil(opp.deadline, INITIAL_DEMO_DATE);
      return { opp, evaluation, daysLeft };
    });
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>(".cb-landing-opp-card");
      gsap.from(cards, {
        y: 26,
        opacity: 0,
        duration: 0.58,
        stagger: 0.09,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 78%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="discover"
      ref={sectionRef}
      className="py-20 sm:py-28 px-4 sm:px-8 lg:px-14 max-w-[1340px] mx-auto space-y-12"
    >
      {/* Asymmetric Nod Header + Colored Tile Composition */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
        <div className="lg:col-span-6">
          <h2 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-semibold leading-[0.98] text-[#383030]">
            12 opportunities, every rule checked in the open
          </h2>
          <p className="text-[16px] sm:text-[17px] text-[#707070] mt-4 leading-relaxed max-w-xl">
            Every scholarship, internship, competition, and exchange listing is
            scored live against your profile with flat geometric shapes so you
            know immediately what passes, what is missing, and what still needs
            confirmation.
          </p>
        </div>

        {/* Colored Geometric Category Tile Composition */}
        <div className="lg:col-span-6">
          <div className="rounded-[28px] bg-white p-4 sm:p-5 grid grid-cols-3 sm:grid-cols-6 gap-3">
            {MOSAIC_TILES.map((tile) => (
              <div
                key={tile.label}
                className="flex flex-col items-center gap-2 text-center"
              >
                <div
                  className="w-full aspect-square rounded-[20px] flex items-center justify-center"
                  style={{ backgroundColor: tile.fill }}
                  aria-hidden="true"
                >
                  <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                    {tile.shape === "half" && (
                      <path d="M 3 19 A 11 11 0 0 1 25 19 Z" fill="#FFFFFF" />
                    )}
                    {tile.shape === "square" && (
                      <rect x="5" y="5" width="18" height="18" rx="6" fill="#383030" />
                    )}
                    {tile.shape === "triangle" && (
                      <polygon points="14,4 25,23 3,23" fill="#FFD37D" />
                    )}
                    {tile.shape === "circle" && (
                      <circle cx="14" cy="14" r="9.5" fill="#FFFFFF" />
                    )}
                    {tile.shape === "quarter" && (
                      <path d="M 5 5 H 23 V 23 A 18 18 0 0 1 5 5 Z" fill="#383030" />
                    )}
                    {tile.shape === "pill" && (
                      <rect x="3" y="8" width="22" height="12" rx="6" fill="#383030" />
                    )}
                  </svg>
                </div>
                <span className="text-[12px] font-medium text-[#383030]">
                  {tile.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4 Sample Opportunity Preview Cards with Met / Unmet / Unverified Shape Strips */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {sampleCards.map(({ opp, evaluation, daysLeft }) => {
          const catStyle =
            CATEGORY_COLORS[opp.category] ?? CATEGORY_COLORS.Scholarship;
          return (
            <article
              key={opp.id}
              className="cb-landing-opp-card rounded-[28px] bg-white p-6 sm:p-7 flex flex-col justify-between gap-6"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span
                      className="w-11 h-11 rounded-[16px] flex items-center justify-center shrink-0"
                      style={{ backgroundColor: catStyle.bg }}
                    >
                      <CategoryGlyph category={opp.category} size={22} />
                    </span>
                    <div>
                      <span className="text-xs font-medium text-[#707070]">
                        {opp.category} · {opp.organizer}
                      </span>
                      <div className="mt-0.5">
                        <VerificationBadge status={opp.verification} />
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="font-display text-4xl font-semibold leading-none text-[#383030]">
                      {evaluation.matchScore}%
                    </p>
                    <p className="text-xs text-[#707070] mt-1">
                      {daysLeft} days left
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="font-display text-2xl font-semibold text-[#383030] leading-snug">
                    {opp.title}
                  </h3>
                  <p className="text-[15px] text-[#707070] mt-1.5 leading-relaxed">
                    {opp.summary}
                  </p>
                </div>
              </div>

              {/* Met / Unverified / Unmet Shape Strip */}
              <div className="pt-4 border-t border-[#F2ECE2] flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium text-[#383030]">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D9F0EA] px-3 py-1">
                    <StatusShape status="met" size={11} />
                    {evaluation.metCount} Met
                  </span>
                  {evaluation.unverifiedCount > 0 && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0CC] px-3 py-1">
                      <StatusShape status="unverified" size={11} />
                      {evaluation.unverifiedCount} Unverified
                    </span>
                  )}
                  {evaluation.unmetCount > 0 && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFDAD6] px-3 py-1">
                      <StatusShape status="unmet" size={11} />
                      {evaluation.unmetCount} Unmet
                    </span>
                  )}
                </div>

                <span className="text-xs font-medium text-[#707070]">
                  Docs {evaluation.documentReadiness.readyCount}/
                  {evaluation.documentReadiness.totalCount} ready
                </span>
              </div>
            </article>
          );
        })}
      </div>

      {/* Quiet Preview Footer Row */}
      <div className="rounded-[28px] bg-[#F6F0E5] px-6 sm:px-8 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <p className="text-[15px] text-[#383030]">
          Preview scored against Raka Pratama&apos;s sample profile (Computer
          Engineering, Sem 3, GPA 3.62).
        </p>
        <LandingSessionCta variant="nav" />
      </div>
    </section>
  );
}
