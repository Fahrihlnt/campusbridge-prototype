"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { TourEngine } from "@/components/tutorial/TourEngine";
import { HowItWorksDrawer } from "@/components/tutorial/HowItWorksDrawer";
import { BridgeAiDrawer } from "@/components/ai/BridgeAiDrawer";
import { useCampusBridgeStore } from "@/store/useCampusBridgeStore";
import { getSectionTheme } from "@/lib/sectionTheme";

export default function AppRoutesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const hasHydrated = useCampusBridgeStore((s) => s._hasHydrated);
  const hasProfile = useCampusBridgeStore((s) => s.hasProfile);
  const theme = getSectionTheme(pathname);

  useEffect(() => {
    if (!hasHydrated) return;
    if (!hasProfile) {
      router.replace("/");
    }
  }, [hasHydrated, hasProfile, router]);

  // Neutral pastel shell while hydrating or redirecting — never flashes app navbar/content
  if (!hasHydrated || !hasProfile) {
    return (
      <div
        className="min-h-screen w-full p-2.5 sm:p-4 lg:px-7 lg:py-5"
        style={{ backgroundColor: theme.frameColor }}
        aria-busy="true"
      >
        <div className="w-full max-w-[1380px] mx-auto min-h-[calc(100svh-1.25rem)] sm:min-h-[calc(100svh-2rem)] lg:min-h-[calc(100svh-2.5rem)] rounded-[28px] sm:rounded-[36px] bg-white" />
      </div>
    );
  }

  return (
    <>
      <AppShell>{children}</AppShell>
      <BridgeAiDrawer />
      <TourEngine />
      <HowItWorksDrawer />
    </>
  );
}
