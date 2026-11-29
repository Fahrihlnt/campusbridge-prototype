"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  KeyboardSensor,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Trash2 } from "lucide-react";
import { useCampusBridgeStore } from "@/store/useCampusBridgeStore";
import {
  buildReadinessChecklist,
  evaluateOpportunity,
} from "@/lib/eligibility";
import { daysUntil, formatDemoDate } from "@/lib/clock";
import {
  ApplicationItem,
  ApplicationStage,
  EligibilityEvaluation,
  Opportunity,
} from "@/types";
import { CategoryGlyph, PALETTE, PillMeter } from "@/components/ui/Shapes";
import { PillButton } from "@/components/ui/PillButton";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  ScreenHelpButton,
  ScreenTourTrigger,
} from "@/components/tutorial/ScreenHelpButton";
import { cn } from "@/lib/utils";

const COLUMNS: {
  id: ApplicationStage;
  title: string;
  bg: string;
  dot: string;
  subtitle: string;
}[] = [
  {
    id: "saved",
    title: "Saved",
    bg: "#FFDAD6",
    dot: PALETTE.vermilion,
    subtitle: "Shortlisted to review",
  },
  {
    id: "preparing",
    title: "Preparing",
    bg: "#FFF0CC",
    dot: PALETTE.butter,
    subtitle: "Closing gaps & docs",
  },
  {
    id: "submitted",
    title: "Submitted",
    bg: "#D9F0EA",
    dot: PALETTE.mint,
    subtitle: "Sent before deadline",
  },
  {
    id: "result",
    title: "Result",
    bg: "#DCE8FA",
    dot: PALETTE.cobalt,
    subtitle: "Shortlisted or outcomes",
  },
];

interface EnrichedApp {
  app: ApplicationItem;
  opp: Opportunity;
  evaluation: EligibilityEvaluation;
  progress: number;
  daysLeft: number;
}

