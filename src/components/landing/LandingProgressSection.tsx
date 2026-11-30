"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FEATURE_MATRIX } from "@/lib/progressData";
import { StatusBadge } from "@/components/ui/Badges";
import { StatusShape } from "@/components/ui/Shapes";
import { LandingSessionCta } from "@/components/landing/LandingSessionCta";
import {
  LANDING_ANCHORS,
  useLandingNav,
} from "@/components/landing/LandingScrollNav";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

/**
 * Landing "#progress" section ("What is built, what is next")
 * plus the final Cobalt CTA band and minimal footer.
 */
export function LandingProgressSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const reducedMotion = useReducedMotion();
  const { scrollToSection } = useLandingNav();

  const implemented = FEATURE_MATRIX.filter(
    (f) => f.status === "implemented" || f.status === "prototype"
  );
  const mocksAndPlanned = FEATURE_MATRIX.filter(
    (f) => f.status === "mock" || f.status === "planned"
  );
  const mockCount = FEATURE_MATRIX.filter((f) => f.status === "mock").length;
  const plannedCount = FEATURE_MATRIX.filter(
    (f) => f.status === "planned"
  ).length;

  useEffect(() => {
    if (reducedMotion) return;
    const ctx = gsap.context(() => {
      const cols = gsap.utils.toArray<HTMLElement>(".cb-progress-panel");
      gsap.from(cols, {
        y: 26,
        opacity: 0,
        duration: 0.6,
        stagger: 0.12,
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
      id="progress"
      ref={sectionRef}
      className="pb-20 sm:pb-28 px-4 sm:px-8 lg:px-14 max-w-[1340px] mx-auto space-y-16"
    >
      {/* Header + Compact Summary Numbers */}
      <div className="space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-6">
            <h2 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-semibold leading-[0.98] text-[#383030]">
              What is built, what is next
            </h2>
          </div>
          <div className="lg:col-span-6">
            <p className="text-[16px] sm:text-[17px] text-[#707070] leading-relaxed">
              An honest breakdown of what runs live in this semifinal prototype
              versus what is mocked for UX validation or planned for the
              post-semifinal pilot.
            </p>
          </div>
        </div>

        {/* 3 Compact Summary Color Blocks */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="cb-progress-panel rounded-[26px] bg-[#D9F0EA] p-6">
            <p className="font-display text-5xl font-semibold leading-none text-[#383030]">
              {implemented.length}
            </p>
            <p className="font-display text-lg font-semibold text-[#383030] mt-2.5">
              Implemented modules
            </p>
            <p className="text-sm text-[#383030]/80 mt-1">
              Eligibility engine, document readiness, tiered reminders, tracker,
              roadmap, tutorials, and BridgeAI (early prototype).
            </p>
          </div>

          <div className="cb-progress-panel cb-planned-block p-6">
            <p className="font-display text-5xl font-semibold leading-none text-[#383030]">
              {mockCount}
            </p>
            <p className="font-display text-lg font-semibold text-[#383030] mt-2.5">
              Scripted prototype mock
            </p>
            <p className="text-sm text-[#707070] mt-1">
              Admin Curation panel is clearly badged Planned inside the
              workspace until campus curator roles go live.
            </p>
          </div>

          <div className="cb-progress-panel rounded-[26px] bg-[#DCE8FA] p-6">
            <p className="font-display text-5xl font-semibold leading-none text-[#383030]">
              {plannedCount}
            </p>
            <p className="font-display text-lg font-semibold text-[#383030] mt-2.5">
              Next phase milestones
            </p>
            <p className="text-sm text-[#383030]/80 mt-1">
              Verified source ingestion, BridgeAI pilot accuracy &amp; safety
              review, and Node/Express + PostgreSQL backend with SSO.
            </p>
          </div>
        </div>

        {/* Two-Column Compact Feature Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Implemented Column */}
          <div className="cb-progress-panel lg:col-span-7 rounded-[28px] bg-white p-6 sm:p-8 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#F2ECE2]">
              <h3 className="font-display text-2xl font-semibold text-[#383030]">
                Running live today
              </h3>
              <StatusBadge status="met" label="Implemented" size="sm" />
            </div>

            <ul className="divide-y divide-[#F2ECE2]">
              {implemented.map((item) => (
                <li key={item.feature} className="py-3.5 first:pt-1 last:pb-0">
                  <div className="flex items-start gap-3">
                    <span className="mt-1 shrink-0">
                      <StatusShape status="met" size={14} />
                    </span>
                    <div>
                      <p className="font-display font-semibold text-[16px] text-[#383030]">
                        {item.feature}
                      </p>
                      <p className="text-sm text-[#707070] mt-0.5 leading-relaxed">
                        {item.notes}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Planned & Mock Column */}
          <div className="cb-progress-panel lg:col-span-5 rounded-[28px] bg-[#F6F0E5] p-6 sm:p-8 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E5DFD5]">
              <h3 className="font-display text-2xl font-semibold text-[#383030]">
                Mocked &amp; planned next
              </h3>
              <StatusBadge status="planned" label="Planned" size="sm" />
            </div>

            <ul className="space-y-3">
              {mocksAndPlanned.map((item) => (
                <li
                  key={item.feature}
                  className="rounded-[20px] bg-white border border-dashed border-[#383030]/35 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-display font-semibold text-[15px] text-[#383030]">
                      {item.feature}
                    </p>
                    <span className="shrink-0 text-[11px] font-medium text-[#707070] rounded-full bg-[#F6F0E5] px-2.5 py-0.5">
                      {item.status === "mock" ? "Prototype mock" : "Next phase"}
                    </span>
                  </div>
                  <p className="text-[13px] text-[#707070] mt-1 leading-relaxed">
                    {item.notes}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Final Solid Cobalt CTA Band */}
      <div className="rounded-[36px] bg-[#3658D3] text-white p-8 sm:p-12 lg:p-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7">
          <h2 className="font-display text-4xl sm:text-5xl lg:text-[62px] font-semibold leading-[0.95] text-white">
            Walk through Raka&apos;s live student workspace
          </h2>
          <p className="text-[16px] sm:text-[17px] text-white/85 mt-4 max-w-xl leading-relaxed">
            Try onboarding, flip an Unverified requirement on TechNova Summer
            Internship to 100% Met, upload a missing recommendation letter, and
            fast-forward the demo clock by 3 days.
          </p>
        </div>

        <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3">
          <LandingSessionCta variant="hero-band" />
        </div>
      </div>

      {/* Clean Minimal Landing Footer (anchors + session CTA only) */}
      <footer className="pt-8 border-t border-[#E5DFD5] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-[#707070]">
        <div>
          <p className="font-semibold text-[#383030]">
            campusbridge · Team Hopeless Rom (GDG Bandung Semifinal)
          </p>
          <p className="text-[13px] mt-1">
            Inger Ludwig Azarya Sihombing (Leader), Alvia Setyani Putri, Fahri
            Halianto, Gabriel Alexander T Togatorop
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-6 text-[14px] font-medium text-[#383030]">
          {LANDING_ANCHORS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                scrollToSection(item.id);
              }}
              className="cb-link"
            >
              {item.label}
            </a>
          ))}
          <LandingSessionCta variant="text-link" />
        </div>
      </footer>
    </section>
  );
}
