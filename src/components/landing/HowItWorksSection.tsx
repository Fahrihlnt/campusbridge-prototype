"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PALETTE, StatusShape } from "@/components/ui/Shapes";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

const FOUR_STEPS = [
  {
    num: "01",
    title: "Profile",
    color: PALETTE.butter,
    shape: "circle",
    copy: "Enter GPA, semester, skills, and language test once. Blank fields stay honest instead of rejecting you.",
  },
  {
    num: "02",
    title: "Check",
    color: PALETTE.mint,
    shape: "half",
    copy: "Our rule engine checks every requirement live as Met, Unmet, or Unverified with plain-language reasons.",
  },
  {
    num: "03",
    title: "Prepare",
    color: PALETTE.sky,
    shape: "square",
    copy: "Upload reusable documents once, catch expiring certificates early, and turn gaps into a dated checklist.",
  },
  {
    num: "04",
    title: "Track",
    color: PALETTE.peach,
    shape: "triangle",
    copy: "Drag applications across columns and receive D-7, D-3, and D-1 reminders naming what is still missing.",
  },
] as const;

export function HowItWorksSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    const ctx = gsap.context(() => {
      const steps = gsap.utils.toArray<HTMLElement>(".cb-step-node-card");
      gsap.from(steps, {
        y: 28,
        opacity: 0,
        duration: 0.6,
        stagger: 0.11,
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
      id="how-it-works"
      ref={sectionRef}
      className="py-12 sm:py-16 px-4 sm:px-8 lg:px-14 max-w-[1340px] mx-auto space-y-16"
    >
      {/* 4-Step Horizontal Node Line */}
      <div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-12">
          <div className="lg:col-span-6">
            <h2 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-semibold leading-[0.98] text-[#383030]">
              How it works
            </h2>
          </div>
          <div className="lg:col-span-6">
            <p className="text-[16px] sm:text-[17px] text-[#707070] leading-relaxed">
              Four flat steps connecting discovery directly to submission —
              every decision backed by inspectable rules and original listing
              sources.
            </p>
          </div>
        </div>

        {/* Continuous horizontal charcoal line with node circles (desktop) */}
        <div className="relative">
          <div
            className="hidden lg:block absolute top-[34px] left-[6%] right-[6%] h-[2px] bg-[#383030]"
            aria-hidden="true"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {FOUR_STEPS.map((step) => (
              <div
                key={step.num}
                className="cb-step-node-card relative flex flex-col"
              >
                {/* Node Circle sitting on the horizontal line */}
                <div className="flex items-center gap-3 mb-6 relative z-10">
                  <div
                    className="w-[68px] h-[68px] rounded-[22px] flex items-center justify-center shrink-0"
                    style={{ backgroundColor: step.color }}
                  >
                    <svg width="30" height="30" viewBox="0 0 30 30" fill="none" aria-hidden="true">
                      {step.shape === "circle" && (
                        <circle cx="15" cy="15" r="10" fill={PALETTE.ink} />
                      )}
                      {step.shape === "half" && (
                        <path d="M 4 20 A 11 11 0 0 1 26 20 Z" fill={PALETTE.ink} />
                      )}
                      {step.shape === "square" && (
                        <rect x="5" y="5" width="20" height="20" rx="6" fill={PALETTE.ink} />
                      )}
                      {step.shape === "triangle" && (
                        <polygon points="15,4 26,25 4,25" fill={PALETTE.ink} />
                      )}
                    </svg>
                  </div>
                  <span className="w-3.5 h-3.5 rounded-full bg-white border-[2px] border-[#383030] hidden lg:inline-block" />
                </div>

                <div className="rounded-[28px] bg-white p-6 flex-1">
                  <span className="text-sm font-semibold text-[#9E9D9C]">
                    {step.num}
                  </span>
                  <h3 className="font-display text-2xl font-semibold text-[#383030] mt-1">
                    {step.title}
                  </h3>
                  <p className="text-[15px] text-[#707070] mt-2.5 leading-relaxed">
                    {step.copy}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live Preview Strip: Shape Status Legend (Met / Unmet / Unverified / Planned) */}
      <div className="rounded-[32px] bg-[#F6F0E5] p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-5">
          <h3 className="font-display text-3xl sm:text-4xl font-semibold text-[#383030] leading-tight">
            Shapes you can read in one second
          </h3>
          <p className="text-[16px] text-[#707070] mt-3 leading-relaxed">
            Status never relies on color alone. Every requirement uses a
            distinct geometric mark and a plain-language reason.
          </p>
        </div>

        <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          {(
            [
              ["met", "Met", "Rule passed"],
              ["unmet", "Unmet", "Missing or short"],
              ["unverified", "Unverified", "Fill field to check"],
              ["planned", "Planned", "Post-semifinal mock"],
            ] as const
          ).map(([status, label, desc]) => (
            <div
              key={status}
              className="rounded-[24px] bg-white p-5 flex flex-col justify-between gap-4"
            >
              <StatusShape status={status} size={26} />
              <div>
                <p className="font-display font-semibold text-base text-[#383030]">
                  {label}
                </p>
                <p className="text-xs text-[#707070] mt-0.5">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
