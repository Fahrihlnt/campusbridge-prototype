"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { Maximize2, X } from "lucide-react";
import { useCampusBridgeStore } from "@/store/useCampusBridgeStore";
import { usePageTransition } from "@/components/transitions/PageTransitionProvider";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { BridgeAiChat } from "@/components/ai/BridgeAiChat";
import { BridgeAiMark } from "@/components/ai/BridgeAiMark";
import { AssistantScreen } from "@/lib/ai/types";

function detectScreenFromPath(
  pathname: string,
  override: AssistantScreen | null
): { screen: AssistantScreen; routeListingId: string | null } {
  if (pathname.startsWith("/opportunities/")) {
    const id = pathname.replace("/opportunities/", "").split("/")[0] || null;
    return {
      screen: override === "readiness-analyzer" ? "readiness-analyzer" : "opportunity-detail",
      routeListingId: id,
    };
  }
  if (pathname.startsWith("/discover")) return { screen: "discover", routeListingId: null };
  if (pathname.startsWith("/documents")) return { screen: "documents", routeListingId: null };
  if (pathname.startsWith("/tracker")) return { screen: "tracker", routeListingId: null };
  if (pathname.startsWith("/roadmap")) return { screen: "roadmap", routeListingId: null };
  if (pathname.startsWith("/notifications")) return { screen: "notifications", routeListingId: null };
  if (pathname.startsWith("/profile")) return { screen: "profile", routeListingId: null };
  if (pathname.startsWith("/progress")) return { screen: "progress", routeListingId: null };
  if (pathname.startsWith("/admin")) return { screen: "admin", routeListingId: null };
  if (pathname.startsWith("/ai-assistant")) return { screen: "ai-assistant", routeListingId: null };
  return { screen: "dashboard", routeListingId: null };
}

/**
 * Persistent BridgeAI launcher shape + GSAP-animated right-side drawer
 * (bottom sheet on mobile) available on every authenticated app screen.
 */
