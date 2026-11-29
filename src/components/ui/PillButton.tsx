"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface PillButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "dark" | "secondary" | "ghost" | "danger" | "planned";
  size?: "sm" | "md" | "lg";
}

/**
 * Flat Nod-style full-pill button. Zero glow, zero shadow, quick solid fill transition.
 */
export function PillButton({
  children,
  className,
  variant = "primary",
  size = "md",
  ...props
}: PillButtonProps) {
  const variants = {
    primary: "bg-[#70A2E1] text-white hover:bg-[#3658D3] font-medium",
    dark: "bg-[#383030] text-white hover:bg-[#231D1D] font-medium",
    secondary: "bg-[#F6F0E5] text-[#383030] hover:bg-[#EAE1D2] font-medium",
    ghost: "bg-transparent text-[#383030] hover:bg-[#F6F0E5] font-medium",
    danger: "bg-[#FCE5DC] text-[#EC5212] hover:bg-[#F9D2C4] font-medium",
    planned:
      "bg-[#FDFAF5] text-[#383030] border-[1.75px] border-dashed border-[#383030] hover:bg-[#F6F0E5] font-medium",
  };

  const sizes = {
    sm: "px-4 py-2 text-[13px] gap-1.5",
    md: "px-5 py-2.5 text-[15px] gap-2",
    lg: "px-7 py-3.5 text-[16px] gap-2.5",
  };

  return (
    <button
      type={props.type ?? "button"}
      className={cn(
        "cb-pill-btn inline-flex items-center justify-center cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed select-none whitespace-nowrap",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
