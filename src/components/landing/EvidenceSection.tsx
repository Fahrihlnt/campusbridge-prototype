"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { PALETTE } from "@/components/ui/Shapes";

gsap.registerPlugin(ScrollTrigger);

const SURVEY_BLOCKS = [
  {
    id: "confused",
    value: 96.8,
    bg: "#FFDAD6",
    shapeColor: PALETTE.vermilion,
    headline: "Feel confused about where to start",
    body: "Students find opportunities scattered across Instagram stories, group chats, and faculty websites without a clear starting checklist.",
    shape: "half",
  },
  {
    id: "unclear",
    value: 90.3,
    bg: "#FFF0CC",
    shapeColor: PALETTE.cobalt,
    headline: "Say organizers rarely state eligibility clearly",
    body: "Ambiguous wording around team sizes, semester cutoffs, and required proof leaves undergraduates guessing whether they even qualify.",
    shape: "circle",
  },
  {
    id: "abandoned",
    value: 90.3,
    bg: "#DCE8FA",
    shapeColor: PALETTE.mint,
    headline: "Abandoned applications over deadlines or admin",
    body: "Missing recommendation letters, expired language certificates, and overlapping due dates cause strong applicants to quit halfway.",
    shape: "triangle",
  },
] as const;

export function EvidenceSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const ctx = gsap.context(() => {
      const blocks = gsap.utils.toArray<HTMLElement>(".cb-evidence-block");
      const nums = gsap.utils.toArray<HTMLElement>(".cb-evidence-num");

      if (reducedMotion) {
        nums.forEach((el) => {
          el.textContent = `${Number(el.dataset.target).toFixed(1)}%`;
        });
        return;
      }

      gsap.from(blocks, {
        y: 34,
        opacity: 0,
        duration: 0.65,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
          once: true,
        },
      });

      nums.forEach((el) => {
        const target = Number(el.dataset.target ?? "0");
        const proxy = { val: 0 };
        gsap.to(proxy, {
          val: target,
          duration: 1.25,
          ease: "power2.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 80%",
            once: true,
          },
          onUpdate: () => {
            el.textContent = `${proxy.val.toFixed(1)}%`;
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="evidence"
      ref={sectionRef}
      className="py-20 sm:py-28 px-4 sm:px-8 lg:px-14 max-w-[1340px] mx-auto"
    >
      {/* Asymmetric Nod Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-12">
        <div className="lg:col-span-7">
          <h2 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-semibold leading-[0.98] text-[#383030]">
            The problem, in numbers
          </h2>
        </div>
        <div className="lg:col-span-5">
          <p className="text-[16px] sm:text-[17px] text-[#707070] leading-relaxed">
            Before designing CAMPUSBRIDGE, we surveyed{" "}
            <strong className="text-[#383030] font-semibold">
              31 undergraduate students
            </strong>
            . The conclusion was clear: students do not need another passive
            feed of links — they need an explainable eligibility tool.
          </p>
        </div>
      </div>

      {/* 3 Asymmetric Large Flat Color Blocks */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {SURVEY_BLOCKS.map((item, idx) => (
          <article
            key={item.id}
            className={`cb-evidence-block relative overflow-hidden rounded-[32px] p-8 sm:p-10 flex flex-col justify-between min-h-[310px] ${
              idx === 0 ? "lg:col-span-5" : idx === 1 ? "lg:col-span-4" : "lg:col-span-3"
            }`}
            style={{ backgroundColor: item.bg }}
          >
            {/* Cropped geometric corner shape */}
            <svg
              width="120"
              height="120"
              viewBox="0 0 120 120"
              fill="none"
              aria-hidden="true"
              className="absolute -top-6 -right-6 pointer-events-none"
            >
              {item.shape === "half" && (
                <path
                  d="M 10 90 A 55 55 0 0 1 120 90 Z"
                  fill={item.shapeColor}
                />
              )}
              {item.shape === "circle" && (
                <circle cx="72" cy="48" r="46" fill={item.shapeColor} />
              )}
              {item.shape === "triangle" && (
                <polygon points="65,12 118,104 12,104" fill={item.shapeColor} />
              )}
            </svg>

            <div className="relative z-10">
              <p
                className="cb-evidence-num font-display text-6xl sm:text-7xl lg:text-[84px] font-semibold leading-[0.88] tracking-[-0.035em] text-[#383030]"
                data-target={item.value}
              >
                {reducedMotion ? `${item.value.toFixed(1)}%` : "0.0%"}
              </p>
              <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#383030] mt-5 leading-snug max-w-xs">
                {item.headline}
              </h3>
            </div>

            <p className="relative z-10 text-[15px] text-[#383030]/80 mt-5 leading-relaxed">
              {item.body}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
