"use client";

import React from "react";
import Link from "next/link";
import { EmptyStateFigure } from "@/components/ui/Shapes";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="min-h-screen bg-[#FFE0DE] p-4 sm:p-8 flex items-center justify-center">
      <div className="w-full max-w-xl rounded-[36px] bg-white p-8 sm:p-12 text-center space-y-5">
        <EmptyStateFigure variant="triangle" />
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#383030]">
          Something went off-track
        </h1>
        <p className="text-[16px] text-[#707070] leading-relaxed">
          Try reloading this view or return safely to your dashboard.
        </p>
        <div className="pt-2 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="rounded-full bg-[#383030] hover:bg-[#231D1D] text-white px-6 py-3 text-sm font-medium cursor-pointer"
          >
            Try again
          </button>
          <Link
            href="/dashboard"
            className="rounded-full bg-[#F6F0E5] hover:bg-[#EAE1D2] text-[#383030] px-6 py-3 text-sm font-medium"
          >
            Dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
