"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { EmptyStateFigure } from "./Shapes";

interface EmptyStateProps {
  icon?: React.ReactNode;
  variant?: "half-circle" | "triangle" | "circle";
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  variant = "half-circle",
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "rounded-[28px] bg-[#FDFAF5] p-10 text-center flex flex-col items-center justify-center max-w-lg mx-auto",
        className
      )}
    >
      <EmptyStateFigure variant={variant} />
      <h3 className="font-display text-2xl font-semibold text-[#383030] mt-4">
        {title}
      </h3>
      <p className="text-[15px] text-[#707070] mt-2 leading-relaxed max-w-sm">
        {description}
      </p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "rounded-[28px] bg-[#F6F0E5] p-6 animate-pulse space-y-4",
        className
      )}
      aria-hidden="true"
    >
      <div className="h-5 w-24 rounded-full bg-[#E5DFD5]" />
      <div className="h-7 w-3/4 rounded-xl bg-[#E5DFD5]" />
      <div className="h-4 w-1/2 rounded-xl bg-[#E5DFD5]" />
    </div>
  );
}
