"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowUp, Check, Copy, ExternalLink, RotateCcw, X } from "lucide-react";
import { useCampusBridgeStore } from "@/store/useCampusBridgeStore";
import { usePageTransition } from "@/components/transitions/PageTransitionProvider";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { buildAssistantContext } from "@/lib/ai/context";
import { buildScreenStarters, getScreenMeta } from "@/lib/ai/starters";
import { generateScriptedReply } from "@/lib/ai/scriptedFallback";
import {
  AssistantAction,
  AssistantApiResponse,
  AssistantScreen,
  BridgeChatMessage,
} from "@/lib/ai/types";
import { buildReadinessChecklist, evaluateOpportunity } from "@/lib/eligibility";
import { formatDemoDate } from "@/lib/clock";
import {
  AssistantTierLabel,
  BridgeAiMark,
  BridgeAiThinking,
} from "@/components/ai/BridgeAiMark";
import { VerificationBadge } from "@/components/ui/Badges";
import { PillButton } from "@/components/ui/PillButton";
import { cn } from "@/lib/utils";

const CLIENT_COOLDOWN_MS = 1400;
const MAX_INPUT_CHARS = 2400;

interface BridgeAiChatProps {
  screen: AssistantScreen;
  focusListingId: string | null;
  onClearFocusListing?: () => void;
  onNavigateClose?: () => void;
  autoBriefingOnMount?: boolean;
  compact?: boolean;
}

/**
 * Renders formatted BridgeAI paragraphs and "- " bullets with a subtle GSAP
 * masked line-by-line reveal on arrival (respects prefers-reduced-motion).
 */
function AnswerBody({
  text,
  animate,
}: {
  text: string;
  animate: boolean;
}) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  const lines = useMemo(
    () =>
      text
        .split("\n")
        .map((l) => l.trimEnd())
        .filter((l, idx, arr) => l.trim() !== "" || (idx > 0 && arr[idx - 1].trim() !== "")),
    [text]
  );

  useEffect(() => {
    if (!animate || reducedMotion || !wrapRef.current) return;
    const ctx = gsap.context(() => {
      const items = wrapRef.current?.querySelectorAll(".cb-ai-line");
      if (!items || items.length === 0) return;
      gsap.fromTo(
        items,
        { opacity: 0, y: 8 },
        {
          opacity: 1,
          y: 0,
          duration: 0.28,
          stagger: 0.035,
          ease: "power2.out",
          clearProps: "transform,opacity",
        }
      );
    }, wrapRef);
    return () => ctx.revert();
  }, [animate, reducedMotion]);

  const renderInlineBold = (line: string) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={i} className="font-semibold text-[#383030]">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return <React.Fragment key={i}>{part}</React.Fragment>;
    });
  };

  return (
    <div ref={wrapRef} className="space-y-1.5 text-[14px] sm:text-[15px] leading-relaxed text-[#383030]">
      {lines.map((raw, idx) => {
        const trimmed = raw.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;
        const isBullet = /^[-•*]\s+/.test(trimmed);
        const content = isBullet ? trimmed.replace(/^[-•*]\s+/, "") : trimmed;
        return (
          <div key={idx} className="overflow-hidden">
            {isBullet ? (
              <p className="cb-ai-line flex items-start gap-2 pl-0.5">
                <span
                  aria-hidden="true"
                  className="mt-2 w-1.5 h-1.5 rounded-full bg-[#383030] shrink-0"
                />
                <span>{renderInlineBold(content)}</span>
              </p>
            ) : (
              <p className="cb-ai-line">{renderInlineBold(content)}</p>
            )}
          </div>
        );
      })}
    </div>
  );
}

/**
 * Shared Nod-styled BridgeAI conversation surface used in both the persistent
 * right-side drawer (mobile bottom sheet) and the full /ai-assistant page.
 * Session-only history — never persisted to localStorage.
 */
