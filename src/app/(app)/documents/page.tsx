"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useCampusBridgeStore } from "@/store/useCampusBridgeStore";
import { evaluateOpportunity } from "@/lib/eligibility";
import { formatDemoDate, isExpiringSoon } from "@/lib/clock";
import {
  DocumentCategory,
  DocumentId,
  DocumentStatus,
  StudentDocument,
} from "@/types";
import { DocumentStatusBadge } from "@/components/ui/Badges";
import { ReadinessRing } from "@/components/ui/ReadinessRing";
import { PillButton } from "@/components/ui/PillButton";
import { Modal } from "@/components/ui/ModalDrawer";
import { DocumentTipsDrawer } from "@/components/documents/DocumentTipsDrawer";
import { EmptyState } from "@/components/ui/EmptyState";
import { PALETTE, PillMeter } from "@/components/ui/Shapes";
import {
  ScreenHelpButton,
  ScreenTourTrigger,
} from "@/components/tutorial/ScreenHelpButton";
import { cn } from "@/lib/utils";

const CATEGORIES: ("All" | DocumentCategory)[] = [
  "All",
  "Identity",
  "Academic",
  "Experience",
  "Writing",
  "Certification",
];

const STATUS_FILTERS: ("all" | DocumentStatus)[] = [
  "all",
  "missing",
  "draft",
  "ready",
  "needs_update",
];

const SUGGESTED_FILE_OPTIONS: Record<DocumentId, string[]> = {
  cv: ["Raka_Pratama_CV_2026_Final.pdf", "Raka_CV_Tech_OnePage.pdf"],
  transcript: ["Transcript_Sem3_Official_QR.pdf", "KHS_Sem3_Raka.pdf"],
  student_id: ["KTM_Raka_Pratama_FrontBack.png"],
  toefl_cert: ["TOEFL_ITP_560_Renewed_2027.pdf", "TOEFL_ITP_540_RakaPratama.pdf"],
  portfolio: ["Raka_UIUX_Web_Portfolio_2026.pdf", "CaseStudies_2026.pdf"],
  motivation_letter: [
    "Motivation_Letter_BrightFuture_Final.pdf",
    "Motivation_Letter_General_v2.pdf",
  ],
  recommendation_letter: [
    "Recommendation_Letter_Dr_Budi.pdf",
    "Endorsement_Advisor_ITN.pdf",
  ],
  essay: ["Leadership_Impact_Essay_Final.pdf", "Exchange_Personal_Essay.pdf"],
  passport: ["Passport_BioPage_RakaPratama.pdf"],
};

