"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { EvaluatedRequirement, Opportunity } from "@/types";
import { Modal } from "@/components/ui/ModalDrawer";
import { PillButton } from "@/components/ui/PillButton";
import { StatusShape } from "@/components/ui/Shapes";
import { useCampusBridgeStore } from "@/store/useCampusBridgeStore";

interface QuickProfileFixModalProps {
  open: boolean;
  onClose: () => void;
  evaluated: EvaluatedRequirement | null;
  opportunity: Opportunity;
  onSaved?: (requirementId: string) => void;
}

export function QuickProfileFixModal({
  open,
  onClose,
  evaluated,
  opportunity,
  onSaved,
}: QuickProfileFixModalProps) {
  const student = useCampusBridgeStore((s) => s.student);
  const updateStudent = useCampusBridgeStore((s) => s.updateStudent);
  const confirmTeamSize = useCampusBridgeStore((s) => s.confirmTeamSize);
  const confirmCommitment = useCampusBridgeStore((s) => s.confirmCommitment);
  const pushToast = useCampusBridgeStore((s) => s.pushToast);

  const field = evaluated?.fixProfileField;

  const [numVal, setNumVal] = useState<string>("");
  const [textVal, setTextVal] = useState<string>("");
  const [boolVal, setBoolVal] = useState<boolean>(true);

  useEffect(() => {
    if (!open || !field) return;
    if (field === "availabilityMonths") {
      setNumVal(String(student.availabilityMonths ?? 3));
      setTextVal(student.availabilityNote || "Available full-time Jun–Aug 2027");
    } else if (field === "organizationalExperienceMonths") {
      setNumVal(String(student.organizationalExperienceMonths ?? 14));
      setTextVal(
        student.organizationalExperienceNote ||
          "Head of Tech Division, Computer Engineering Student Association"
      );
    } else if (field === "teamConfirmation") {
      const rule = evaluated?.requirement.rule;
      const defaultSize = rule?.type === "team_size" ? rule.minSize : 3;
      setNumVal(
        String(student.confirmedTeamSizes[opportunity.id] ?? defaultSize)
      );
    } else if (field === "eventCommitment") {
      setBoolVal(true);
    } else if (field === "toeflItp") {
      setNumVal(String(student.toeflItp ?? 550));
    } else if (field === "gpa") {
      setNumVal(String(student.gpa));
    } else if (field === "semester") {
      setNumVal(String(student.semester));
    } else if (field === "hasPassport") {
      setBoolVal(true);
    }
  }, [open, field, student, evaluated, opportunity.id]);

  if (!evaluated || !field) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    if (field === "availabilityMonths") {
      updateStudent({
        availabilityMonths: Math.max(0, Number(numVal) || 0),
        availabilityNote: textVal,
      });
    } else if (field === "organizationalExperienceMonths") {
      updateStudent({
        organizationalExperienceMonths: Math.max(0, Number(numVal) || 0),
        organizationalExperienceNote: textVal,
      });
    } else if (field === "teamConfirmation") {
      confirmTeamSize(opportunity.id, Math.max(1, Number(numVal) || 1));
    } else if (field === "eventCommitment") {
      confirmCommitment(opportunity.id, boolVal);
    } else if (field === "toeflItp") {
      updateStudent({ toeflItp: Number(numVal) || null });
    } else if (field === "gpa") {
      updateStudent({ gpa: Number(numVal) || 0 });
    } else if (field === "semester") {
      updateStudent({ semester: Number(numVal) || 1 });
    } else if (field === "hasPassport") {
      updateStudent({ hasPassport: boolVal });
    }

    pushToast({
      title: "Profile updated — eligibility re-checked",
      description: `Re-evaluated "${evaluated.requirement.label}" live.`,
      variant: "success",
    });

    onSaved?.(evaluated.requirement.id);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Why is this requirement unverified?"
      subtitle={evaluated.requirement.label}
    >
      <form onSubmit={handleSave} className="space-y-5">
        {/* Flat Butter Explanation Block */}
        <div className="rounded-[22px] bg-[#FFF2D4] p-4 flex items-start gap-3">
          <StatusShape status="unverified" size={18} className="mt-0.5" />
          <p className="text-[14px] text-[#383030] leading-relaxed">
            {evaluated.unverifiedExplanation ?? evaluated.reason}
          </p>
        </div>

        {/* Unclear Organizer Wording Quote */}
        {evaluated.requirement.ambiguous &&
          evaluated.requirement.organizerWording && (
            <div className="rounded-[22px] bg-[#FCE5DC] p-4 text-[13px] text-[#383030]">
              <p className="font-semibold text-[#EC5212]">
                Unclear wording from organizer
              </p>
              <p className="mt-1 italic">
                &ldquo;{evaluated.requirement.organizerWording}&rdquo;
              </p>
            </div>
          )}

        {/* Exact Field Editor */}
        <div className="rounded-[22px] bg-[#FDFAF5] p-5 space-y-3.5">
          <p className="text-sm font-semibold text-[#383030]">
            Fill this profile field to verify right now
          </p>

          {field === "availabilityMonths" && (
            <>
              <div>
                <label className="block text-xs font-medium text-[#707070] mb-1.5">
                  Available duration (months)
                </label>
                <input
                  type="number"
                  min={1}
                  max={12}
                  required
                  value={numVal}
                  onChange={(e) => setNumVal(e.target.value)}
                  className="w-full rounded-2xl bg-white border border-[#E5DFD5] px-4 py-2.5 text-[15px] text-[#383030]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#707070] mb-1.5">
                  Availability window
                </label>
                <input
                  type="text"
                  value={textVal}
                  onChange={(e) => setTextVal(e.target.value)}
                  placeholder="Full-time Jun–Aug 2027"
                  className="w-full rounded-2xl bg-white border border-[#E5DFD5] px-4 py-2.5 text-[15px] text-[#383030]"
                />
              </div>
            </>
          )}

          {field === "organizationalExperienceMonths" && (
            <>
              <div>
                <label className="block text-xs font-medium text-[#707070] mb-1.5">
                  Total organizational tenure (months)
                </label>
                <input
                  type="number"
                  min={0}
                  max={60}
                  required
                  value={numVal}
                  onChange={(e) => setNumVal(e.target.value)}
                  className="w-full rounded-2xl bg-white border border-[#E5DFD5] px-4 py-2.5 text-[15px] text-[#383030]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#707070] mb-1.5">
                  Role and organization
                </label>
                <input
                  type="text"
                  value={textVal}
                  onChange={(e) => setTextVal(e.target.value)}
                  className="w-full rounded-2xl bg-white border border-[#E5DFD5] px-4 py-2.5 text-[15px] text-[#383030]"
                />
              </div>
            </>
          )}

          {field === "teamConfirmation" && (
            <div>
              <label className="block text-xs font-medium text-[#707070] mb-1.5">
                Confirmed team size (members)
              </label>
              <input
                type="number"
                min={1}
                max={6}
                required
                value={numVal}
                onChange={(e) => setNumVal(e.target.value)}
                className="w-full rounded-2xl bg-white border border-[#E5DFD5] px-4 py-2.5 text-[15px] text-[#383030]"
              />
            </div>
          )}

          {field === "eventCommitment" && (
            <label className="flex items-center gap-3 text-[15px] text-[#383030] cursor-pointer">
              <input
                type="checkbox"
                checked={boolVal}
                onChange={(e) => setBoolVal(e.target.checked)}
                className="w-4 h-4 accent-[#3658D3]"
              />
              <span>I can attend all scheduled days of this program</span>
            </label>
          )}

          {(field === "toeflItp" || field === "gpa" || field === "semester") && (
            <div>
              <label className="block text-xs font-medium text-[#707070] mb-1.5">
                Update {field}
              </label>
              <input
                type="number"
                step={field === "gpa" ? "0.01" : "1"}
                value={numVal}
                onChange={(e) => setNumVal(e.target.value)}
                className="w-full rounded-2xl bg-white border border-[#E5DFD5] px-4 py-2.5 text-[15px] text-[#383030]"
              />
            </div>
          )}

          {field === "hasPassport" && (
            <label className="flex items-center gap-3 text-[15px] text-[#383030] cursor-pointer">
              <input
                type="checkbox"
                checked={boolVal}
                onChange={(e) => setBoolVal(e.target.checked)}
                className="w-4 h-4 accent-[#3658D3]"
              />
              <span>Confirm valid passport available</span>
            </label>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <Link
            href={`/profile?focus=${field}`}
            onClick={onClose}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#707070] hover:text-[#383030]"
          >
            Open on full Profile page
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <div className="flex items-center gap-2">
            <PillButton variant="secondary" size="sm" onClick={onClose}>
              Cancel
            </PillButton>
            <PillButton type="submit" variant="primary" size="sm">
              Save and re-check
            </PillButton>
          </div>
        </div>
      </form>
    </Modal>
  );
}
