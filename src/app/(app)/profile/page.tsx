"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, X } from "lucide-react";
import { useCampusBridgeStore } from "@/store/useCampusBridgeStore";
import { computeProfileCompleteness } from "@/lib/eligibility";
import { formatDemoDate, isExpiringSoon } from "@/lib/clock";
import { PALETTE, PillMeter, StatusShape } from "@/components/ui/Shapes";
import { PillButton } from "@/components/ui/PillButton";
import {
  ScreenHelpButton,
  ScreenTourTrigger,
} from "@/components/tutorial/ScreenHelpButton";
import { cn } from "@/lib/utils";

export default function ProfilePage() {
  const student = useCampusBridgeStore((s) => s.student);
  const documents = useCampusBridgeStore((s) => s.documents);
  const currentDate = useCampusBridgeStore((s) => s.currentDate);
  const updateStudent = useCampusBridgeStore((s) => s.updateStudent);
  const pushToast = useCampusBridgeStore((s) => s.pushToast);

  const [newSkill, setNewSkill] = useState("");
  const [highlighted, setHighlighted] = useState<string | null>(null);

  useEffect(() => {
    const focusField = new URLSearchParams(window.location.search).get("focus");
    if (!focusField) return;
    setHighlighted(focusField);
    const el = document.getElementById(`field-${focusField}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      const input = el.querySelector("input");
      if (input instanceof HTMLInputElement) {
        setTimeout(() => input.focus(), 350);
      }
    }
    const timer = setTimeout(() => setHighlighted(null), 4000);
    return () => clearTimeout(timer);
  }, []);

  const completeness = computeProfileCompleteness(student, documents);
  const filledCount = 10 - completeness.missingFields.length;
  const toeflExpiry = isExpiringSoon(student.toeflValidUntil, currentDate);

  const addSkill = () => {
    const trimmed = newSkill.trim();
    if (!trimmed) return;
    if (!student.skills.includes(trimmed)) {
      updateStudent({ skills: [...student.skills, trimmed] });
      pushToast({
        title: `Added skill "${trimmed}"`,
        description: "All 12 opportunities re-evaluated automatically.",
        variant: "success",
      });
    }
    setNewSkill("");
  };

  return (
    <div className="space-y-9 pb-16">
      <ScreenTourTrigger tourId="profile" />

      {/* Asymmetric Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
        <div className="lg:col-span-7">
          <h1 className="font-display text-5xl sm:text-6xl font-semibold leading-[0.95] text-[#383030]">
            {student.name}
          </h1>
          <p className="text-[16px] text-[#707070] mt-2">
            {student.major} · Semester {student.semester} · GPA{" "}
            {student.gpa.toFixed(2)} — edits re-evaluate all 12 listings live.
          </p>
        </div>

        <div className="lg:col-span-5 flex flex-wrap items-center lg:justify-end gap-2.5">
          <Link href="/onboarding">
            <PillButton variant="secondary" size="sm">
              Re-run onboarding
            </PillButton>
          </Link>
          <Link href="/documents">
            <PillButton variant="dark" size="sm">
              Documents
            </PillButton>
          </Link>
          <ScreenHelpButton screenId="profile" />
        </div>
      </div>

      {/* Completeness Pill Row */}
      <section
        data-tour="profile-completeness"
        className="rounded-[32px] bg-[#FDFAF5] p-7 flex flex-col md:flex-row md:items-center justify-between gap-6"
      >
        <div className="space-y-3">
          <div className="flex items-baseline gap-3">
            <span className="font-display text-5xl font-semibold text-[#383030] leading-none">
              {filledCount}/10
            </span>
            <span className="text-sm text-[#707070]">profile dimensions verified</span>
          </div>
          <PillMeter
            filled={filledCount}
            total={10}
            fillColor={PALETTE.mint}
            emptyColor="#E5DFD5"
            size="lg"
          />
        </div>

        <div className="max-w-md text-sm text-[#707070] leading-relaxed">
          {completeness.missingFields.length > 0 ? (
            <>
              Missing:{" "}
              <strong className="text-[#383030] font-medium">
                {completeness.missingFields.join(", ")}
              </strong>
              . Filling these turns butter half-circles into mint circles live.
            </>
          ) : (
            <span className="text-[#383030] font-medium">
              All core profile fields are complete.
            </span>
          )}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Academic & Identity */}
        <section className="rounded-[28px] bg-[#FDFAF5] p-6 sm:p-7 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#383030]">
            Academic background
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#707070] mb-1">
                Full name
              </label>
              <input
                type="text"
                value={student.name}
                onChange={(e) => updateStudent({ name: e.target.value })}
                className="w-full rounded-2xl bg-white border border-[#E5DFD5] px-4 py-2.5 text-sm text-[#383030]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#707070] mb-1">
                University
              </label>
              <input
                type="text"
                value={student.university}
                onChange={(e) => updateStudent({ university: e.target.value })}
                className="w-full rounded-2xl bg-white border border-[#E5DFD5] px-4 py-2.5 text-sm text-[#383030]"
              />
            </div>
            <div id="field-major">
              <label className="block text-xs font-medium text-[#707070] mb-1">
                Major
              </label>
              <input
                type="text"
                value={student.major}
                onChange={(e) => updateStudent({ major: e.target.value })}
                className="w-full rounded-2xl bg-white border border-[#E5DFD5] px-4 py-2.5 text-sm text-[#383030]"
              />
            </div>
            <div id="field-citizenship">
              <label className="block text-xs font-medium text-[#707070] mb-1">
                Citizenship
              </label>
              <input
                type="text"
                value={student.citizenship}
                onChange={(e) => updateStudent({ citizenship: e.target.value })}
                className="w-full rounded-2xl bg-white border border-[#E5DFD5] px-4 py-2.5 text-sm text-[#383030]"
              />
            </div>
            <div id="field-semester">
              <label className="block text-xs font-medium text-[#707070] mb-1">
                Semester
              </label>
              <input
                type="number"
                min={1}
                max={14}
                value={student.semester}
                onChange={(e) =>
                  updateStudent({ semester: Number(e.target.value) || 1 })
                }
                className="w-full rounded-2xl bg-white border border-[#E5DFD5] px-4 py-2.5 text-sm text-[#383030]"
              />
            </div>
            <div id="field-gpa">
              <label className="block text-xs font-medium text-[#707070] mb-1">
                Cumulative GPA
              </label>
              <input
                type="number"
                step="0.01"
                min={0}
                max={4}
                value={student.gpa}
                onChange={(e) =>
                  updateStudent({ gpa: Number(e.target.value) || 0 })
                }
                className="w-full rounded-2xl bg-white border border-[#E5DFD5] px-4 py-2.5 text-sm text-[#383030]"
              />
            </div>
          </div>
        </section>

        {/* Empty Fields Causing Unverified Status */}
        <section
          data-tour="profile-unverified-fields"
          className="rounded-[28px] bg-[#FDFAF5] p-6 sm:p-7 space-y-4"
        >
          <h2 className="font-display text-2xl font-semibold text-[#383030]">
            Experience and availability
          </h2>

          <div
            id="field-organizationalExperienceMonths"
            className={cn(
              "rounded-[22px] p-4 space-y-2.5 transition-colors",
              student.organizationalExperienceMonths === null
                ? "bg-[#FFF2D4]"
                : "bg-[#E7F5F0]",
              highlighted === "organizationalExperienceMonths" &&
                "ring-2 ring-[#383030]"
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <label className="text-sm font-semibold text-[#383030] inline-flex items-center gap-2">
                <StatusShape
                  status={
                    student.organizationalExperienceMonths === null
                      ? "unverified"
                      : "met"
                  }
                  size={14}
                />
                Organizational experience (months)
              </label>
              <span className="text-xs text-[#707070]">
                {student.organizationalExperienceMonths === null
                  ? "Empty → Unverified"
                  : `${student.organizationalExperienceMonths} months`}
              </span>
            </div>
            <div className="flex gap-2">
              <input
                type="number"
                min={0}
                placeholder="14"
                value={student.organizationalExperienceMonths ?? ""}
                onChange={(e) =>
                  updateStudent({
                    organizationalExperienceMonths: e.target.value
                      ? Number(e.target.value)
                      : null,
                  })
                }
                className="w-24 rounded-2xl bg-white px-3.5 py-2 text-sm text-[#383030]"
              />
              <input
                type="text"
                placeholder="Role and organization..."
                value={student.organizationalExperienceNote}
                onChange={(e) =>
                  updateStudent({
                    organizationalExperienceNote: e.target.value,
                  })
                }
                className="flex-1 rounded-2xl bg-white px-3.5 py-2 text-sm text-[#383030]"
              />
            </div>
          </div>

          <div
            id="field-availabilityMonths"
            className={cn(
              "rounded-[22px] p-4 space-y-2.5 transition-colors",
              student.availabilityMonths === null
                ? "bg-[#FFF2D4]"
                : "bg-[#E7F5F0]",
              highlighted === "availabilityMonths" && "ring-2 ring-[#383030]"
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <label className="text-sm font-semibold text-[#383030] inline-flex items-center gap-2">
                <StatusShape
                  status={student.availabilityMonths === null ? "unverified" : "met"}
                  size={14}
                />
                Full-time internship availability (months)
              </label>
              <span className="text-xs text-[#707070]">
                {student.availabilityMonths === null
                  ? "Empty → Unverified"
                  : `${student.availabilityMonths} months`}
              </span>
            </div>
            <div className="flex gap-2">
              <input
                type="number"
                min={0}
                placeholder="3"
                value={student.availabilityMonths ?? ""}
                onChange={(e) =>
                  updateStudent({
                    availabilityMonths: e.target.value
                      ? Number(e.target.value)
                      : null,
                  })
                }
                className="w-24 rounded-2xl bg-white px-3.5 py-2 text-sm text-[#383030]"
              />
              <input
                type="text"
                placeholder="e.g. Available Jun–Aug 2027"
                value={student.availabilityNote}
                onChange={(e) =>
                  updateStudent({ availabilityNote: e.target.value })
                }
                className="flex-1 rounded-2xl bg-white px-3.5 py-2 text-sm text-[#383030]"
              />
            </div>
          </div>
        </section>

        {/* Language & Mobility */}
        <section className="rounded-[28px] bg-[#FDFAF5] p-6 sm:p-7 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#383030]">
            Language and passport
          </h2>

          <div id="field-toeflItp" className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#707070] mb-1">
                TOEFL ITP score
              </label>
              <input
                type="number"
                min={310}
                max={677}
                value={student.toeflItp ?? ""}
                onChange={(e) =>
                  updateStudent({
                    toeflItp: e.target.value ? Number(e.target.value) : null,
                  })
                }
                className="w-full rounded-2xl bg-white border border-[#E5DFD5] px-4 py-2.5 text-sm text-[#383030]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#707070] mb-1">
                Valid until
              </label>
              <input
                type="date"
                value={student.toeflValidUntil ?? ""}
                onChange={(e) =>
                  updateStudent({ toeflValidUntil: e.target.value || null })
                }
                className="w-full rounded-2xl bg-white border border-[#E5DFD5] px-4 py-2.5 text-sm text-[#383030]"
              />
            </div>
          </div>

          {student.toeflValidUntil && toeflExpiry.expiringSoon && (
            <p className="rounded-2xl bg-[#FFF2D4] px-4 py-3 text-xs text-[#383030] leading-relaxed">
              Your TOEFL expires {formatDemoDate(student.toeflValidUntil)}.
              Exchange programs usually want 6 months of validity.
            </p>
          )}

          <div
            id="field-hasPassport"
            className="flex items-center justify-between rounded-2xl bg-white px-4 py-3.5"
          >
            <div>
              <p className="text-sm font-semibold text-[#383030]">
                Valid passport ready
              </p>
              <p className="text-xs text-[#707070]">
                Required for ASEAN and East Asia exchanges
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={student.hasPassport}
              onClick={() => updateStudent({ hasPassport: !student.hasPassport })}
              className={cn(
                "w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer",
                student.hasPassport ? "bg-[#77C6B3]" : "bg-[#E5DFD5]"
              )}
            >
              <span
                className={cn(
                  "block w-5 h-5 rounded-full bg-white transition-transform",
                  student.hasPassport ? "translate-x-5" : "translate-x-0"
                )}
              />
            </button>
          </div>
        </section>

        {/* Skills & Past Track Record */}
        <section
          id="field-skills"
          className="rounded-[28px] bg-[#FDFAF5] p-6 sm:p-7 space-y-4"
        >
          <h2 className="font-display text-2xl font-semibold text-[#383030]">
            Skills and track record
          </h2>

          <div className="flex flex-wrap gap-2">
            {student.skills.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-medium text-[#383030]"
              >
                {skill}
                <button
                  type="button"
                  onClick={() =>
                    updateStudent({
                      skills: student.skills.filter((s) => s !== skill),
                    })
                  }
                  aria-label={`Remove ${skill}`}
                  className="text-[#9E9D9C] hover:text-[#383030] cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Add skill (e.g. Node.js, Docker)..."
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addSkill();
                }
              }}
              className="flex-1 rounded-full bg-white border border-[#E5DFD5] px-4 py-2 text-sm text-[#383030]"
            />
            <PillButton variant="dark" size="sm" onClick={addSkill}>
              <Plus className="w-4 h-4" />
              Add
            </PillButton>
          </div>

          <div className="space-y-2 pt-2">
            {student.experiences.map((exp) => (
              <div key={exp.id} className="rounded-2xl bg-white px-4 py-3 text-xs">
                <p className="font-semibold text-[#383030]">{exp.title}</p>
                <p className="text-[#707070] mt-0.5">
                  {exp.organization} · {exp.highlight}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="flex justify-end">
        <PillButton
          data-tour="profile-confirm-btn"
          variant="primary"
          size="md"
          onClick={() =>
            pushToast({
              title: "Profile synced",
              description: "Every opportunity match score is up to date.",
              variant: "success",
            })
          }
        >
          Confirm and re-check all opportunities
        </PillButton>
      </div>
    </div>
  );
}