export function BridgeAiDrawer() {
  const pathname = usePathname();
  const { navigate } = usePageTransition();
  const reducedMotion = useReducedMotion();

  const open = useCampusBridgeStore((s) => s.bridgeAiDrawerOpen);
  const focusListingId = useCampusBridgeStore((s) => s.bridgeAiFocusListingId);
  const screenOverride = useCampusBridgeStore((s) => s.bridgeAiScreenOverride);
  const openBridgeAi = useCampusBridgeStore((s) => s.openBridgeAi);
  const closeBridgeAi = useCampusBridgeStore((s) => s.closeBridgeAi);
  const setBridgeAiFocusListing = useCampusBridgeStore(
    (s) => s.setBridgeAiFocusListing
  );
  const openHowItWorks = useCampusBridgeStore((s) => s.openHowItWorks);

  const panelRef = useRef<HTMLDivElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);

  const { screen, routeListingId } = useMemo(
    () => detectScreenFromPath(pathname, screenOverride),
    [pathname, screenOverride]
  );

  // Auto-attach current listing when navigating to an opportunity detail page
  useEffect(() => {
    if (routeListingId) {
      setBridgeAiFocusListing(routeListingId);
    }
  }, [routeListingId, setBridgeAiFocusListing]);

  // Close drawer if user navigates directly to the full /ai-assistant page
  useEffect(() => {
    if (pathname === "/ai-assistant" && open) {
      closeBridgeAi();
    }
  }, [pathname, open, closeBridgeAi]);

  // Escape key closes drawer
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeBridgeAi();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, closeBridgeAi]);

  // GSAP slide-in entrance (right drawer on desktop, bottom sheet on mobile)
  useEffect(() => {
    if (!open || !panelRef.current || !backdropRef.current) return;
    if (reducedMotion) return;

    const isMobile = window.innerWidth < 768;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        backdropRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.2, ease: "power2.out" }
      );
      gsap.fromTo(
        panelRef.current,
        isMobile ? { y: "100%" } : { x: "100%" },
        {
          x: 0,
          y: 0,
          duration: 0.34,
          ease: "power3.out",
          clearProps: "transform",
        }
      );
    });
    return () => ctx.revert();
  }, [open, reducedMotion]);

  const isFullPage = pathname === "/ai-assistant";
  const activeFocusId = focusListingId ?? routeListingId;

  return (
    <>
      {/* Persistent Floating Geometric Launcher Shape (hidden when already on /ai-assistant or drawer open) */}
      {!isFullPage && !open && (
        <button
          type="button"
          data-tour="bridgeai-launcher"
          onClick={() =>
            openBridgeAi({
              focusListingId: routeListingId ?? focusListingId,
            })
          }
          aria-label="Open BridgeAI assistant"
          className="fixed bottom-4 left-4 sm:left-6 z-40 inline-flex items-center gap-2.5 rounded-full bg-[#383030] hover:bg-[#3658D3] text-white pl-3 pr-4 py-2.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
        >
          <span className="w-7 h-7 rounded-full bg-[#FDFAF5] flex items-center justify-center shrink-0">
            <BridgeAiMark size={18} />
          </span>
          <span>Ask BridgeAI</span>
        </button>
      )}

      {/* Drawer Overlay */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-stretch justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="BridgeAI Application Assistant"
        >
          {/* Flat Charcoal Backdrop */}
          <div
            ref={backdropRef}
            onClick={closeBridgeAi}
            className="fixed inset-0 bg-[#383030]/40"
            aria-hidden="true"
          />

          {/* Right Drawer (desktop) / Bottom Sheet (mobile) */}
          <div
            ref={panelRef}
            className="relative z-10 w-full md:max-w-[490px] h-[86svh] md:h-full bg-white rounded-t-[28px] md:rounded-t-none md:rounded-l-[32px] border-t-2 md:border-t-0 md:border-l-2 border-[#E5DFD5] flex flex-col p-5 sm:p-6 overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 pb-4">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-full bg-[#DCE8FA] flex items-center justify-center shrink-0">
                  <BridgeAiMark size={20} />
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-xl font-semibold text-[#383030] leading-none">
                      BridgeAI
                    </h2>
                    <span className="rounded-full bg-[#D9F0EA] px-2 py-0.5 text-[10px] font-semibold text-[#383030]">
                      Prototype
                    </span>
                  </div>
                  <p className="text-xs text-[#707070] mt-1">
                    Explains rules &amp; guides prep — never decides eligibility
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    closeBridgeAi();
                    openHowItWorks("bridge-ai");
                  }}
                  title="How BridgeAI works"
                  aria-label="How BridgeAI works"
                  className="w-8 h-8 rounded-full bg-[#F6F0E5] hover:bg-[#FFD37D] text-[#383030] font-display font-semibold text-sm flex items-center justify-center cursor-pointer"
                >
                  ?
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = activeFocusId
                      ? `/ai-assistant?opp=${encodeURIComponent(activeFocusId)}`
                      : "/ai-assistant";
                    closeBridgeAi();
                    navigate(target);
                  }}
                  title="Open full BridgeAI page"
                  aria-label="Open full BridgeAI page"
                  className="w-8 h-8 rounded-full bg-[#F6F0E5] hover:bg-[#383030] hover:text-white text-[#383030] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={closeBridgeAi}
                  aria-label="Close BridgeAI"
                  className="w-8 h-8 rounded-full bg-[#F6F0E5] hover:bg-[#383030] hover:text-white text-[#383030] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Chat Body */}
            <div className="flex-1 min-h-0">
              <BridgeAiChat
                screen={screen}
                focusListingId={activeFocusId}
                onClearFocusListing={() => setBridgeAiFocusListing(null)}
                onNavigateClose={closeBridgeAi}
                autoBriefingOnMount={screen === "dashboard"}
                compact
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
