"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ExternalLink, Send } from "lucide-react";
import { useCampusBridgeStore } from "@/store/useCampusBridgeStore";
import {
  buildReadinessChecklist,
  evaluateOpportunity,
} from "@/lib/eligibility";
import { daysUntil, formatDemoDate } from "@/lib/clock";
import { StatusBadge, VerificationBadge } from "@/components/ui/Badges";
import { PillButton } from "@/components/ui/PillButton";
import { StatusShape } from "@/components/ui/Shapes";

interface ChatMessage {
  id: string;
  role: "assistant" | "user";
  content: string;
  citedSource?: {
    sourceName: string;
    sourceUrl: string;
    updatedAt: string;
    verification: "verified" | "unverified";
    opportunityId: string;
    opportunityTitle: string;
  };
}

const QUICK_PROMPTS = [
  "Am I eligible for this opportunity right now?",
  "What documents am I still missing and how long will they take?",
  "Are there any unclear or ambiguous requirements here?",
  "Outline a strong motivation letter using my profile",
];

export default function AiAssistantPage() {
  const currentDate = useCampusBridgeStore((s) => s.currentDate);
  const student = useCampusBridgeStore((s) => s.student);
  const documents = useCampusBridgeStore((s) => s.documents);
  const opportunities = useCampusBridgeStore((s) => s.opportunities);
  const checklistCompleted = useCampusBridgeStore((s) => s.checklistCompleted);

  const [selectedOppId, setSelectedOppId] = useState(
    "technova-summer-internship"
  );
  const [input, setInput] = useState("");

  useEffect(() => {
    const oppParam = new URLSearchParams(window.location.search).get("opp");
    if (oppParam && opportunities.some((o) => o.id === oppParam)) {
      setSelectedOppId(oppParam);
    }
  }, [opportunities]);

  const selectedOpp = useMemo(
    () =>
      opportunities.find((o) => o.id === selectedOppId) ?? opportunities[0],
    [opportunities, selectedOppId]
  );

  const evaluation = useMemo(
    () => evaluateOpportunity(selectedOpp, student, documents, currentDate),
    [selectedOpp, student, documents, currentDate]
  );

  const checklist = useMemo(
    () =>
      buildReadinessChecklist(
        selectedOpp,
        evaluation,
        checklistCompleted,
        currentDate
      ),
    [selectedOpp, evaluation, checklistCompleted, currentDate]
  );

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: "msg-welcome",
      role: "assistant",
      content:
        "This is a planned prototype mock of the AI Application Assistant. Pick any opportunity above and ask a question — answers are scripted from our deterministic rule engine and always cite the listing source underneath.",
      citedSource: {
        sourceName: selectedOpp.sourceName,
        sourceUrl: selectedOpp.sourceUrl,
        updatedAt: selectedOpp.updatedAt,
        verification: selectedOpp.verification,
        opportunityId: selectedOpp.id,
        opportunityTitle: selectedOpp.title,
      },
    },
  ]);

  const buildGroundedReply = (question: string): string => {
    const q = question.toLowerCase();
    const daysLeft = daysUntil(selectedOpp.deadline, currentDate);
    const unmet = evaluation.results.filter((r) => r.status === "unmet");
    const unverified = evaluation.results.filter(
      (r) => r.status === "unverified"
    );
    const ambiguous = evaluation.results.filter((r) => r.requirement.ambiguous);

    if (q.includes("ambiguous") || q.includes("unclear")) {
      if (ambiguous.length === 0) {
        return `All ${evaluation.totalCount} requirements for ${selectedOpp.title} have explicit criteria from ${selectedOpp.organizer}. ${
          unverified.length > 0
            ? `${unverified.length} item remains Unverified only because your profile field is blank (${unverified.map((u) => u.requirement.label).join(", ")}).`
            : "None are flagged unclear."
        }`;
      }
      return `Flagged ${ambiguous.length} unclear requirement(s) in ${selectedOpp.title}:\n\n${ambiguous
        .map(
          (a) =>
            `• ${a.requirement.label} — Organizer wrote: "${a.requirement.organizerWording}". Confirm directly with ${selectedOpp.organizer} before submitting.`
        )
        .join("\n")}`;
    }

    if (q.includes("document") || q.includes("missing") || q.includes("long")) {
      const missingDocs = evaluation.documentReadiness.items.filter(
        (i) => !i.isReady
      );
      const totalMins = checklist
        .filter((t) => !t.completed)
        .reduce((sum, t) => sum + t.effortMinutes, 0);
      if (missingDocs.length === 0) {
        return `All ${evaluation.documentReadiness.totalCount} required documents for ${selectedOpp.title} are already Ready in your library. Remaining review effort is about ${totalMins} minutes before ${formatDemoDate(selectedOpp.deadline)} (${daysLeft} days left).`;
      }
      return `For ${selectedOpp.title}, ${evaluation.documentReadiness.readyCount}/${evaluation.documentReadiness.totalCount} required documents are Ready. Still needed:\n\n${missingDocs
        .map((m) => `• ${m.document.name} (currently ${m.document.status})`)
        .join("\n")}\n\nEstimated remaining work: ~${totalMins} minutes. Deadline is ${formatDemoDate(selectedOpp.deadline)} (${daysLeft} days left).`;
    }

    if (q.includes("motivation") || q.includes("outline") || q.includes("essay")) {
      return `Four-part outline for ${selectedOpp.title} grounded in ${student.name}'s profile:\n\n1. Opening: Start with your 2nd Place National Web Competition result and interest in ${student.interests.join(", ")}.\n2. Evidence: Cite your ${student.major} GPA (${student.gpa.toFixed(2)}, Sem ${student.semester}), 3-month Frontend Engineering Internship, and ${student.skills.slice(0, 4).join(", ")}.\n3. Program fit: Tie directly to ${selectedOpp.organizer} ("${selectedOpp.summary}").\n4. Next impact: Explain how ${selectedOpp.fundingOrBenefit} helps you contribute back on campus.`;
    }

    return `Live eligibility summary for ${selectedOpp.title} (closes ${formatDemoDate(selectedOpp.deadline)}, ${daysLeft} days left):\n\n• Match: ${evaluation.matchScore}% (${evaluation.metCount}/${evaluation.totalCount} Met${
      evaluation.potentialScore > evaluation.matchScore
        ? `, up to ${evaluation.potentialScore}% potential`
        : ""
    })\n• Documents ready: ${evaluation.documentReadiness.readyCount}/${evaluation.documentReadiness.totalCount}\n${
      unverified.length > 0
        ? `• Unverified: ${unverified.map((u) => u.requirement.label).join("; ")}\n`
        : ""
    }${
      unmet.length > 0
        ? `• Unmet: ${unmet.map((u) => u.requirement.label).join("; ")}`
        : "• Zero unmet requirements."
    }`;
  };

  const sendQuestion = (questionText: string) => {
    const clean = questionText.trim();
    if (!clean) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: clean,
    };
    const replyMsg: ChatMessage = {
      id: `bot-${Date.now() + 1}`,
      role: "assistant",
      content: buildGroundedReply(clean),
      citedSource: {
        sourceName: selectedOpp.sourceName,
        sourceUrl: selectedOpp.sourceUrl,
        updatedAt: selectedOpp.updatedAt,
        verification: selectedOpp.verification,
        opportunityId: selectedOpp.id,
        opportunityTitle: selectedOpp.title,
      },
    };

    setMessages((prev) => [...prev, userMsg, replyMsg]);
    setInput("");
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Honest Dashed Planned Header */}
      <section className="cb-planned-block p-7 sm:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-3 max-w-3xl">
          <StatusBadge status="planned" label="Planned: prototype mock" />
          <h1 className="font-display text-4xl sm:text-5xl font-semibold leading-[0.98] text-[#383030]">
            AI Application Assistant
          </h1>
          <p className="text-[16px] text-[#707070] leading-relaxed">
            This feature is planned for after the semifinal. In this prototype,
            replies are scripted and grounded in your local rule engine and
            listing metadata — no external LLM API calls are made.
          </p>
        </div>

        <Link
          href="/progress"
          className="text-sm font-medium text-[#3658D3] cb-link shrink-0"
        >
          See full progress matrix →
        </Link>
      </section>

      {/* Source Context Selector */}
      <div className="rounded-[24px] bg-[#FDFAF5] px-5 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span className="text-[#707070]">Grounded source:</span>
          <select
            aria-label="Select opportunity context"
            value={selectedOpp.id}
            onChange={(e) => setSelectedOppId(e.target.value)}
            className="rounded-full bg-white border border-[#E5DFD5] px-4 py-2 text-sm font-medium text-[#383030]"
          >
            {opportunities.map((o) => (
              <option key={o.id} value={o.id}>
                {o.title} ({o.category})
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <VerificationBadge status={selectedOpp.verification} />
          <Link
            href={`/opportunities/${selectedOpp.id}`}
            className="font-medium text-[#3658D3] hover:text-[#383030]"
          >
            Open listing →
          </Link>
        </div>
      </div>

      {/* Chat Stage (Dashed charcoal container) */}
      <section className="cb-planned-block p-6 sm:p-8 space-y-6">
        {/* Prompt Pills */}
        <div className="flex flex-wrap gap-2">
          {QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => sendQuestion(prompt)}
              className="rounded-full bg-white hover:bg-[#383030] hover:text-white border border-[#E5DFD5] px-4 py-2 text-xs font-medium text-[#383030] transition-colors cursor-pointer text-left"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Messages */}
        <div className="space-y-4 max-h-[460px] overflow-y-auto pr-1">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {msg.role === "assistant" && (
                <div className="pt-2 shrink-0">
                  <StatusShape status="planned" size={20} />
                </div>
              )}

              <div
                className={`max-w-2xl rounded-[24px] p-5 text-[15px] leading-relaxed ${
                  msg.role === "user"
                    ? "bg-[#383030] text-white"
                    : "bg-white text-[#383030]"
                }`}
              >
                <p className="whitespace-pre-line">{msg.content}</p>

                {msg.citedSource && (
                  <div className="mt-4 pt-3 border-t border-[#F2ECE2] flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-2 text-[#707070]">
                      <span className="font-semibold text-[#383030]">
                        Cited source:
                      </span>
                      <a
                        href={msg.citedSource.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[#3658D3] hover:underline"
                      >
                        {msg.citedSource.sourceName}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                      <span>
                        · Updated {formatDemoDate(msg.citedSource.updatedAt)}
                      </span>
                    </div>
                    <VerificationBadge status={msg.citedSource.verification} />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendQuestion(input);
          }}
          className="flex gap-2.5 pt-4 border-t border-[#E5DFD5]"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask about ${selectedOpp.title} (scripted mock)...`}
            className="flex-1 rounded-full bg-white border border-[#E5DFD5] px-5 py-3 text-sm text-[#383030] placeholder:text-[#9E9D9C]"
          />
          <PillButton type="submit" variant="dark" size="md">
            <Send className="w-4 h-4" />
            Ask mock
          </PillButton>
        </form>
      </section>
    </div>
  );
}
