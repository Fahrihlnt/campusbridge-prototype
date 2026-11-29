"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidthClass?: string;
}

/**
 * Flat white rounded modal on charcoal 55% overlay. Zero backdrop-blur, zero shadows.
 */
export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidthClass = "max-w-lg",
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        className="fixed inset-0 bg-[#383030]/55"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={cn(
          "relative z-10 w-full bg-white rounded-[32px] p-6 sm:p-8 max-h-[90vh] overflow-y-auto",
          maxWidthClass
        )}
      >
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h2
              id="modal-title"
              className="font-display text-2xl font-semibold text-[#383030]"
            >
              {title}
            </h2>
            {subtitle && (
              <p className="text-[15px] text-[#707070] mt-1">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-10 h-10 rounded-full bg-[#F6F0E5] hover:bg-[#EAE1D2] flex items-center justify-center text-[#383030] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export function Drawer({
  open,
  onClose,
  title,
  subtitle,
  children,
}: DrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
    >
      <div
        className="fixed inset-0 bg-[#383030]/50"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-md h-full bg-white rounded-l-[32px] p-6 sm:p-8 overflow-y-auto flex flex-col">
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#E5DFD5]">
          <div>
            <h2
              id="drawer-title"
              className="font-display text-2xl font-semibold text-[#383030]"
            >
              {title}
            </h2>
            {subtitle && (
              <p className="text-sm text-[#707070] mt-1">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="w-10 h-10 rounded-full bg-[#F6F0E5] hover:bg-[#EAE1D2] flex items-center justify-center text-[#383030] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="mt-6 flex-1">{children}</div>
      </div>
    </div>
  );
}