function KanbanCardContent({
  item,
  isOverlay = false,
  isFirstCard = false,
  onMoveStage,
  onRemove,
}: {
  item: EnrichedApp;
  isOverlay?: boolean;
  isFirstCard?: boolean;
  onMoveStage?: (stage: ApplicationStage) => void;
  onRemove?: () => void;
}) {
  const { app, opp, evaluation, progress, daysLeft } = item;
  const filledPills = Math.max(1, Math.round((progress / 100) * 6));

  return (
    <div
      className={cn(
        "rounded-[22px] bg-white p-4 space-y-3 select-none transition-transform",
        isOverlay && "rotate-[2deg] scale-[1.03] border-[2px] border-[#383030]"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <CategoryGlyph category={opp.category} size={20} />
          <span className="text-xs font-medium text-[#707070]">
            {app.stage === "submitted"
              ? "Submitted"
              : daysLeft >= 0
                ? `${daysLeft}d left`
                : "Closed"}
          </span>
        </div>
        <GripVertical
          className="w-4 h-4 text-[#9E9D9C] shrink-0 cursor-grab active:cursor-grabbing"
          aria-hidden="true"
        />
      </div>

      <div>
        <Link
          href={`/opportunities/${opp.id}`}
          data-tour={isFirstCard ? "tracker-card-link" : undefined}
          onPointerDown={(e) => e.stopPropagation()}
          className="font-display font-semibold text-[16px] text-[#383030] hover:text-[#3658D3] transition-colors leading-snug block"
        >
          {opp.title}
        </Link>
        <p className="text-xs text-[#707070] mt-0.5">{opp.organizer}</p>
      </div>

      {/* Progress as a flat row of pills */}
      <div
        data-tour={isFirstCard ? "tracker-card-pills" : undefined}
        className="space-y-1.5 pt-1"
      >
        <div className="flex items-center justify-between text-xs">
          <span className="text-[#707070]">
            {evaluation.metCount}/{evaluation.totalCount} met · Docs{" "}
            {evaluation.documentReadiness.readyCount}/
            {evaluation.documentReadiness.totalCount}
          </span>
          <span className="font-semibold text-[#383030]">{progress}%</span>
        </div>
        <PillMeter
          filled={filledPills}
          total={6}
          fillColor={progress >= 80 ? PALETTE.mint : PALETTE.cobalt}
          emptyColor="#F2ECE2"
          size="sm"
        />
      </div>

      {app.notes && (
        <p className="text-xs text-[#707070] bg-[#FDFAF5] rounded-xl px-3 py-2 leading-relaxed">
          {app.notes}
        </p>
      )}

      {!isOverlay && onMoveStage && (
        <div
          className="pt-2 border-t border-[#F2ECE2] flex items-center justify-between gap-2"
          onPointerDown={(e) => e.stopPropagation()}
        >
          <select
            aria-label={`Move ${opp.title} to stage`}
            value={app.stage}
            onChange={(e) => onMoveStage(e.target.value as ApplicationStage)}
            className="rounded-full bg-[#F6F0E5] px-3 py-1 text-xs font-medium text-[#383030] cursor-pointer"
          >
            {COLUMNS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>

          {onRemove && (
            <button
              type="button"
              onClick={onRemove}
              aria-label={`Remove ${opp.title}`}
              className="p-1.5 rounded-full text-[#9E9D9C] hover:text-[#EC5212] hover:bg-[#FCE5DC] cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function DraggableCard({
  item,
  isFirstCard,
  onMoveStage,
  onRemove,
}: {
  item: EnrichedApp;
  isFirstCard: boolean;
  onMoveStage: (stage: ApplicationStage) => void;
  onRemove: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id: item.opp.id });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform) }}
      data-tour={isFirstCard ? "tracker-first-card" : undefined}
      {...listeners}
      {...attributes}
      className={cn("touch-none", isDragging && "opacity-35")}
    >
      <KanbanCardContent
        item={item}
        isFirstCard={isFirstCard}
        onMoveStage={onMoveStage}
        onRemove={onRemove}
      />
    </div>
  );
}

function DroppableColumn({
  column,
  items,
  firstOppId,
  onMoveStage,
  onRemove,
}: {
  column: (typeof COLUMNS)[number];
  items: EnrichedApp[];
  firstOppId?: string;
  onMoveStage: (oppId: string, stage: ApplicationStage) => void;
  onRemove: (oppId: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });

  return (
    <section
      ref={setNodeRef}
      aria-label={`${column.title} column`}
      className={cn(
        "rounded-[28px] p-4 flex flex-col min-h-[420px] transition-all",
        isOver && "ring-[2.5px] ring-[#383030]"
      )}
      style={{ backgroundColor: column.bg }}
    >
      <div className="flex items-start justify-between gap-2 px-1 pb-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#383030]">
            {column.title}
          </h2>
          <p className="text-xs text-[#383030]/70">{column.subtitle}</p>
        </div>
        <span className="w-7 h-7 rounded-full bg-white text-xs font-semibold text-[#383030] flex items-center justify-center">
          {items.length}
        </span>
      </div>

      <div className="space-y-3 flex-1">
        {items.length === 0 ? (
          <div className="h-32 rounded-[20px] border-[1.75px] border-dashed border-[#383030]/35 flex items-center justify-center text-xs text-[#383030]/75 text-center px-4">
            {isOver
              ? `Release to move into ${column.title}`
              : `Drag an application into ${column.title}`}
          </div>
        ) : (
          items.map((item) => (
            <DraggableCard
              key={item.opp.id}
              item={item}
              isFirstCard={item.opp.id === firstOppId}
              onMoveStage={(stage) => onMoveStage(item.opp.id, stage)}
              onRemove={() => onRemove(item.opp.id)}
            />
          ))
        )}
      </div>
    </section>
  );
}

export default function TrackerPage() {
  const currentDate = useCampusBridgeStore((s) => s.currentDate);
  const student = useCampusBridgeStore((s) => s.student);
  const documents = useCampusBridgeStore((s) => s.documents);
  const opportunities = useCampusBridgeStore((s) => s.opportunities);
  const applications = useCampusBridgeStore((s) => s.applications);
  const checklistCompleted = useCampusBridgeStore((s) => s.checklistCompleted);

  const moveApplication = useCampusBridgeStore((s) => s.moveApplication);
  const removeApplication = useCampusBridgeStore((s) => s.removeApplication);
  const pushToast = useCampusBridgeStore((s) => s.pushToast);

  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor)
  );

  const enrichedApps: EnrichedApp[] = useMemo(() => {
    return applications
      .map((app) => {
        const opp = opportunities.find((o) => o.id === app.opportunityId);
        if (!opp) return null;
        const evaluation = evaluateOpportunity(
          opp,
          student,
          documents,
          currentDate
        );
        const checklist = buildReadinessChecklist(
          opp,
          evaluation,
          checklistCompleted,
          currentDate
        );
        const doneCount = checklist.filter((t) => t.completed).length;
        const checklistPct =
          checklist.length === 0
            ? 100
            : Math.round((doneCount / checklist.length) * 100);

        let progress = Math.round(
          evaluation.matchScore * 0.45 +
            evaluation.documentReadiness.percentage * 0.35 +
            checklistPct * 0.2
        );
        if (app.stage === "submitted" || app.stage === "result") {
          progress = 100;
        } else if (
          app.manualProgressOverride !== undefined &&
          doneCount === 0
        ) {
          progress = Math.max(app.manualProgressOverride, progress);
        }

        return {
          app,
          opp,
          evaluation,
          progress: Math.min(100, progress),
          daysLeft: daysUntil(opp.deadline, currentDate),
        };
      })
      .filter((x): x is EnrichedApp => Boolean(x));
  }, [
    applications,
    opportunities,
    student,
    documents,
    checklistCompleted,
    currentDate,
  ]);

  const activeItem = enrichedApps.find((i) => i.opp.id === activeId) ?? null;
  const firstOppId = enrichedApps[0]?.opp.id;

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(String(event.active.id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;

    const oppId = String(active.id);
    const targetStage = String(over.id) as ApplicationStage;
    const current = applications.find((a) => a.opportunityId === oppId);
    if (!current || current.stage === targetStage) return;

    const opp = opportunities.find((o) => o.id === oppId);
    moveApplication(oppId, targetStage);
    pushToast({
      title: `Moved to ${targetStage}`,
      description: opp
        ? `${opp.title} updated on ${formatDemoDate(currentDate)}.`
        : "Stage updated.",
      variant: targetStage === "submitted" ? "success" : "info",
    });
  };

  return (
    <div className="space-y-8 pb-16">
      <ScreenTourTrigger tourId="tracker" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
        <div className="lg:col-span-7">
          <h1 className="font-display text-5xl sm:text-6xl font-semibold leading-[0.95] text-[#383030]">
            Tracker
          </h1>
          <p className="text-[16px] text-[#707070] mt-2">
            Drag white cards across the four pastel columns as requirements and
            documents reach ready.
          </p>
        </div>

        <div className="lg:col-span-5 flex items-center lg:justify-end gap-3">
          <Link href="/discover">
            <PillButton variant="primary" size="sm">
              + Add opportunity
            </PillButton>
          </Link>
          <ScreenHelpButton screenId="tracker" />
        </div>
      </div>

      {enrichedApps.length === 0 ? (
        <EmptyState
          variant="circle"
          title="No tracked applications yet"
          description="Open Discover and click + Track on any opportunity to start building your submission pipeline."
          action={
            <Link href="/discover">
              <PillButton variant="primary">Explore opportunities</PillButton>
            </Link>
          }
        />
      ) : (
        <DndContext
          sensors={sensors}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div
            data-tour="tracker-columns"
            className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start"
          >
            {COLUMNS.map((col) => (
              <DroppableColumn
                key={col.id}
                column={col}
                items={enrichedApps.filter((i) => i.app.stage === col.id)}
                firstOppId={firstOppId}
                onMoveStage={(oppId, stage) => {
                  moveApplication(oppId, stage);
                  pushToast({
                    title: `Stage updated to ${stage}`,
                    variant: stage === "submitted" ? "success" : "info",
                  });
                }}
                onRemove={(oppId) => {
                  removeApplication(oppId);
                  pushToast({ title: "Removed from tracker", variant: "info" });
                }}
              />
            ))}
          </div>

          <DragOverlay>
            {activeItem ? (
              <KanbanCardContent item={activeItem} isOverlay />
            ) : null}
          </DragOverlay>
        </DndContext>
      )}
    </div>
  );
}
