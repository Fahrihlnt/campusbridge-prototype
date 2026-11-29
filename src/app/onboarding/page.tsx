"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Plus, X } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { PillButton } from "@/components/ui/PillButton";
import { DocumentStatusBadge } from "@/components/ui/Badges";
import { PALETTE, PillMeter } from "@/components/ui/Shapes";
import { TransitionLink } from "@/components/transitions/TransitionLink";
import { useCampusBridgeStore } from "@/store/useCampusBridgeStore";
import { computeProfileCompleteness } from "@/lib/eligibility";
import { DocumentId } from "@/types";
import { cn } from "@/lib/utils";

const STEPS = [
  "Academic basics",
  "Skills and language",
  "Experience and availability",
  "Quick document check",
];

const SUGGESTED_SKILLS = [
  "React",
  "Next.js",
  "Python",
  "Figma",
  "Network Security Basics",
  "Node.js",
  "TypeScript",
  "SQL",
];

const SUGGESTED_INTERESTS = [
  "Cybersecurity",
  "UI/UX",
  "Web Development",
  "Scholarships",
  "AI Research",
  "Exchange Programs",
  "Startups",
  "Leadership",
];

const SIMULATED_FILES: Record<DocumentId, string> = {
  cv: "Raka_Pratama_CV_2026.pdf",
  transcript: "Transcript_Sem3_RakaPratama.pdf",
  student_id: "KTM_Raka_Pratama.png",
  toefl_cert: "TOEFL_ITP_540_RakaPratama.pdf",
  portfolio: "Raka_UIUX_Web_Portfolio_2026.pdf",
  motivation_letter: "Motivation_Letter_Final_2026.pdf",
  recommendation_letter: "Recommendation_Letter_Dr_Budi.pdf",
  essay: "Leadership_Essay_Final.pdf",
  passport: "Passport_BioPage_Raka.pdf",
};

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [customSkill, setCustomSkill] = useState("");

  const hasHydrated = useCampusBridgeStore((s) => s._hasHydrated);
  const hasProfile = useCampusBridgeStore((s) => s.hasProfile);
  const nodeTransitionActive = useCampusBridgeStore(
    (s) => s.nodeTransition.active
  );
  const student = useCampusBridgeStore((s) => s.student);
  const documents = useCampusBridgeStore((s) => s.documents);
  const updateStudent = useCampusBridgeStore((s) => s.updateStudent);
  const completeOnboarding = useCampusBridgeStore((s) => s.completeOnboarding);
  const simulateDocumentUpload = useCampusBridgeStore(
    (s) => s.simulateDocumentUpload
  );
  const triggerNodeTransition = useCampusBridgeStore(
    (s) => s.triggerNodeTransition
  );

  // If the student already has a profile, redirect to /dashboard (profile editing lives in /profile)
  useEffect(() => {
    if (!hasHydrated) return;
    if (hasProfile && !nodeTransitionActive) {
      router.replace("/dashboard");
    }
  }, [hasHydrated, hasProfile, nodeTransitionActive, router]);

  const completeness = computeProfileCompleteness(student, documents);

  const toggleSkill = (skill: string) => {
    const exists = student.skills.includes(skill);
    updateStudent({
      skills: exists
        ? student.skills.filter((s) => s !== skill)
        : [...student.skills, skill],
    });
  };

  const addCustomSkill = () => {
    const clean = customSkill.trim();
    if (!clean) return;
    if (!student.skills.includes(clean)) {
      updateStudent({ skills: [...student.skills, clean] });
    }
    setCustomSkill("");
  };

  const toggleInterest = (interest: string) => {
    const exists = student.interests.includes(interest);
    updateStudent({
      interests: exists
        ? student.interests.filter((i) => i !== interest)
        : [...student.interests, interest],
    });
  };

  const handleFinish = () => {
    completeOnboarding();
    triggerNodeTransition("/dashboard", "Building your opportunity map...", true);
  };

  // Neutral shell before hydration or while redirecting to /dashboard
  if (!hasHydrated || (hasProfile && !nodeTransitionActive)) {
    return (
      <div
        className="min-h-screen bg-[#FFDAD6] p-3 sm:p-5 lg:p-8 flex items-center justify-center"
        aria-busy="true"
      >
        <div className="w-full max-w-4xl rounded-[32px] sm:rounded-[36px] bg-white min-h-[calc(100svh-3rem)]" />
      </div>
    );
  }

  return (
    <div
      data-transition-frame="true"
      className="min-h-screen bg-[#FFDAD6] p-3 sm:p-5 lg:p-8 flex items-center justify-center"
    >
      <div
        data-transition-content="true"
        className="w-full max-w-4xl rounded-[32px] sm:rounded-[36px] bg-white p-6 sm:p-10 lg:p-12 flex flex-col justify-between min-h-[calc(100svh-3rem)]"
      >
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#F2ECE2]">
          <TransitionLink href="/" aria-label="campusbridge home">
            <BrandLogo size={28} />
          </TransitionLink>
          <div className="flex items-center gap-4">
            <span className="hidden sm:inline text-xs text-[#707070]">
              Profile {completeness.percentage}% ready
            </span>
            <button
              type="button"
              onClick={handleFinish}
              className="text-sm font-medium text-[#3658D3] hover:text-[#383030] cursor-pointer"
            >
              Skip to dashboard →
            </button>
          </div>
        </header>

        {/* Step Pills */}
        <div className="py-6 space-y-3">
          <div className="flex flex-wrap gap-2">
            {STEPS.map((label, idx) => (
              <button
                key={label}
                type="button"
                onClick={() => setStep(idx)}
                className={cn(
                  "rounded-full px-4 py-1.5 text-xs font-medium cursor-pointer transition-colors",
                  step === idx
                    ? "bg-[#383030] text-white"
                    : idx < step
                      ? "bg-[#D9F0EA] text-[#383030]"
                      : "bg-[#F6F0E5] text-[#707070]"
                )}
              >
                {idx + 1}. {label}
              </button>
            ))}
          </div>
          <PillMeter
            filled={step + 1}
            total={STEPS.length}
            fillColor={PALETTE.cobalt}
            emptyColor="#F2ECE2"
            size="sm"
          />
        </div>

        {/* Step Body */}
        <main className="flex-1 py-2">
          {step === 0 && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#383030]">
                  Tell us your academic background
                </h1>
                <p className="text-[16px] text-[#707070] mt-2 max-w-2xl">
                  Pre-loaded with{" "}
                  <strong className="text-[#383030] font-semibold">
                    Raka Pratama
                  </strong>{" "}
                  for the demo. Change any value and all 12 listings re-check
                  automatically.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#707070] mb-1">
                    Full name
                  </label>
                  <input
                    type="text"
                    value={student.name}
                    onChange={(e) => updateStudent({ name: e.target.value })}
                    className="w-full rounded-2xl bg-[#FDFAF5] border border-[#E5DFD5] px-4 py-3 text-[15px] text-[#383030]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#707070] mb-1">
                    University
                  </label>
                  <input
                    type="text"
                    value={student.university}
                    onChange={(e) =>
                      updateStudent({ university: e.target.value })
                    }
                    className="w-full rounded-2xl bg-[#FDFAF5] border border-[#E5DFD5] px-4 py-3 text-[15px] text-[#383030]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#707070] mb-1">
                    Major
                  </label>
                  <input
                    type="text"
                    value={student.major}
                    onChange={(e) => updateStudent({ major: e.target.value })}
                    className="w-full rounded-2xl bg-[#FDFAF5] border border-[#E5DFD5] px-4 py-3 text-[15px] text-[#383030]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#707070] mb-1">
                    Citizenship
                  </label>
                  <input
                    type="text"
                    value={student.citizenship}
                    onChange={(e) =>
                      updateStudent({ citizenship: e.target.value })
                    }
                    className="w-full rounded-2xl bg-[#FDFAF5] border border-[#E5DFD5] px-4 py-3 text-[15px] text-[#383030]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#707070] mb-1">
                    Current semester
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={14}
                    value={student.semester}
                    onChange={(e) =>
                      updateStudent({ semester: Number(e.target.value) || 1 })
                    }
                    className="w-full rounded-2xl bg-[#FDFAF5] border border-[#E5DFD5] px-4 py-3 text-[15px] text-[#383030]"
                  />
                </div>
                <div>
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
                    className="w-full rounded-2xl bg-[#FDFAF5] border border-[#E5DFD5] px-4 py-3 text-[15px] text-[#383030]"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#383030]">
                  Skills, interests, and TOEFL score
                </h1>
                <p className="text-[16px] text-[#707070] mt-2">
                  Used directly by the rule engine to match technical skills and
                  track certificate expiration.
                </p>
              </div>

              <div className="space-y-3">
                <p className="text-sm font-semibold text-[#383030]">Skills</p>
                <div className="flex flex-wrap gap-2">
                  {Array.from(
                    new Set([...SUGGESTED_SKILLS, ...student.skills])
                  ).map((skill) => {
                    const selected = student.skills.includes(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => toggleSkill(skill)}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium cursor-pointer transition-colors",
                          selected
                            ? "bg-[#3658D3] text-white"
                            : "bg-[#F6F0E5] text-[#383030]"
                        )}
                      >
                        {skill}
                        {selected && <X className="w-3 h-3" />}
                      </button>
                    );
                  })}
                </div>
                <div className="flex gap-2 max-w-sm">
                  <input
                    type="text"
                    placeholder="Add custom skill..."
                    value={customSkill}
                    onChange={(e) => setCustomSkill(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addCustomSkill();
                      }
                    }}
                    className="flex-1 rounded-full bg-[#FDFAF5] border border-[#E5DFD5] px-4 py-2 text-xs text-[#383030]"
                  />
                  <PillButton variant="dark" size="sm" onClick={addCustomSkill}>
                    <Plus className="w-3.5 h-3.5" />
                    Add
                  </PillButton>
                </div>
              </div>

              <div className="space-y-2.5">
                <p className="text-sm font-semibold text-[#383030]">Interests</p>
                <div className="flex flex-wrap gap-2">
                  {SUGGESTED_INTERESTS.map((interest) => {
                    const selected = student.interests.includes(interest);
                    return (
                      <button
                        key={interest}
                        type="button"
                        onClick={() => toggleInterest(interest)}
                        className={cn(
                          "rounded-full px-4 py-1.5 text-xs font-medium cursor-pointer transition-colors",
                          selected
                            ? "bg-[#77C6B3] text-[#383030]"
                            : "bg-[#F6F0E5] text-[#707070]"
                        )}
                      >
                        {interest}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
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
                    className="w-full rounded-2xl bg-[#FDFAF5] border border-[#E5DFD5] px-4 py-3 text-sm text-[#383030]"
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
                    className="w-full rounded-2xl bg-[#FDFAF5] border border-[#E5DFD5] px-4 py-3 text-sm text-[#383030]"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#383030]">
                  Experience and optional availability
                </h1>
                <p className="text-[16px] text-[#707070] mt-2">
                  Blank fields stay honest as Unverified half-circles so you can
                  decide later whether an opportunity is worth filling in.
                </p>
              </div>

              <div className="rounded-[24px] bg-[#FFF2D4] p-4 text-sm text-[#383030]">
                Demo tip: leave organizational experience and internship
                availability blank here so you can watch Unverified flip live to
                Met on TechNova Summer Internship.
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#707070] mb-1">
                    Organizational experience (months, optional)
                  </label>
                  <input
                    type="number"
                    min={0}
                    placeholder="Leave blank for Unverified..."
                    value={student.organizationalExperienceMonths ?? ""}
                    onChange={(e) =>
                      updateStudent({
                        organizationalExperienceMonths: e.target.value
                          ? Number(e.target.value)
                          : null,
                      })
                    }
                    className="w-full rounded-2xl bg-[#FDFAF5] border border-[#E5DFD5] px-4 py-3 text-sm text-[#383030]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#707070] mb-1">
                    Internship availability (months, optional)
                  </label>
                  <input
                    type="number"
                    min={0}
                    placeholder="Leave blank for Unverified..."
                    value={student.availabilityMonths ?? ""}
                    onChange={(e) =>
                      updateStudent({
                        availabilityMonths: e.target.value
                          ? Number(e.target.value)
                          : null,
                      })
                    }
                    className="w-full rounded-2xl bg-[#FDFAF5] border border-[#E5DFD5] px-4 py-3 text-sm text-[#383030]"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#383030]">
                  Check your reusable documents
                </h1>
                <p className="text-[16px] text-[#707070] mt-2">
                  Files marked Ready attach automatically across matching
                  opportunities. Simulated upload picks a sample file locally.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {documents.slice(0, 8).map((doc) => (
                  <div
                    key={doc.id}
                    className="rounded-2xl bg-[#FDFAF5] px-4 py-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#383030] truncate">
                        {doc.name}
                      </p>
                      <p className="text-xs text-[#707070] truncate">
                        {doc.fileName ?? "Missing"}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <DocumentStatusBadge status={doc.status} />
                      {doc.status !== "ready" && (
                        <button
                          type="button"
                          onClick={() =>
                            simulateDocumentUpload(
                              doc.id,
                              SIMULATED_FILES[doc.id]
                            )
                          }
                          className="rounded-full bg-[#70A2E1] hover:bg-[#3658D3] text-white px-3 py-1 text-xs font-medium cursor-pointer"
                        >
                          Upload
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>

        {/* Footer Controls */}
        <footer className="pt-6 border-t border-[#F2ECE2] flex items-center justify-between gap-4">
          <PillButton
            variant="secondary"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </PillButton>

          {step < STEPS.length - 1 ? (
            <PillButton
              variant="dark"
              onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
            >
              Continue
              <ArrowRight className="w-4 h-4" />
            </PillButton>
          ) : (
            <PillButton variant="primary" size="lg" onClick={handleFinish}>
              Build my opportunity map
              <ArrowRight className="w-4 h-4" />
            </PillButton>
          )}
        </footer>
      </div>
    </div>
  );
}
