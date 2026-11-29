"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCampusBridgeStore } from "@/store/useCampusBridgeStore";
import {
  buildReadinessChecklist,
  evaluateOpportunity,
} from "@/lib/eligibility";
import { daysUntil, formatDemoDate, parseDemoDate } from "@/lib/clock";
import { CategoryGlyph, PALETTE } from "@/components/ui/Shapes";
import {
  ScreenHelpButton,
  ScreenTourTrigger,
} from "@/components/tutorial/ScreenHelpButton";
import { cn } from "@/lib/utils";

interface RoadmapEvent {
  id: string;
  date: string;
  monthKey: string;
  type: "deadline" | "task" | "today";
  title: string;
  opportunityId?: string;
  opportunityTitle?: string;
  category?: string;
  effortMinutes: number;
  completed?: boolean;
  isSubmitted?: boolean;
}

export default function RoadmapPage() {
  const currentDate = useCampusBridgeStore((s) => s.currentDate);
  const student = useCampusBridgeStore((s) => s.student);
  const documents = useCampusBridgeStore((s) => s.documents);
  const opportunities = useCampusBridgeStore((s) => s.opportunities);
  const applications = useCampusBridgeStore((s) => s.applications);
  const bookmarks = useCampusBridgeStore((s) => s.bookmarks);
  const checklistCompleted = useCampusBridgeStore((s) => s.checklistCompleted);
  const toggleChecklistItem = useCampusBridgeStore((s) => s.toggleChecklistItem);

  const [viewMode, setViewMode] = useState<"timeline" | "calendar">("timeline");
  const [calendarMonth, setCalendarMonth] = useState<Date>(() =>
    parseDemoDate("2026-12-01")
  );
  const [selectedDayIso, setSelectedDayIso] = useState<string>("2026-12-08");

  const roadmapOpps = useMemo(() => {
    const ids = new Set<string>([
      ...applications.map((a) => a.opportunityId),
      ...bookmarks,
    ]);
    return opportunities
      .filter((o) => ids.has(o.id))
      .map((opp) => {
        const app = applications.find((a) => a.opportunityId === opp.id);
        const evaluation = evaluateOpportunity(
          opp,
          student,
          documents,
          currentDate
        );
        const tasks = buildReadinessChecklist(
          opp,
          evaluation,
          checklistCompleted,
          currentDate
        );
        const remainingWorkload = tasks
          .filter((t) => !t.completed)
          .reduce((sum, t) => sum + t.effortMinutes, 0);
        return {
          opp,
          app,
          evaluation,
          tasks,
          remainingWorkload,
          daysLeft: daysUntil(opp.deadline, currentDate),
        };
      })
      .sort((a, b) => a.daysLeft - b.daysLeft);
  }, [
    opportunities,
    applications,
    bookmarks,
    student,
    documents,
    checklistCompleted,
    currentDate,
  ]);

  const allEvents: RoadmapEvent[] = useMemo(() => {
    const list: RoadmapEvent[] = [
      {
        id: "marker-today",
        date: currentDate,
        monthKey: format(parseDemoDate(currentDate), "MMMM yyyy"),
        type: "today",
        title: `Today — ${formatDemoDate(currentDate, "EEEE, d MMMM yyyy")}`,
        effortMinutes: 0,
      },
    ];

    for (const item of roadmapOpps) {
      const isSubmitted =
        item.app?.stage === "submitted" || item.app?.stage === "result";
      list.push({
        id: `dl-${item.opp.id}`,
        date: item.opp.deadline,
        monthKey: format(parseDemoDate(item.opp.deadline), "MMMM yyyy"),
        type: "deadline",
        title: item.opp.title,
        opportunityId: item.opp.id,
        opportunityTitle: item.opp.title,
        category: item.opp.category,
        effortMinutes: item.remainingWorkload,
        isSubmitted,
      });

      if (!isSubmitted) {
        for (const task of item.tasks) {
          list.push({
            id: task.id,
            date: task.dueDate,
            monthKey: format(parseDemoDate(task.dueDate), "MMMM yyyy"),
            type: "task",
            title: task.title,
            opportunityId: item.opp.id,
            opportunityTitle: item.opp.title,
            category: task.category,
            effortMinutes: task.effortMinutes,
            completed: task.completed,
          });
        }
      }
    }

    return list.sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      if (a.type === "today") return -1;
      if (b.type === "today") return 1;
      return a.type === "deadline" ? -1 : 1;
    });
  }, [roadmapOpps, currentDate]);

  // Group events by big month names
  const groupedByMonth = useMemo(() => {
    const map = new Map<string, RoadmapEvent[]>();
    for (const ev of allEvents) {
      const arr = map.get(ev.monthKey) ?? [];
      arr.push(ev);
      map.set(ev.monthKey, arr);
    }
    return Array.from(map.entries());
  }, [allEvents]);

  const firstTaskId = allEvents.find((e) => e.type === "task")?.id;

  const calendarDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(calendarMonth), { weekStartsOn: 1 });
    const end = endOfWeek(endOfMonth(calendarMonth), { weekStartsOn: 1 });
    return eachDayOfInterval({ start, end });
  }, [calendarMonth]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, RoadmapEvent[]>();
    for (const ev of allEvents) {
      if (ev.type === "today") continue;
      const arr = map.get(ev.date) ?? [];
      arr.push(ev);
      map.set(ev.date, arr);
    }
    return map;
  }, [allEvents]);

  const selectedDayEvents = eventsByDate.get(selectedDayIso) ?? [];

  return (
    <div className="space-y-9 pb-16">
      <ScreenTourTrigger tourId="roadmap" />

      {/* Asymmetric Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
        <div className="lg:col-span-7">
          <h1 className="font-display text-5xl sm:text-6xl font-semibold leading-[0.95] text-[#383030]">
            Roadmap
          </h1>
          <p className="text-[16px] text-[#707070] mt-2">
            Every closing deadline and checklist milestone plotted on one
            charcoal line, anchored to today&apos;s vermilion triangle.
          </p>
        </div>

        <div className="lg:col-span-5 flex items-center lg:justify-end gap-3">
          <div className="inline-flex rounded-full bg-[#F6F0E5] p-1">
            <button
              type="button"
              onClick={() => setViewMode("timeline")}
              className={cn(
                "rounded-full px-4 py-1.5 text-xs font-medium cursor-pointer transition-colors",
                viewMode === "timeline"
                  ? "bg-[#383030] text-white"
                  : "text-[#707070] hover:text-[#383030]"
              )}
            >
              Node line
            </button>
            <button
              type="button"
              onClick={() => setViewMode("calendar")}
              className={cn(
                "rounded-full px-4 py-1.5 text-xs font-medium cursor-pointer transition-colors",
                viewMode === "calendar"
                  ? "bg-[#383030] text-white"
                  : "text-[#707070] hover:text-[#383030]"
              )}
            >
              Month calendar
            </button>
          </div>
          <ScreenHelpButton screenId="roadmap" />
        </div>
      </div>

      {/* TIMELINE NODE LINE GROUPED BY BIG MONTH NAMES */}
      {viewMode === "timeline" && (
        <div data-tour="roadmap-timeline" className="space-y-10">
          {groupedByMonth.map(([monthLabel, events]) => (
            <section key={monthLabel} className="space-y-4">
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#383030]">
                {monthLabel}
              </h2>

              <div className="relative pl-9 sm:pl-11 space-y-3.5 before:content-[''] before:absolute before:left-[15px] sm:before:left-[17px] before:top-3 before:bottom-3 before:w-[2px] before:bg-[#383030]">
                {events.map((ev) => {
                  if (ev.type === "today") {
                    return (
                      <div
                        key={ev.id}
                        data-tour="roadmap-today-marker"
                        className="relative rounded-full bg-[#FCE5DC] px-5 py-3 inline-flex items-center gap-3"
                      >
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 20 20"
                          className="absolute -left-[30px] sm:-left-[35px] top-1/2 -translate-y-1/2"
                          aria-hidden="true"
                        >
                          <polygon
                            points="10,2 19,18 1,18"
                            fill={PALETTE.vermilion}
                          />
                        </svg>
                        <span className="text-sm font-semibold text-[#EC5212]">
                          {ev.title}
                        </span>
                      </div>
                    );
                  }

                  const dLeft = daysUntil(ev.date, currentDate);
                  const isDeadline = ev.type === "deadline";

                  return (
                    <div
                      key={ev.id}
                      data-tour={
                        ev.id === firstTaskId ? "roadmap-task-node" : undefined
                      }
                      className={cn(
                        "relative rounded-[24px] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
                        isDeadline
                          ? "bg-[#FFE2D4]"
                          : ev.completed
                            ? "bg-[#E7F5F0]"
                            : "bg-[#FDFAF5]"
                      )}
                    >
                      {/* Node circle sitting directly on the charcoal timeline */}
                      <span
                        className={cn(
                          "absolute top-6 rounded-full border-[2px] border-[#383030]",
                          isDeadline
                            ? "-left-[28px] sm:-left-[33px] w-4 h-4 bg-[#3658D3]"
                            : "-left-[26px] sm:-left-[31px] w-3 h-3 bg-white"
                        )}
                        aria-hidden="true"
                      />

                      <div className="flex items-start gap-3.5 min-w-0">
                        {!isDeadline && (
                          <button
                            type="button"
                            onClick={() => toggleChecklistItem(ev.id)}
                            aria-label={`Toggle ${ev.title}`}
                            className={cn(
                              "w-6 h-6 rounded-full border-[2px] border-[#383030] flex items-center justify-center shrink-0 mt-0.5 cursor-pointer transition-colors",
                              ev.completed ? "bg-[#77C6B3]" : "bg-white"
                            )}
                          >
                            {ev.completed && (
                              <span className="w-2.5 h-2.5 rounded-full bg-[#383030]" />
                            )}
                          </button>
                        )}
                        {isDeadline && ev.category && (
                          <CategoryGlyph category={ev.category} size={24} />
                        )}

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#707070]">
                            <span className="font-semibold text-[#383030]">
                              {formatDemoDate(ev.date, "EEE, d MMM")}
                            </span>
                            <span>·</span>
                            <span>
                              {isDeadline
                                ? ev.isSubmitted
                                  ? "Submitted"
                                  : dLeft >= 0
                                    ? `${dLeft} days left`
                                    : "Closed"
                                : `~${ev.effortMinutes} min prep`}
                            </span>
                          </div>
                          <p
                            className={cn(
                              "font-display font-semibold text-[16px] mt-0.5",
                              ev.completed
                                ? "line-through text-[#707070]"
                                : "text-[#383030]"
                            )}
                          >
                            {isDeadline ? `Deadline: ${ev.title}` : ev.title}
                          </p>
                          {!isDeadline && ev.opportunityTitle && (
                            <p className="text-xs text-[#707070] mt-0.5">
                              {ev.opportunityTitle}
                            </p>
                          )}
                        </div>
                      </div>

                      {ev.opportunityId && (
                        <Link
                          href={`/opportunities/${ev.opportunityId}`}
                          className="text-xs font-semibold text-[#3658D3] hover:text-[#383030] shrink-0 pl-9 sm:pl-0"
                        >
                          Inspect →
                        </Link>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* MONTH CALENDAR VIEW */}
      {viewMode === "calendar" && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
          <section className="xl:col-span-2 rounded-[32px] bg-[#FDFAF5] p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-2xl font-semibold text-[#383030]">
                {format(calendarMonth, "MMMM yyyy")}
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCalendarMonth((m) => subMonths(m, 1))}
                  aria-label="Previous month"
                  className="w-9 h-9 rounded-full bg-white hover:bg-[#F6F0E5] flex items-center justify-center text-[#383030] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setCalendarMonth(parseDemoDate(currentDate))}
                  className="rounded-full bg-white hover:bg-[#F6F0E5] px-3.5 py-1.5 text-xs font-medium text-[#383030] cursor-pointer"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => setCalendarMonth((m) => addMonths(m, 1))}
                  aria-label="Next month"
                  className="w-9 h-9 rounded-full bg-white hover:bg-[#F6F0E5] flex items-center justify-center text-[#383030] cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-2 text-center text-xs font-medium text-[#707070] mb-2">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-2">
              {calendarDays.map((day) => {
                const iso = format(day, "yyyy-MM-dd");
                const dayEvents = eventsByDate.get(iso) ?? [];
                const isToday = iso === currentDate;
                const isSelected = iso === selectedDayIso;
                const inMonth = isSameMonth(day, calendarMonth);

                return (
                  <button
                    key={iso}
                    type="button"
                    onClick={() => setSelectedDayIso(iso)}
                    className={cn(
                      "min-h-[82px] rounded-2xl p-2 text-left flex flex-col justify-between transition-colors cursor-pointer",
                      !inMonth && "opacity-35",
                      isSelected
                        ? "bg-[#383030] text-white"
                        : isToday
                          ? "bg-[#FCE5DC] text-[#383030]"
                          : "bg-white hover:bg-[#F6F0E5] text-[#383030]"
                    )}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="text-xs font-semibold">
                        {format(day, "d")}
                      </span>
                      {isToday && (
                        <svg width="10" height="10" viewBox="0 0 12 12" aria-hidden="true">
                          <polygon points="6,1 11,11 1,11" fill={PALETTE.vermilion} />
                        </svg>
                      )}
                    </div>

                    <div className="space-y-1 w-full">
                      {dayEvents.slice(0, 2).map((ev) => (
                        <div
                          key={ev.id}
                          className={cn(
                            "rounded-full px-2 py-0.5 text-[10px] font-medium truncate",
                            ev.type === "deadline"
                              ? "bg-[#FFD37D] text-[#383030]"
                              : "bg-[#D9F0EA] text-[#383030]"
                          )}
                        >
                          {ev.opportunityTitle}
                        </div>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <aside className="rounded-[28px] bg-[#FDFAF5] p-6 space-y-4">
            <h3 className="font-display text-2xl font-semibold text-[#383030]">
              {formatDemoDate(selectedDayIso, "EEEE, d MMM yyyy")}
            </h3>
            {selectedDayEvents.length === 0 ? (
              <p className="text-sm text-[#707070] py-6">
                No deadlines or checklist milestones on this date. Select any
                colored day on the grid.
              </p>
            ) : (
              <div className="space-y-3">
                {selectedDayEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="rounded-2xl bg-white p-4 space-y-1.5"
                  >
                    <p className="text-xs font-medium text-[#707070]">
                      {ev.type === "deadline"
                        ? "Closing deadline"
                        : "Checklist milestone"}
                    </p>
                    <p className="font-display font-semibold text-[15px] text-[#383030]">
                      {ev.title}
                    </p>
                    {ev.opportunityId && (
                      <Link
                        href={`/opportunities/${ev.opportunityId}`}
                        className="inline-block text-xs font-medium text-[#3658D3] pt-1"
                      >
                        Open opportunity →
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
