"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useCampusBridgeStore } from "@/store/useCampusBridgeStore";
import { daysUntil, formatDemoDate } from "@/lib/clock";
import { NotificationCategory } from "@/types";
import { EmptyState } from "@/components/ui/EmptyState";
import { PillButton } from "@/components/ui/PillButton";
import { Drawer } from "@/components/ui/ModalDrawer";
import { PALETTE, StatusShape } from "@/components/ui/Shapes";
import {
  ScreenHelpButton,
  ScreenTourTrigger,
} from "@/components/tutorial/ScreenHelpButton";
import { cn } from "@/lib/utils";

const FILTER_TABS: { id: "all" | NotificationCategory; label: string }[] = [
  { id: "all", label: "All" },
  { id: "deadlines", label: "Deadlines" },
  { id: "documents", label: "Documents" },
  { id: "matches", label: "New matches" },
  { id: "sources", label: "Source updates" },
];

export default function NotificationsPage() {
  const currentDate = useCampusBridgeStore((s) => s.currentDate);
  const notifications = useCampusBridgeStore((s) => s.notifications);
  const prefs = useCampusBridgeStore((s) => s.notificationPrefs);
  const opportunities = useCampusBridgeStore((s) => s.opportunities);
  const applications = useCampusBridgeStore((s) => s.applications);
  const bookmarks = useCampusBridgeStore((s) => s.bookmarks);

  const markNotificationRead = useCampusBridgeStore(
    (s) => s.markNotificationRead
  );
  const markAllNotificationsRead = useCampusBridgeStore(
    (s) => s.markAllNotificationsRead
  );
  const updateNotificationPrefs = useCampusBridgeStore(
    (s) => s.updateNotificationPrefs
  );
  const setDemoControlsOpen = useCampusBridgeStore((s) => s.setDemoControlsOpen);
  const pushToast = useCampusBridgeStore((s) => s.pushToast);

  const [activeFilter, setActiveFilter] = useState<
    "all" | NotificationCategory
  >("all");
  const [prefsOpen, setPrefsOpen] = useState(false);

  const filtered = useMemo(() => {
    if (activeFilter === "all") return notifications;
    return notifications.filter((n) => n.category === activeFilter);
  }, [notifications, activeFilter]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const upcomingTriggers = useMemo(() => {
    const activeIds = new Set([
      ...applications
        .filter((a) => a.stage === "saved" || a.stage === "preparing")
        .map((a) => a.opportunityId),
      ...bookmarks,
    ]);
    return opportunities
      .filter((o) => activeIds.has(o.id))
      .map((o) => ({ opp: o, daysLeft: daysUntil(o.deadline, currentDate) }))
      .filter((x) => x.daysLeft >= 0)
      .sort((a, b) => a.daysLeft - b.daysLeft)
      .slice(0, 4);
  }, [opportunities, applications, bookmarks, currentDate]);

  const togglePref = (
    key:
      | "deadlines"
      | "documents"
      | "matches"
      | "sources"
      | "tierD7"
      | "tierD3"
      | "tierD1"
      | "quietHoursEnabled"
  ) => {
    updateNotificationPrefs({ [key]: !prefs[key] });
    pushToast({ title: "Reminder preferences updated", variant: "info" });
  };

  return (
    <div className="space-y-8 pb-16">
      <ScreenTourTrigger tourId="notifications" />

      {/* Asymmetric Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
        <div className="lg:col-span-6">
          <h1 className="font-display text-5xl sm:text-6xl font-semibold leading-[0.95] text-[#383030]">
            Notifications
          </h1>
          <p className="text-[16px] text-[#707070] mt-2">
            Tiered D-7, D-3, and D-1 reminders that name the exact file or rule
            still incomplete.
          </p>
        </div>

        <div className="lg:col-span-6 flex flex-wrap lg:justify-end items-center gap-2.5">
          <PillButton
            data-tour="notif-clock-trigger"
            variant="secondary"
            size="sm"
            onClick={() => setDemoControlsOpen(true)}
          >
            Fast-forward clock
          </PillButton>

          <PillButton
            data-tour="notif-prefs-btn"
            variant="dark"
            size="sm"
            onClick={() => setPrefsOpen(true)}
          >
            Preferences
          </PillButton>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllNotificationsRead}
              className="text-xs font-medium text-[#3658D3] hover:text-[#383030] px-2 cursor-pointer"
            >
              Mark all read ({unreadCount})
            </button>
          )}

          <ScreenHelpButton screenId="notifications" />
        </div>
      </div>

      {/* Category Filter Pills */}
      <div data-tour="notif-filters" className="flex flex-wrap gap-2">
        {FILTER_TABS.map((tab) => {
          const count =
            tab.id === "all"
              ? notifications.length
              : notifications.filter((n) => n.category === tab.id).length;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveFilter(tab.id)}
              className={cn(
                "rounded-full px-4 py-1.5 text-[13px] font-medium cursor-pointer transition-colors",
                activeFilter === tab.id
                  ? "bg-[#383030] text-white"
                  : "bg-[#F6F0E5] text-[#383030] hover:bg-[#EAE1D2]"
              )}
            >
              {tab.label} ({count})
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        {/* Plain Shape-Marked List */}
        <div className="xl:col-span-8">
          {filtered.length === 0 ? (
            <EmptyState
              variant="circle"
              title="No reminders in this category"
              description="Switch back to All or fast-forward the demo clock by +3 days to watch a live D-3 reminder arrive."
              action={
                <PillButton
                  variant="secondary"
                  onClick={() => setActiveFilter("all")}
                >
                  Show all alerts
                </PillButton>
              }
            />
          ) : (
            <div className="divide-y divide-[#EFE7DA]">
              {filtered.map((n, idx) => {
                const isUrgent =
                  n.tier === "D-3" || n.tier === "D-1" || n.tier === "D-0";
                const shape = isUrgent
                  ? "unmet"
                  : n.category === "documents"
                    ? "unverified"
                    : "met";

                return (
                  <article
                    key={n.id}
                    data-tour={idx === 0 ? "notif-first-item" : undefined}
                    className={cn(
                      "py-5 first:pt-2 flex flex-col sm:flex-row sm:items-start justify-between gap-4 rounded-2xl transition-colors",
                      isUrgent && !n.read && "bg-[#FCECE6] px-5 my-2"
                    )}
                  >
                    <div className="flex items-start gap-4 flex-1 min-w-0">
                      <div className="pt-1">
                        <StatusShape status={shape} size={18} />
                      </div>
                      <div className="space-y-1.5 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          {n.tier && n.tier !== "info" && (
                            <span
                              className="rounded-full px-2.5 py-0.5 text-xs font-semibold"
                              style={{
                                backgroundColor: isUrgent
                                  ? PALETTE.vermilion
                                  : PALETTE.butter,
                                color: isUrgent ? "#FFFFFF" : PALETTE.ink,
                              }}
                            >
                              {n.tier}
                            </span>
                          )}
                          <span className="text-xs text-[#9E9D9C]">
                            {formatDemoDate(n.createdAt)}
                          </span>
                          {!n.read && (
                            <span className="text-xs font-semibold text-[#3658D3]">
                              · Unread
                            </span>
                          )}
                        </div>
                        <h2 className="font-display text-lg font-semibold text-[#383030]">
                          {n.title}
                        </h2>
                        <p className="text-[15px] text-[#707070] leading-relaxed">
                          {n.message}
                        </p>
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end gap-2 pl-8 sm:pl-0 shrink-0">
                      {n.opportunityId && (
                        <Link
                          href={`/opportunities/${n.opportunityId}`}
                          onClick={() => markNotificationRead(n.id)}
                        >
                          <PillButton variant="primary" size="sm">
                            Resolve gap →
                          </PillButton>
                        </Link>
                      )}
                      {n.documentId && !n.opportunityId && (
                        <Link
                          href="/documents"
                          onClick={() => markNotificationRead(n.id)}
                        >
                          <PillButton variant="secondary" size="sm">
                            Open Documents →
                          </PillButton>
                        </Link>
                      )}
                      {!n.read && (
                        <button
                          type="button"
                          onClick={() => markNotificationRead(n.id)}
                          className="text-xs text-[#707070] hover:text-[#383030] cursor-pointer"
                        >
                          Mark read
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Next Scheduled Triggers Side Block */}
        <aside className="xl:col-span-4 rounded-[28px] bg-[#FDFAF5] p-6 space-y-4">
          <h3 className="font-display text-xl font-semibold text-[#383030]">
            Upcoming smart triggers
          </h3>
          <p className="text-sm text-[#707070] leading-relaxed">
            Advance the demo clock by +3 days in Demo controls to watch these
            fire automatically.
          </p>
          <ul className="space-y-2.5">
            {upcomingTriggers.map(({ opp, daysLeft }) => (
              <li
                key={opp.id}
                className="rounded-2xl bg-white px-4 py-3 flex items-center justify-between gap-2 text-sm"
              >
                <span className="font-medium text-[#383030] truncate">
                  {opp.title}
                </span>
                <span className="font-semibold text-[#EC5212] shrink-0">
                  D-{daysLeft}
                </span>
              </li>
            ))}
          </ul>
        </aside>
      </div>

      {/* Slide-in Preferences Drawer */}
      <Drawer
        open={prefsOpen}
        onClose={() => setPrefsOpen(false)}
        title="Reminder preferences"
        subtitle="Choose which alerts arrive, which tiers fire, and when quiet hours pause them."
      >
        <div className="space-y-6">
          <div className="space-y-3">
            <h3 className="font-display text-base font-semibold text-[#383030]">
              Alert types
            </h3>
            {(
              [
                ["deadlines", "Tiered deadline reminders"],
                ["documents", "Missing & expiring document alerts"],
                ["matches", "New high-match opportunities"],
                ["sources", "Listing updated or verified alerts"],
              ] as const
            ).map(([key, label]) => (
              <div
                key={key}
                className="flex items-center justify-between gap-3 py-1"
              >
                <span className="text-sm text-[#383030]">{label}</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={prefs[key]}
                  onClick={() => togglePref(key)}
                  className={cn(
                    "w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer shrink-0",
                    prefs[key] ? "bg-[#77C6B3]" : "bg-[#E5DFD5]"
                  )}
                >
                  <span
                    className={cn(
                      "block w-5 h-5 rounded-full bg-white transition-transform",
                      prefs[key] ? "translate-x-5" : "translate-x-0"
                    )}
                  />
                </button>
              </div>
            ))}
          </div>

          <div className="space-y-2.5 pt-4 border-t border-[#F2ECE2]">
            <h3 className="font-display text-base font-semibold text-[#383030]">
              Active reminder tiers
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ["tierD7", "D-7"],
                  ["tierD3", "D-3"],
                  ["tierD1", "D-1"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => togglePref(key)}
                  className={cn(
                    "rounded-full py-2 text-xs font-semibold cursor-pointer transition-colors",
                    prefs[key]
                      ? "bg-[#383030] text-white"
                      : "bg-[#F6F0E5] text-[#707070]"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5 pt-4 border-t border-[#F2ECE2]">
            <h3 className="font-display text-base font-semibold text-[#383030]">
              Digest frequency
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {(["instant", "daily", "weekly"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => updateNotificationPrefs({ digestMode: mode })}
                  className={cn(
                    "rounded-full py-2 text-xs font-medium capitalize cursor-pointer transition-colors",
                    prefs.digestMode === mode
                      ? "bg-[#70A2E1] text-white"
                      : "bg-[#F6F0E5] text-[#383030]"
                  )}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-[#F2ECE2]">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-[#383030]">
                Quiet hours
              </h3>
              <button
                type="button"
                role="switch"
                aria-checked={prefs.quietHoursEnabled}
                onClick={() => togglePref("quietHoursEnabled")}
                className={cn(
                  "w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer",
                  prefs.quietHoursEnabled ? "bg-[#383030]" : "bg-[#E5DFD5]"
                )}
              >
                <span
                  className={cn(
                    "block w-5 h-5 rounded-full bg-white transition-transform",
                    prefs.quietHoursEnabled ? "translate-x-5" : "translate-x-0"
                  )}
                />
              </button>
            </div>
            {prefs.quietHoursEnabled && (
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="time"
                  value={prefs.quietHoursStart}
                  onChange={(e) =>
                    updateNotificationPrefs({ quietHoursStart: e.target.value })
                  }
                  aria-label="Quiet hours start"
                  className="rounded-2xl bg-[#FDFAF5] border border-[#E5DFD5] px-3 py-2 text-sm text-[#383030]"
                />
                <input
                  type="time"
                  value={prefs.quietHoursEnd}
                  onChange={(e) =>
                    updateNotificationPrefs({ quietHoursEnd: e.target.value })
                  }
                  aria-label="Quiet hours end"
                  className="rounded-2xl bg-[#FDFAF5] border border-[#E5DFD5] px-3 py-2 text-sm text-[#383030]"
                />
              </div>
            )}
          </div>
        </div>
      </Drawer>
    </div>
  );
}
