"use client";

import React from "react";
import { Copy } from "lucide-react";
import { DocumentId, StudentDocument } from "@/types";
import { Drawer } from "@/components/ui/ModalDrawer";
import { DocumentStatusBadge } from "@/components/ui/Badges";
import { PillButton } from "@/components/ui/PillButton";
import { formatDemoDate, isExpiringSoon } from "@/lib/clock";
import { useCampusBridgeStore } from "@/store/useCampusBridgeStore";

const DEFAULT_UPLOAD_NAMES: Record<DocumentId, string> = {
  cv: "Raka_Pratama_CV_2026_v2.pdf",
  transcript: "Transcript_Sem3_RakaPratama.pdf",
  student_id: "KTM_Raka_Pratama.png",
  toefl_cert: "TOEFL_ITP_560_Renewed.pdf",
  portfolio: "Raka_UIUX_Web_Portfolio_2026.pdf",
  motivation_letter: "Motivation_Letter_Final_2026.pdf",
  recommendation_letter: "Recommendation_Letter_Dr_Budi.pdf",
  essay: "Leadership_Essay_Final_Raka.pdf",
  passport: "Passport_BioPage_Raka.pdf",
};

interface DocumentTipsDrawerProps {
  doc: StudentDocument | null;
  open: boolean;
  onClose: () => void;
  reusedByTitles?: string[];
}

export function DocumentTipsDrawer({
  doc,
  open,
  onClose,
  reusedByTitles = [],
}: DocumentTipsDrawerProps) {
  const currentDate = useCampusBridgeStore((s) => s.currentDate);
  const simulateDocumentUpload = useCampusBridgeStore(
    (s) => s.simulateDocumentUpload
  );
  const pushToast = useCampusBridgeStore((s) => s.pushToast);

  if (!doc) return null;
  const expiry = isExpiringSoon(doc.expiresAt, currentDate);

  const handleCopyOutline = () => {
    const text = `${doc.name} — Outline\n\n${doc.templateOutline
      .map((line, i) => `${i + 1}. ${line}`)
      .join("\n")}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    pushToast({
      title: "Outline copied",
      description: `Copied ${doc.name} template structure.`,
      variant: "info",
    });
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={doc.name}
      subtitle={`${doc.category} · Reviewer tips and reusable template`}
    >
      <div className="space-y-6">
        {/* Flat Warm Summary Block */}
        <div className="rounded-[24px] bg-[#FDFAF5] p-5 space-y-2.5 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-[#707070]">Status</span>
            <DocumentStatusBadge status={doc.status} />
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#707070]">File</span>
            <span className="text-[#383030] font-medium text-xs truncate">
              {doc.fileName ?? "Not uploaded yet"}
            </span>
          </div>
          {doc.updatedAt && (
            <div className="flex items-center justify-between">
              <span className="text-[#707070]">Updated</span>
              <span className="text-[#383030] text-xs">
                {formatDemoDate(doc.updatedAt)}
              </span>
            </div>
          )}
          {doc.expiresAt && (expiry.expiringSoon || expiry.expired) && (
            <p className="rounded-2xl bg-[#FFF2D4] px-3.5 py-2.5 text-xs text-[#383030]">
              Expires {formatDemoDate(doc.expiresAt)} (
              {expiry.daysRemaining} days left). Exchange programs usually want
              6 months of validity.
            </p>
          )}
        </div>

        <PillButton
          variant="primary"
          className="w-full"
          onClick={() =>
            simulateDocumentUpload(doc.id, DEFAULT_UPLOAD_NAMES[doc.id])
          }
        >
          {doc.status === "ready"
            ? "Upload newer version"
            : "Simulate upload and mark Ready"}
        </PillButton>

        {reusedByTitles.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-semibold text-[#383030]">
              Attached to {reusedByTitles.length} application
              {reusedByTitles.length === 1 ? "" : "s"}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {reusedByTitles.map((title) => (
                <span
                  key={title}
                  className="rounded-full bg-[#F6F0E5] px-3 py-1 text-xs text-[#383030]"
                >
                  {title}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Tips */}
        <div className="space-y-2.5">
          <h3 className="font-display text-base font-semibold text-[#383030]">
            What reviewers check
          </h3>
          <ul className="space-y-2 text-[14px] text-[#707070] leading-relaxed">
            {doc.tips.map((tip, i) => (
              <li
                key={i}
                className="rounded-2xl bg-[#FDFAF5] px-4 py-3 text-[#383030]"
              >
                {tip}
              </li>
            ))}
          </ul>
        </div>

        {/* Outline */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-[#383030]">
              Template outline
            </h3>
            <button
              type="button"
              onClick={handleCopyOutline}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3658D3] hover:text-[#383030] cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              Copy outline
            </button>
          </div>
          <ol className="rounded-[24px] bg-[#F6F0E5] p-5 space-y-3 text-[14px] text-[#383030]">
            {doc.templateOutline.map((line, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-white text-xs font-semibold text-[#383030] flex items-center justify-center shrink-0">
                  {i + 1}
                </span>
                <span className="leading-relaxed">{line}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Drawer>
  );
}
