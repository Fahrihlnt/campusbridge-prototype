"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ExternalLink, Pencil, Plus } from "lucide-react";
import { useCampusBridgeStore } from "@/store/useCampusBridgeStore";
import { formatDemoDate } from "@/lib/clock";
import { Opportunity, OpportunityCategory, VerificationStatus } from "@/types";
import { StatusBadge, VerificationBadge } from "@/components/ui/Badges";
import { CategoryGlyph } from "@/components/ui/Shapes";
import { PillButton } from "@/components/ui/PillButton";
import { Modal } from "@/components/ui/ModalDrawer";

const CATEGORY_OPTIONS: OpportunityCategory[] = [
  "Scholarship",
  "Internship",
  "Competition",
  "Exchange",
  "Leadership",
  "Hackathon",
  "Incubator",
];

export default function AdminCurationPage() {
  const currentDate = useCampusBridgeStore((s) => s.currentDate);
  const opportunities = useCampusBridgeStore((s) => s.opportunities);
  const addOpportunity = useCampusBridgeStore((s) => s.addOpportunity);
  const updateOpportunity = useCampusBridgeStore((s) => s.updateOpportunity);
  const pushToast = useCampusBridgeStore((s) => s.pushToast);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingOpp, setEditingOpp] = useState<Opportunity | null>(null);

  const [title, setTitle] = useState("");
  const [organizer, setOrganizer] = useState("");
  const [category, setCategory] = useState<OpportunityCategory>("Scholarship");
  const [deadline, setDeadline] = useState("2027-01-18");
  const [location, setLocation] = useState("National (Indonesia)");
  const [sourceName, setSourceName] = useState("");
  const [sourceUrl, setSourceUrl] = useState("https://example.org/new-listing");
  const [verification, setVerification] =
    useState<VerificationStatus>("verified");

  const openAddModal = () => {
    setEditingOpp(null);
    setTitle("");
    setOrganizer("");
    setCategory("Scholarship");
    setDeadline("2027-01-18");
    setLocation("Bandung / Hybrid");
    setSourceName("Campus Career & Scholarship Board");
    setSourceUrl("https://example.org/campus-curated-opportunity");
    setVerification("verified");
    setModalOpen(true);
  };

  const openEditModal = (opp: Opportunity) => {
    setEditingOpp(opp);
    setTitle(opp.title);
    setOrganizer(opp.organizer);
    setCategory(opp.category);
    setDeadline(opp.deadline);
    setLocation(opp.location);
    setSourceName(opp.sourceName);
    setSourceUrl(opp.sourceUrl);
    setVerification(opp.verification);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !organizer.trim()) return;

    if (editingOpp) {
      updateOpportunity(editingOpp.id, {
        title: title.trim(),
        organizer: organizer.trim(),
        category,
        deadline,
        location: location.trim(),
        sourceName: sourceName.trim(),
        sourceUrl: sourceUrl.trim(),
        verification,
      });
      pushToast({
        title: "Listing updated",
        description: `${title.trim()} saved locally.`,
        variant: "success",
      });
    } else {
      const slug =
        title
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-") +
        "-" +
        Date.now().toString().slice(-4);
      addOpportunity({
        id: slug,
        title: title.trim(),
        organizer: organizer.trim(),
        category,
        deadline,
        location: location.trim() || "Bandung",
        field: "Technology & Student Development",
        fundingOrBenefit: "Curated campus opportunity grant",
        summary: `Curated ${category.toLowerCase()} listing added via the planned Admin Curation mock.`,
        sourceName: sourceName.trim() || "University Official Portal",
        sourceUrl: sourceUrl.trim() || "https://example.org/curated",
        updatedAt: currentDate,
        verification,
        requiredDocuments: ["cv", "student_id", "transcript"],
        tags: [category, "Curated"],
        requirements: [
          {
            id: `${slug}-active`,
            category: "Administrative",
            label: "Active undergraduate student",
            rule: { type: "active_student" },
            estimatedEffortMinutes: 5,
          },
          {
            id: `${slug}-gpa`,
            category: "Academic",
            label: "Minimum GPA 3.25",
            rule: { type: "min_gpa", threshold: 3.25 },
            profileFieldTarget: "gpa",
            estimatedEffortMinutes: 10,
          },
          {
            id: `${slug}-cv`,
            category: "Documents",
            label: "Curriculum Vitae (Ready)",
            rule: { type: "document_ready", documentId: "cv" },
            documentIdTarget: "cv",
            estimatedEffortMinutes: 25,
          },
        ],
      });
      pushToast({
        title: "Listing published",
        description: `${title.trim()} added to Discover and Notifications.`,
        variant: "success",
      });
    }

    setModalOpen(false);
  };

  const toggleVerification = (opp: Opportunity) => {
    const next: VerificationStatus =
      opp.verification === "verified" ? "unverified" : "verified";
    updateOpportunity(opp.id, { verification: next });
    pushToast({
      title: `Marked ${next}`,
      description: `${opp.title} triggered a source update notification.`,
      variant: next === "verified" ? "success" : "warning",
    });
  };

  const verifiedCount = opportunities.filter(
    (o) => o.verification === "verified"
  ).length;

  return (
    <div className="space-y-8 pb-16">
      {/* Honest Dashed Planned Header */}
      <section className="cb-planned-block p-7 sm:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-3 max-w-3xl">
          <StatusBadge status="planned" label="Planned: prototype mock" />
          <h1 className="font-display text-4xl sm:text-5xl font-semibold leading-[0.98] text-[#383030]">
            Admin and Source Curation
          </h1>
          <p className="text-[16px] text-[#707070] leading-relaxed">
            Shows how pilot university curators keep source links verified and
            requirements clear. {verifiedCount} of {opportunities.length}{" "}
            listings are currently verified; toggling any row fires a real
            source update alert.
          </p>
        </div>

        <PillButton variant="dark" size="md" onClick={openAddModal}>
          <Plus className="w-4 h-4" />
          Add listing
        </PillButton>
      </section>

      {/* Clean Flat Table */}
      <section className="cb-planned-block overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E5DFD5] bg-[#F6F0E5] text-xs font-semibold text-[#707070]">
                <th className="px-5 py-4">Opportunity</th>
                <th className="px-5 py-4">Category</th>
                <th className="px-5 py-4">Deadline</th>
                <th className="px-5 py-4">Source</th>
                <th className="px-5 py-4">Verification</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE7DA] bg-white">
              {opportunities.map((opp) => (
                <tr key={opp.id} className="hover:bg-[#FDFAF5] transition-colors">
                  <td className="px-5 py-4">
                    <Link
                      href={`/opportunities/${opp.id}`}
                      className="font-display font-semibold text-[15px] text-[#383030] hover:text-[#3658D3]"
                    >
                      {opp.title}
                    </Link>
                    <p className="text-xs text-[#707070]">{opp.organizer}</p>
                  </td>
                  <td className="px-5 py-4">
                    <span className="inline-flex items-center gap-2 text-xs font-medium text-[#383030]">
                      <CategoryGlyph category={opp.category} size={18} />
                      {opp.category}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-xs text-[#383030] whitespace-nowrap">
                    {formatDemoDate(opp.deadline)}
                  </td>
                  <td className="px-5 py-4 text-xs">
                    <a
                      href={opp.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[#3658D3] hover:underline"
                    >
                      <span className="truncate max-w-[180px]">
                        {opp.sourceName}
                      </span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                    <p className="text-[11px] text-[#9E9D9C]">
                      Updated {formatDemoDate(opp.updatedAt)}
                    </p>
                  </td>
                  <td className="px-5 py-4">
                    <VerificationBadge status={opp.verification} />
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleVerification(opp)}
                        className="rounded-full bg-[#F6F0E5] hover:bg-[#383030] hover:text-white px-3 py-1.5 text-xs font-medium text-[#383030] transition-colors cursor-pointer"
                      >
                        {opp.verification === "verified" ? "Unverify" : "Verify"}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditModal(opp)}
                        aria-label={`Edit ${opp.title}`}
                        className="w-8 h-8 rounded-full bg-[#F6F0E5] hover:bg-[#EAE1D2] inline-flex items-center justify-center text-[#383030] cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingOpp ? `Edit ${editingOpp.title}` : "Add curated listing"}
        subtitle="Saved to local prototype storage."
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#707070] mb-1">
                Title
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-2xl bg-[#FDFAF5] border border-[#E5DFD5] px-4 py-2.5 text-sm text-[#383030]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#707070] mb-1">
                Organizer
              </label>
              <input
                type="text"
                required
                value={organizer}
                onChange={(e) => setOrganizer(e.target.value)}
                className="w-full rounded-2xl bg-[#FDFAF5] border border-[#E5DFD5] px-4 py-2.5 text-sm text-[#383030]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#707070] mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as OpportunityCategory)
                }
                className="w-full rounded-2xl bg-[#FDFAF5] border border-[#E5DFD5] px-4 py-2.5 text-sm text-[#383030]"
              >
                {CATEGORY_OPTIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#707070] mb-1">
                Deadline
              </label>
              <input
                type="date"
                required
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full rounded-2xl bg-[#FDFAF5] border border-[#E5DFD5] px-4 py-2.5 text-sm text-[#383030]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#707070] mb-1">
                Verification
              </label>
              <select
                value={verification}
                onChange={(e) =>
                  setVerification(e.target.value as VerificationStatus)
                }
                className="w-full rounded-2xl bg-[#FDFAF5] border border-[#E5DFD5] px-4 py-2.5 text-sm text-[#383030]"
              >
                <option value="verified">Verified source</option>
                <option value="unverified">Unverified listing</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#707070] mb-1">
                Source name
              </label>
              <input
                type="text"
                value={sourceName}
                onChange={(e) => setSourceName(e.target.value)}
                className="w-full rounded-2xl bg-[#FDFAF5] border border-[#E5DFD5] px-4 py-2.5 text-sm text-[#383030]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#707070] mb-1">
                Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full rounded-2xl bg-[#FDFAF5] border border-[#E5DFD5] px-4 py-2.5 text-sm text-[#383030]"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <PillButton
              variant="secondary"
              size="sm"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </PillButton>
            <PillButton type="submit" variant="primary" size="sm">
              {editingOpp ? "Save changes" : "Publish listing"}
            </PillButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}