export default function DocumentsPage() {
  const currentDate = useCampusBridgeStore((s) => s.currentDate);
  const student = useCampusBridgeStore((s) => s.student);
  const documents = useCampusBridgeStore((s) => s.documents);
  const opportunities = useCampusBridgeStore((s) => s.opportunities);
  const applications = useCampusBridgeStore((s) => s.applications);

  const updateDocument = useCampusBridgeStore((s) => s.updateDocument);
  const simulateDocumentUpload = useCampusBridgeStore(
    (s) => s.simulateDocumentUpload
  );
  const pushToast = useCampusBridgeStore((s) => s.pushToast);

  const [categoryFilter, setCategoryFilter] = useState<"All" | DocumentCategory>(
    "All"
  );
  const [statusFilter, setStatusFilter] = useState<"all" | DocumentStatus>("all");
  const [tipsDoc, setTipsDoc] = useState<StudentDocument | null>(null);
  const [uploadDoc, setUploadDoc] = useState<StudentDocument | null>(null);
  const [selectedFileName, setSelectedFileName] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<DocumentStatus>("ready");

  const enrichedDocs = useMemo(() => {
    return documents.map((doc) => {
      const expiry = isExpiringSoon(doc.expiresAt, currentDate);
      const effectiveStatus: DocumentStatus = expiry.expired
        ? "needs_update"
        : doc.status;
      const usedBy = opportunities.filter((o) =>
        o.requiredDocuments.includes(doc.id)
      );
      return { doc, effectiveStatus, expiry, usedBy };
    });
  }, [documents, opportunities, currentDate]);

  const readyCount = enrichedDocs.filter(
    (d) => d.effectiveStatus === "ready"
  ).length;

  const applicationReadiness = useMemo(() => {
    return applications
      .map((app) => {
        const opp = opportunities.find((o) => o.id === app.opportunityId);
        if (!opp) return null;
        return {
          app,
          opp,
          evaluation: evaluateOpportunity(opp, student, documents, currentDate),
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [applications, opportunities, student, documents, currentDate]);

  const filteredDocs = useMemo(() => {
    return enrichedDocs.filter(({ doc, effectiveStatus }) => {
      if (categoryFilter !== "All" && doc.category !== categoryFilter) {
        return false;
      }
      if (statusFilter !== "all" && effectiveStatus !== statusFilter) {
        return false;
      }
      return true;
    });
  }, [enrichedDocs, categoryFilter, statusFilter]);

  const openUploadModal = (doc: StudentDocument) => {
    setUploadDoc(doc);
    setSelectedFileName(doc.fileName ?? SUGGESTED_FILE_OPTIONS[doc.id][0]);
    setSelectedStatus("ready");
  };

  const handleConfirmUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadDoc) return;
    const cleanName =
      selectedFileName.trim() || SUGGESTED_FILE_OPTIONS[uploadDoc.id][0];
    if (selectedStatus === "ready") {
      simulateDocumentUpload(uploadDoc.id, cleanName);
    } else {
      updateDocument(uploadDoc.id, {
        status: selectedStatus,
        fileName: cleanName,
        updatedAt: currentDate,
      });
      pushToast({
        title: `${uploadDoc.name} marked ${selectedStatus}`,
        description: `Saved ${cleanName}.`,
        variant: "info",
      });
    }
    setUploadDoc(null);
  };

  return (
    <div className="space-y-9 pb-16">
      <ScreenTourTrigger tourId="documents" />

      {/* Asymmetric Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
        <div className="lg:col-span-7">
          <h1 className="font-display text-5xl sm:text-6xl font-semibold leading-[0.95] text-[#383030]">
            Documents
          </h1>
          <p className="text-[16px] text-[#707070] mt-2 max-w-xl">
            Upload a file once and reuse it across every scholarship,
            internship, and exchange that asks for it.
          </p>
        </div>

        <div className="lg:col-span-5 flex items-center lg:justify-end gap-5">
          <div className="text-right">
            <p className="font-display text-5xl font-semibold leading-none text-[#383030]">
              {readyCount}/{enrichedDocs.length}
            </p>
            <p className="text-xs text-[#707070] mt-1">documents ready</p>
          </div>
          <ScreenHelpButton screenId="documents" />
        </div>
      </div>

      {/* Per-Application Readiness Strip */}
      <section
        data-tour="doc-readiness-strip"
        className="rounded-[32px] bg-[#FDFAF5] p-6 sm:p-7 space-y-5"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-2xl font-semibold text-[#383030]">
            Readiness by tracked application
          </h2>
          <p className="text-sm text-[#707070]">
            Upload Recommendation Letter below to see Bright Future jump from 2/4 to 3/4.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {applicationReadiness.map(({ opp, evaluation }) => (
            <Link
              key={opp.id}
              href={`/opportunities/${opp.id}`}
              className="rounded-[24px] bg-white p-5 flex flex-col items-center text-center hover:bg-[#F6F0E5] transition-colors"
            >
              <ReadinessRing
                value={evaluation.documentReadiness.percentage}
                size={72}
                strokeWidth={7}
              />
              <p className="font-display text-sm font-semibold text-[#383030] mt-3 leading-snug line-clamp-2">
                {opp.title}
              </p>
              <div className="mt-2.5 flex flex-col items-center gap-1">
                <PillMeter
                  filled={evaluation.documentReadiness.readyCount}
                  total={evaluation.documentReadiness.totalCount}
                  fillColor={PALETTE.mint}
                  emptyColor="#E5DFD5"
                  size="sm"
                />
                <span className="text-xs text-[#707070]">
                  {evaluation.documentReadiness.readyCount}/
                  {evaluation.documentReadiness.totalCount} ready
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Flat Pill Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={cn(
                "rounded-full px-4 py-1.5 text-[13px] font-medium cursor-pointer transition-colors",
                categoryFilter === cat
                  ? "bg-[#383030] text-white"
                  : "bg-[#F6F0E5] text-[#383030] hover:bg-[#EAE1D2]"
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {STATUS_FILTERS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-medium capitalize cursor-pointer transition-colors",
                statusFilter === st
                  ? "bg-[#3658D3] text-white"
                  : "bg-[#FDFAF5] text-[#707070] hover:text-[#383030]"
              )}
            >
              {st === "needs_update" ? "Needs update" : st}
            </button>
          ))}
        </div>
      </div>

      {/* Grouped Color-Block Document Cards */}
      {filteredDocs.length === 0 ? (
        <EmptyState
          variant="half-circle"
          title="No documents match that filter"
          description="Clear the category or status filter to inspect all 9 documents in Raka's library."
          action={
            <PillButton
              variant="secondary"
              onClick={() => {
                setCategoryFilter("All");
                setStatusFilter("all");
              }}
            >
              Show all documents
            </PillButton>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredDocs.map(({ doc, effectiveStatus, expiry, usedBy }, idx) => {
            const cardBg =
              effectiveStatus === "ready"
                ? "#E7F5F0"
                : effectiveStatus === "draft"
                  ? "#FFF2D4"
                  : "#FCECE6";

            return (
              <article
                key={doc.id}
                data-tour={
                  doc.id === "toefl_cert" ? "doc-toefl-expiry" : undefined
                }
                className="rounded-[28px] p-6 flex flex-col justify-between gap-5"
                style={{ backgroundColor: cardBg }}
              >
                <div className="space-y-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs text-[#707070]">{doc.category}</p>
                      <h3 className="font-display text-xl font-semibold text-[#383030] mt-0.5 leading-snug">
                        {doc.name}
                      </h3>
                    </div>
                    <DocumentStatusBadge status={effectiveStatus} />
                  </div>

                  <p className="text-[14px] text-[#383030]/80 leading-relaxed">
                    {doc.description}
                  </p>

                  {/* File info pill */}
                  <div className="rounded-2xl bg-white px-4 py-2.5 flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-[#383030] truncate">
                      {doc.fileName ?? "No file attached yet"}
                    </span>
                    {doc.updatedAt && (
                      <span className="text-[#9E9D9C] shrink-0">
                        {formatDemoDate(doc.updatedAt, "d MMM")}
                      </span>
                    )}
                  </div>

                  {/* Plain-language Expiry Warning */}
                  {doc.expiresAt && (expiry.expiringSoon || expiry.expired) && (
                    <p className="rounded-2xl bg-[#FFD37D] px-4 py-2.5 text-xs font-medium text-[#383030] leading-relaxed">
                      {expiry.expired
                        ? `Expired on ${formatDemoDate(doc.expiresAt)}. Upload a renewed score report.`
                        : `Your TOEFL expires ${formatDemoDate(doc.expiresAt)}. Exchange programs usually want 6 months of validity.`}
                    </p>
                  )}

                  {/* Attached to N applications with miniature charcoal node line */}
                  <div
                    data-tour={idx === 0 ? "doc-reuse-nodes" : undefined}
                    className="space-y-2 pt-1"
                  >
                    <div className="flex items-center gap-2 text-xs font-medium text-[#383030]">
                      <span className="w-2 h-2 rounded-full border-[1.5px] border-[#383030] bg-white shrink-0" />
                      <span className="w-5 h-[1.5px] bg-[#383030]/45 shrink-0" />
                      <span>
                        Attached to {usedBy.length} application
                        {usedBy.length === 1 ? "" : "s"}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {usedBy.slice(0, 3).map((opp) => (
                        <Link
                          key={opp.id}
                          href={`/opportunities/${opp.id}`}
                          className="rounded-full bg-white/80 hover:bg-white px-2.5 py-1 text-[11px] text-[#383030] transition-colors truncate max-w-[175px]"
                        >
                          {opp.title}
                        </Link>
                      ))}
                      {usedBy.length > 3 && (
                        <span className="rounded-full bg-white/60 px-2.5 py-1 text-[11px] text-[#707070]">
                          +{usedBy.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2">
                  <button
                    type="button"
                    data-tour={
                      doc.id === "motivation_letter"
                        ? "doc-tips-trigger"
                        : undefined
                    }
                    onClick={() => setTipsDoc(doc)}
                    className="text-xs font-medium text-[#3658D3] hover:text-[#383030] cb-link cursor-pointer"
                  >
                    Tips and outline
                  </button>

                  <PillButton
                    data-tour={
                      doc.id === "recommendation_letter"
                        ? "doc-rec-upload"
                        : undefined
                    }
                    variant={effectiveStatus === "ready" ? "secondary" : "primary"}
                    size="sm"
                    onClick={() => openUploadModal(doc)}
                  >
                    {effectiveStatus === "ready" ? "Update file" : "Upload file"}
                  </PillButton>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Simulated Upload Modal */}
      <Modal
        open={Boolean(uploadDoc)}
        onClose={() => setUploadDoc(null)}
        title={uploadDoc ? `Upload ${uploadDoc.name}` : "Upload document"}
        subtitle="Simulated local upload — choose a filename and mark ready to update every mapped application."
      >
        {uploadDoc && (
          <form onSubmit={handleConfirmUpload} className="space-y-5">
            <div>
              <label className="block text-xs font-medium text-[#707070] mb-1.5">
                File name
              </label>
              <input
                type="text"
                required
                value={selectedFileName}
                onChange={(e) => setSelectedFileName(e.target.value)}
                className="w-full rounded-2xl bg-[#FDFAF5] border border-[#E5DFD5] px-4 py-2.5 text-sm text-[#383030]"
              />
              <div className="flex flex-wrap gap-1.5 mt-2.5">
                {SUGGESTED_FILE_OPTIONS[uploadDoc.id].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => setSelectedFileName(sample)}
                    className="rounded-full bg-[#F6F0E5] hover:bg-[#EAE1D2] px-3 py-1 text-xs text-[#383030] cursor-pointer"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-[#707070] mb-2">
                Mark status as
              </p>
              <div className="grid grid-cols-3 gap-2">
                {(["ready", "draft", "needs_update"] as DocumentStatus[]).map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setSelectedStatus(st)}
                      className={cn(
                        "rounded-full py-2 text-xs font-medium capitalize cursor-pointer transition-colors",
                        selectedStatus === st
                          ? "bg-[#383030] text-white"
                          : "bg-[#F6F0E5] text-[#383030]"
                      )}
                    >
                      {st === "needs_update" ? "Needs update" : st}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <PillButton
                variant="secondary"
                size="sm"
                onClick={() => setUploadDoc(null)}
              >
                Cancel
              </PillButton>
              <PillButton type="submit" variant="primary" size="sm">
                Save and update readiness
              </PillButton>
            </div>
          </form>
        )}
      </Modal>

      <DocumentTipsDrawer
        doc={tipsDoc}
        open={Boolean(tipsDoc)}
        onClose={() => setTipsDoc(null)}
        reusedByTitles={
          tipsDoc
            ? opportunities
                .filter((o) => o.requiredDocuments.includes(tipsDoc.id))
                .map((o) => o.title)
            : []
        }
      />
    </div>
  );
}