export function BridgeAiChat({
  screen,
  focusListingId,
  onClearFocusListing,
  onNavigateClose,
  autoBriefingOnMount = false,
  compact = false,
}: BridgeAiChatProps) {
  const { navigate } = usePageTransition();

  const currentDate = useCampusBridgeStore((s) => s.currentDate);
  const student = useCampusBridgeStore((s) => s.student);
  const documents = useCampusBridgeStore((s) => s.documents);
  const opportunities = useCampusBridgeStore((s) => s.opportunities);
  const applications = useCampusBridgeStore((s) => s.applications);
  const notifications = useCampusBridgeStore((s) => s.notifications);
  const checklistCompleted = useCampusBridgeStore((s) => s.checklistCompleted);
  const customChecklistTasks = useCampusBridgeStore(
    (s) => s.customChecklistTasks
  );

  const addApplication = useCampusBridgeStore((s) => s.addApplication);
  const addCustomChecklistTasks = useCampusBridgeStore(
    (s) => s.addCustomChecklistTasks
  );
  const pushToast = useCampusBridgeStore((s) => s.pushToast);

  // Session-only conversation state
  const [messages, setMessages] = useState<BridgeChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [pendingConfirm, setPendingConfirm] = useState<{
    msgId: string;
    action: AssistantAction;
  } | null>(null);
  const [latestAnimatedId, setLatestAnimatedId] = useState<string | null>(null);

  const lastSendAtRef = useRef<number>(0);
  const autoBriefingFiredRef = useRef<boolean>(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Always build live context from current store state
  const context = useMemo(
    () =>
      buildAssistantContext(
        {
          currentDate,
          student,
          documents,
          opportunities,
          applications,
          notifications,
          checklistCompleted,
          customChecklistTasks,
        },
        { screen, focusListingId }
      ),
    [
      currentDate,
      student,
      documents,
      opportunities,
      applications,
      notifications,
      checklistCompleted,
      customChecklistTasks,
      screen,
      focusListingId,
    ]
  );

  const starters = useMemo(() => buildScreenStarters(context), [context]);
  const screenMeta = getScreenMeta(screen);
  const focusOpp = focusListingId
    ? opportunities.find((o) => o.id === focusListingId) ?? null
    : null;

  // Countdown timer for rate-limit messages
  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = setInterval(() => {
      setCooldownSeconds((s) => (s <= 1 ? 0 : s - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldownSeconds]);

  // Smooth auto-scroll on new messages / loading state
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, loading, pendingConfirm]);

  // Auto-grow textarea cleanly
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = `${Math.min(136, ta.scrollHeight)}px`;
  }, [input]);

  const sendMessage = useCallback(
    async (rawText: string, forceOffline = false) => {
      const clean = rawText.trim().slice(0, MAX_INPUT_CHARS);
      if (!clean || loading) return;

      const now = Date.now();
      if (!forceOffline && cooldownSeconds > 0) return;
      if (!forceOffline && now - lastSendAtRef.current < CLIENT_COOLDOWN_MS) {
        return;
      }
      lastSendAtRef.current = now;

      const userMsg: BridgeChatMessage = {
        id: `u-${now}`,
        role: "user",
        content: clean,
      };

      const nextHistory = [...messages, userMsg]
        .filter((m) => !m.isError)
        .slice(-8)
        .map((m) => ({ role: m.role, content: m.content }));

      setMessages((prev) => [...prev, userMsg]);
      setInput("");
      setLoading(true);
      setPendingConfirm(null);

      // Rebuild context from the latest store snapshot right at send time
      const latestState = useCampusBridgeStore.getState();
      const freshContext = buildAssistantContext(
        {
          currentDate: latestState.currentDate,
          student: latestState.student,
          documents: latestState.documents,
          opportunities: latestState.opportunities,
          applications: latestState.applications,
          notifications: latestState.notifications,
          checklistCompleted: latestState.checklistCompleted,
          customChecklistTasks: latestState.customChecklistTasks,
        },
        { screen, focusListingId }
      );

      const urlMock =
        typeof window !== "undefined" &&
        new URLSearchParams(window.location.search).get("ai") === "mock";

      if (forceOffline) {
        const offline = generateScriptedReply(nextHistory, freshContext);
        const botId = `a-${Date.now()}`;
        setLatestAnimatedId(botId);
        setMessages((prev) => [
          ...prev,
          {
            id: botId,
            role: "assistant",
            content: offline.answer,
            tier: offline.tier,
            citations: offline.citations,
            emailDraft: offline.emailDraft,
            suggestedActions: offline.suggestedActions,
            followUps: offline.followUps,
            mode: "offline",
            fallbackReason: "mock_flag",
          },
        ]);
        setLoading(false);
        return;
      }

      try {
        const apiUrl = urlMock ? "/api/assistant?ai=mock" : "/api/assistant";
        const res = await fetch(apiUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: nextHistory,
            context: freshContext,
            screen,
            focusListingId,
            mockMode: urlMock,
          }),
        });

        const data = (await res.json()) as Partial<AssistantApiResponse> & {
          error?: string;
          code?: string;
          retryAfterSeconds?: number;
          fallback?: AssistantApiResponse;
        };

        if (!res.ok) {
          if (res.status === 429 && data.retryAfterSeconds) {
            setCooldownSeconds(data.retryAfterSeconds);
          }

          // Never leave an empty/crashed state if server provided an offline fallback
          if (data.fallback) {
            const fb = data.fallback;
            const botId = `a-${Date.now()}`;
            setLatestAnimatedId(botId);
            setMessages((prev) => [
              ...prev,
              {
                id: botId,
                role: "assistant",
                content: fb.answer,
                tier: fb.tier,
                citations: fb.citations,
                emailDraft: fb.emailDraft,
                suggestedActions: fb.suggestedActions,
                followUps: fb.followUps,
                mode: "offline",
                fallbackReason: fb.fallbackReason ?? "unavailable",
              },
            ]);
          } else {
            setMessages((prev) => [
              ...prev,
              {
                id: `err-${Date.now()}`,
                role: "assistant",
                content:
                  data.error ||
                  "BridgeAI could not reply right now. You can retry or switch to an offline answer.",
                isError: true,
                retryPrompt: clean,
              },
            ]);
          }
          setLoading(false);
          return;
        }

        const botId = `a-${Date.now()}`;
        setLatestAnimatedId(botId);
        setMessages((prev) => [
          ...prev,
          {
            id: botId,
            role: "assistant",
            content: data.answer ?? "",
            tier: data.tier ?? "general",
            citations: data.citations ?? [],
            emailDraft: data.emailDraft,
            suggestedActions: data.suggestedActions ?? [],
            followUps: data.followUps ?? [],
            mode: data.mode ?? "offline",
            fallbackReason: data.fallbackReason,
          },
        ]);
      } catch {
        // Network error — gracefully fall back to personalized offline reply
        const offline = generateScriptedReply(nextHistory, freshContext);
        const botId = `a-${Date.now()}`;
        setLatestAnimatedId(botId);
        setMessages((prev) => [
          ...prev,
          {
            id: botId,
            role: "assistant",
            content: offline.answer,
            tier: offline.tier,
            citations: offline.citations,
            emailDraft: offline.emailDraft,
            suggestedActions: offline.suggestedActions,
            followUps: offline.followUps,
            mode: "offline",
            fallbackReason: "unavailable",
          },
        ]);
      } finally {
        setLoading(false);
      }
    },
    [loading, cooldownSeconds, messages, screen, focusListingId]
  );

  // On-demand Dashboard Today Briefing when opened on Dashboard with empty chat
  useEffect(() => {
    if (
      autoBriefingOnMount &&
      screen === "dashboard" &&
      messages.length === 0 &&
      !autoBriefingFiredRef.current
    ) {
      autoBriefingFiredRef.current = true;
      void sendMessage("Give me today's briefing");
    }
  }, [autoBriefingOnMount, screen, messages.length, sendMessage]);

  const handleActionClick = (msgId: string, action: AssistantAction) => {
    if (
      action.type === "add_to_tracker" ||
      action.type === "add_checklist_tasks"
    ) {
      setPendingConfirm({ msgId, action });
      return;
    }

    if (action.type === "open_listing" && action.listingId) {
      onNavigateClose?.();
      navigate(`/opportunities/${action.listingId}`);
      return;
    }
    if (action.type === "open_readiness" && action.listingId) {
      onNavigateClose?.();
      navigate(`/opportunities/${action.listingId}?tab=analyzer`);
      return;
    }
    if (action.type === "open_documents") {
      onNavigateClose?.();
      navigate("/documents");
      return;
    }
    if (action.type === "open_tracker") {
      onNavigateClose?.();
      navigate("/tracker");
      return;
    }
    if (action.type === "open_roadmap") {
      onNavigateClose?.();
      navigate("/roadmap");
      return;
    }
    if (action.type === "open_profile_field") {
      const field = action.profileField || "availabilityMonths";
      onNavigateClose?.();
      navigate(`/profile?focus=${encodeURIComponent(field)}`);
    }
  };

  const confirmPendingAction = () => {
    if (!pendingConfirm) return;
    const { action } = pendingConfirm;

    if (action.type === "add_to_tracker" && action.listingId) {
      const opp = opportunities.find((o) => o.id === action.listingId);
      if (opp) {
        addApplication(opp.id, "saved");
      }
    } else if (action.type === "add_checklist_tasks" && action.listingId) {
      const opp = opportunities.find((o) => o.id === action.listingId);
      if (opp) {
        const evalResult = evaluateOpportunity(
          opp,
          student,
          documents,
          currentDate
        );
        const generated = buildReadinessChecklist(
          opp,
          evalResult,
          checklistCompleted,
          currentDate
        );
        const bridgeTasks = generated
          .filter((t) => !t.completed)
          .slice(0, 4)
          .map((t, idx) => ({
            ...t,
            id: `bridgeai-task-${opp.id}-${idx}-${t.id}`,
            title: `BridgeAI plan: ${t.title}`,
            completed: false,
          }));
        if (bridgeTasks.length > 0) {
          addCustomChecklistTasks(opp.id, bridgeTasks);
        } else {
          pushToast({
            title: "Checklist already complete",
            description: `All readiness tasks for ${opp.title} are already checked off.`,
            variant: "info",
          });
        }
      }
    }

    setPendingConfirm(null);
  };

  const copyEmailDraft = async (msgId: string, subject: string, body: string) => {
    try {
      await navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`);
      setCopiedMsgId(msgId);
      setTimeout(() => setCopiedMsgId(null), 2000);
    } catch {
      pushToast({
        title: "Copy failed",
        description: "Select the draft text manually to copy.",
        variant: "info",
      });
    }
  };

  const handleNewConversation = () => {
    setMessages([]);
    setPendingConfirm(null);
    setInput("");
    autoBriefingFiredRef.current = true; // don't auto-retrigger after explicit reset
  };

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Screen Context Strip + Focus Listing Chip + New Conversation */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EFE7DA]">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F6F0E5] px-3 py-1 text-xs font-medium text-[#383030]">
            <BridgeAiMark size={14} />
            <span>{screenMeta.title}</span>
          </span>

          {focusOpp && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D9F0EA] px-3 py-1 text-xs font-medium text-[#383030] max-w-[260px]">
              <span className="truncate">{focusOpp.title}</span>
              {onClearFocusListing && (
                <button
                  type="button"
                  onClick={onClearFocusListing}
                  aria-label={`Remove focus on ${focusOpp.title}`}
                  className="rounded-full hover:bg-white/60 p-0.5 cursor-pointer shrink-0"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </span>
          )}
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            onClick={handleNewConversation}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#FDFAF5] hover:bg-[#F6F0E5] border border-[#E5DFD5] px-3 py-1 text-xs font-medium text-[#383030] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            New conversation
          </button>
        )}
      </div>

      {/* Scrollable Conversation Area */}
      <div
        ref={scrollRef}
        aria-live="polite"
        className={cn(
          "flex-1 overflow-y-auto py-4 space-y-4 pr-1",
          compact ? "min-h-[260px]" : "min-h-[380px] max-h-[540px]"
        )}
      >
        {/* Empty State + Live Screen Starter Chips */}
        {messages.length === 0 && !loading && (
          <div className="space-y-5 py-2">
            <div className="rounded-[24px] bg-[#FDFAF5] p-5 space-y-2.5">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-full bg-[#DCE8FA] flex items-center justify-center shrink-0">
                  <BridgeAiMark size={20} />
                </span>
                <div>
                  <p className="font-display font-semibold text-base text-[#383030]">
                    Hi, I am BridgeAI
                  </p>
                  <p className="text-xs text-[#707070]">{screenMeta.subtitle}</p>
                </div>
              </div>
              <p className="text-sm text-[#707070] leading-relaxed">
                Ask about any of your 12 listings, why a requirement is Met or
                Unverified, or what to prepare first. I explain the rule engine
                results and cite each source — I never invent rules or change
                your data without confirmation.
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium text-[#707070]">
                BridgeAI can help with
              </p>
              <div className="flex flex-wrap gap-2">
                {starters.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendMessage(prompt)}
                    className="rounded-full bg-white hover:bg-[#383030] hover:text-white border border-[#E5DFD5] px-3.5 py-2 text-xs font-medium text-[#383030] transition-colors cursor-pointer text-left"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Messages */}
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={cn(
              "flex gap-2.5",
              msg.role === "user" ? "justify-end" : "justify-start"
            )}
          >
            {msg.role === "assistant" && (
              <div className="w-8 h-8 rounded-full bg-[#F6F0E5] flex items-center justify-center shrink-0 mt-1">
                <BridgeAiMark size={18} />
              </div>
            )}

            <div
              className={cn(
                "rounded-[22px] max-w-[90%] sm:max-w-[85%]",
                msg.role === "user"
                  ? "bg-[#383030] text-white px-4 py-3 text-[14px] sm:text-[15px] leading-relaxed"
                  : "bg-white border border-[#EFE7DA] p-4 sm:p-5 space-y-3.5 flex-1"
              )}
            >
              {msg.role === "user" ? (
                <p className="whitespace-pre-wrap break-words">{msg.content}</p>
              ) : (
                <>
                  {/* Tier label + Live/Offline indicator */}
                  {!msg.isError && (
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#F2ECE2]">
                      {msg.tier && <AssistantTierLabel tier={msg.tier} />}
                      {msg.mode === "gemini" ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D9F0EA] px-2.5 py-0.5 text-[11px] font-medium text-[#383030]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#3658D3]" aria-hidden="true" />
                          Live Gemini
                        </span>
                      ) : msg.mode === "offline" ? (
                        <span className="rounded-full bg-[#F6F0E5] px-2.5 py-0.5 text-[11px] font-medium text-[#707070]">
                          Offline answer
                        </span>
                      ) : null}
                    </div>
                  )}

                  {/* Answer text */}
                  <AnswerBody
                    text={msg.content}
                    animate={msg.id === latestAnimatedId}
                  />

                  {/* Friendly Retry on Error */}
                  {msg.isError && msg.retryPrompt && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <PillButton
                        variant="dark"
                        size="sm"
                        onClick={() => void sendMessage(msg.retryPrompt!)}
                      >
                        Retry
                      </PillButton>
                      <PillButton
                        variant="secondary"
                        size="sm"
                        onClick={() => void sendMessage(msg.retryPrompt!, true)}
                      >
                        Use offline answer
                      </PillButton>
                    </div>
                  )}

                  {/* Copyable Organizer Email Draft */}
                  {msg.emailDraft && (
                    <div className="rounded-[18px] bg-[#FDFAF5] border border-[#E5DFD5] p-4 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0CC] px-2.5 py-0.5 text-[11px] font-semibold text-[#383030]">
                          Draft only, not sent
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            void copyEmailDraft(
                              msg.id,
                              msg.emailDraft!.subject,
                              msg.emailDraft!.body
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-full bg-white hover:bg-[#383030] hover:text-white border border-[#E5DFD5] px-3 py-1 text-xs font-medium text-[#383030] transition-colors cursor-pointer"
                        >
                          {copiedMsgId === msg.id ? (
                            <>
                              <Check className="w-3 h-3" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              Copy draft
                            </>
                          )}
                        </button>
                      </div>
                      <p className="text-xs font-semibold text-[#383030]">
                        Subject: {msg.emailDraft.subject}
                      </p>
                      <pre className="text-xs text-[#383030] whitespace-pre-wrap font-sans leading-relaxed bg-white rounded-[14px] p-3 border border-[#EFE7DA]">
                        {msg.emailDraft.body}
                      </pre>
                    </div>
                  )}

                  {/* Validated Citation Chips */}
                  {msg.citations && msg.citations.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      <p className="text-[11px] font-medium text-[#707070]">
                        Cited sources
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {msg.citations.map(({ listingId }) => {
                          const opp = opportunities.find(
                            (o) => o.id === listingId
                          );
                          if (!opp) return null;
                          return (
                            <button
                              key={listingId}
                              type="button"
                              onClick={() => {
                                onNavigateClose?.();
                                navigate(`/opportunities/${opp.id}`);
                              }}
                              className="group text-left rounded-[16px] bg-[#FDFAF5] hover:bg-[#F6F0E5] border border-[#E5DFD5] px-3 py-2 transition-colors cursor-pointer space-y-1"
                            >
                              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#383030] group-hover:text-[#3658D3]">
                                <span>{opp.title}</span>
                                <ExternalLink className="w-3 h-3 shrink-0" />
                              </div>
                              <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#707070]">
                                <span>{opp.sourceName}</span>
                                <span>· Updated {formatDemoDate(opp.updatedAt)}</span>
                                <VerificationBadge status={opp.verification} />
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Proposed Action Pills (mutating actions require explicit confirmation) */}
                  {msg.suggestedActions && msg.suggestedActions.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {msg.suggestedActions.map((act, idx) => (
                        <button
                          key={`${act.type}-${act.listingId ?? act.profileField ?? idx}`}
                          type="button"
                          onClick={() => handleActionClick(msg.id, act)}
                          className={cn(
                            "rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                            act.type === "add_to_tracker" ||
                              act.type === "add_checklist_tasks"
                              ? "bg-[#70A2E1] hover:bg-[#3658D3] text-white"
                              : "bg-[#F6F0E5] hover:bg-[#383030] hover:text-white text-[#383030]"
                          )}
                        >
                          {act.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Explicit Confirmation Bar before mutating store state */}
                  {pendingConfirm && pendingConfirm.msgId === msg.id && (
                    <div
                      role="region"
                      aria-label="Confirm BridgeAI action"
                      className="rounded-[18px] bg-[#FFF0CC] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <p className="text-xs font-medium text-[#383030]">
                        {pendingConfirm.action.type === "add_to_tracker"
                          ? `Confirm adding "${opportunities.find((o) => o.id === pendingConfirm.action.listingId)?.title ?? "this listing"}" to your Application Tracker (Saved)?`
                          : `Confirm adding dated preparation tasks for "${opportunities.find((o) => o.id === pendingConfirm.action.listingId)?.title ?? "this listing"}" to your Readiness Checklist?`}
                      </p>
                      <div className="flex items-center gap-2 shrink-0">
                        <PillButton
                          variant="dark"
                          size="sm"
                          onClick={confirmPendingAction}
                        >
                          Confirm
                        </PillButton>
                        <PillButton
                          variant="secondary"
                          size="sm"
                          onClick={() => setPendingConfirm(null)}
                        >
                          Cancel
                        </PillButton>
                      </div>
                    </div>
                  )}

                  {/* Follow-up Chips */}
                  {msg.followUps && msg.followUps.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[#F2ECE2]">
                      {msg.followUps.map((fup) => (
                        <button
                          key={fup}
                          type="button"
                          disabled={loading}
                          onClick={() => void sendMessage(fup)}
                          className="rounded-full bg-[#FDFAF5] hover:bg-[#F6F0E5] border border-[#E5DFD5] px-3 py-1 text-[11px] font-medium text-[#383030] transition-colors cursor-pointer disabled:opacity-50"
                        >
                          {fup}
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        ))}

        {/* Three-shape Geometric Thinking Indicator */}
        {loading && (
          <div className="flex items-start gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#F6F0E5] flex items-center justify-center shrink-0 mt-1">
              <BridgeAiMark size={18} />
            </div>
            <BridgeAiThinking />
          </div>
        )}
      </div>

      {/* Rate-limit Countdown Notice */}
      {cooldownSeconds > 0 && (
        <div
          role="status"
          className="mb-2 rounded-[16px] bg-[#FFDAD6] px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#383030]"
        >
          <span>
            Rate limit cooldown: wait {cooldownSeconds}s for live AI.
          </span>
          {input.trim() && (
            <button
              type="button"
              onClick={() => void sendMessage(input, true)}
              className="underline font-semibold cursor-pointer"
            >
              Get offline answer now
            </button>
          )}
        </div>
      )}

      {/* Growing Textarea Input */}
      <div className="pt-3 border-t border-[#EFE7DA] space-y-2">
        <div className="rounded-[22px] bg-[#FDFAF5] border border-[#E5DFD5] p-2 flex items-end gap-2">
          <textarea
            ref={textareaRef}
            rows={1}
            value={input}
            disabled={loading}
            maxLength={MAX_INPUT_CHARS}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void sendMessage(input);
              }
            }}
            placeholder={
              focusOpp
                ? `Ask BridgeAI about ${focusOpp.title}...`
                : "Ask BridgeAI in English or Indonesian..."
            }
            aria-label="Message BridgeAI"
            className="flex-1 resize-none bg-transparent px-3 py-2 text-sm text-[#383030] placeholder:text-[#9E9D9C] focus:outline-none disabled:opacity-60 max-h-[136px]"
          />

          {input.length > 0 && !loading && (
            <button
              type="button"
              onClick={() => setInput("")}
              aria-label="Clear message"
              className="w-8 h-8 rounded-full hover:bg-[#F6F0E5] flex items-center justify-center text-[#707070] cursor-pointer shrink-0 mb-0.5"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            disabled={loading || !input.trim() || cooldownSeconds > 0}
            onClick={() => void sendMessage(input)}
            aria-label="Send message to BridgeAI"
            className="w-9 h-9 rounded-full bg-[#383030] hover:bg-[#3658D3] disabled:bg-[#D6D6D6] text-white flex items-center justify-center transition-colors cursor-pointer disabled:cursor-not-allowed shrink-0 mb-0.5"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#707070] px-1">
          <span>
            Prototype with demo data only. Do not enter real personal
            information.
          </span>
          {input.length > 1800 && (
            <span>
              {input.length}/{MAX_INPUT_CHARS}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
