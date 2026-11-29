"use client";

import React, { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { TourEngine } from "@/components/tutorial/TourEngine";
import { HowItWorksDrawer } from "@/components/tutorial/HowItWorksDrawer";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { getSectionTheme } from "@/lib/sectionTheme";
import { playRouteColorWipe } from "@/animations/routeWipe";

export default function AppRoutesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const reducedMotion = useReducedMotion();
  const curtainRef = useRef<HTMLDivElement | null>(null);
  const prevPathRef = useRef<string | null>(null);

  useEffect(() => {
    if (prevPathRef.current === null) {
      prevPathRef.current = pathname;
      return;
    }
    if (prevPathRef.current === pathname) return;
    prevPathRef.current = pathname;

    const theme = getSectionTheme(pathname);
    const tl = playRouteColorWipe(
      curtainRef.current,
      theme.frameColor,
      reducedMotion
    );
    return () => {
      tl?.kill();
    };
  }, [pathname, reducedMotion]);

  return (
    <>
      <AppShell>{children}</AppShell>
      <TourEngine />
      <HowItWorksDrawer />
      {/* Flat destination-section color-block route wipe */}
      <div
        ref={curtainRef}
        className="fixed inset-0 z-[70] pointer-events-none opacity-0"
        aria-hidden="true"
      />
    </>
  );
}
