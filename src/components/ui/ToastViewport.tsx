"use client";

import React from "react";
import { X } from "lucide-react";
import { useCampusBridgeStore } from "@/store/useCampusBridgeStore";
import { PALETTE } from "./Shapes";

export function ToastViewport() {
  const toasts = useCampusBridgeStore((s) => s.toasts);
  const dismissToast = useCampusBridgeStore((s) => s.dismissToast);

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-20 right-4 sm:right-6 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const variant = toast.variant ?? "info";
        const dotColor = {
          success: PALETTE.mint,
          warning: PALETTE.butter,
          error: PALETTE.vermilion,
          info: PALETTE.sky,
        }[variant];

        return (
          <div
            key={toast.id}
            className="pointer-events-auto rounded-2xl bg-[#383030] text-white px-4 py-3.5 flex items-start gap-3"
          >
            <span
              className="w-3 h-3 rounded-full mt-1 shrink-0"
              style={{ backgroundColor: dotColor }}
              aria-hidden="true"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white leading-snug">
                {toast.title}
              </p>
              {toast.description && (
                <p className="text-xs text-[#DFD9D2] mt-0.5 leading-relaxed">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-[#BDB6AE] hover:text-white p-1 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
