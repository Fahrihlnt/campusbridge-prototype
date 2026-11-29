"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { LandingSessionCta } from "@/components/landing/LandingSessionCta";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { scrollToAnchor, scrollToTopImmediate } from "@/lib/lenisController";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

export type LandingAnchorId =
  | "discover"
  | "how-it-works"
  | "evidence"
  | "progress";

export const LANDING_ANCHORS: { id: LandingAnchorId; label: string }[] = [
  { id: "discover", label: "Discover" },
  { id: "how-it-works", label: "How it works" },
  { id: "evidence", label: "Evidence" },
  { id: "progress", label: "Progress" },
];

const NAVBAR_SCROLL_OFFSET = -86;

interface LandingNavContextValue {
  activeSection: LandingAnchorId | null;
  scrollToSection: (id: LandingAnchorId) => void;
  scrollToTop: () => void;
}

const LandingNavContext = createContext<LandingNavContextValue>({
  activeSection: null,
  scrollToSection: () => {},
  scrollToTop: () => {},
});

export function useLandingNav() {
  return useContext(LandingNavContext);
}

/**
 * Coordinates ScrollTrigger section spying, silent URL hash updates,
 * Lenis anchor scrolling with navbar offset, and the flat sticky landing bar
 * that reveals cleanly once the user scrolls past the hero header.
 */
export function LandingNavProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const reducedMotion = useReducedMotion();
  const [activeSection, setActiveSection] = useState<LandingAnchorId | null>(
    null
  );
  const [stickyVisible, setStickyVisible] = useState(false);

  const stickyBarRef = useRef<HTMLElement | null>(null);
  const stickyInitializedRef = useRef(false);
  const programmaticUntilRef = useRef<number>(0);

  const scrollToSection = useCallback(
    (id: LandingAnchorId) => {
      programmaticUntilRef.current = Date.now() + 950;
      setActiveSection(id);
      scrollToAnchor(id, NAVBAR_SCROLL_OFFSET, reducedMotion);
    },
    [reducedMotion]
  );

  const scrollToTop = useCallback(() => {
    programmaticUntilRef.current = Date.now() + 700;
    setActiveSection(null);
    if (typeof window !== "undefined") {
      window.history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search
      );
      if (reducedMotion) {
        scrollToTopImmediate();
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
  }, [reducedMotion]);

  // Register GSAP ScrollTrigger listeners for all 4 landing sections + sticky bar reveal
  useEffect(() => {
    if (typeof window === "undefined") return;

    const ctx = gsap.context(() => {
      // Sticky bar appears cleanly once scrolled past hero header
      ScrollTrigger.create({
        start: 160,
        end: "max",
        onEnter: () => setStickyVisible(true),
        onLeaveBack: () => {
          setStickyVisible(false);
          if (Date.now() > programmaticUntilRef.current) {
            setActiveSection(null);
            if (window.location.hash) {
              window.history.replaceState(
                null,
                "",
                window.location.pathname + window.location.search
              );
            }
          }
        },
      });

      LANDING_ANCHORS.forEach(({ id }) => {
        const el = document.getElementById(id);
        if (!el) return;

        ScrollTrigger.create({
          trigger: el,
          start: "top 38%",
          end: "bottom 38%",
          onEnter: () => {
            if (Date.now() < programmaticUntilRef.current) return;
            setActiveSection(id);
            window.history.replaceState(null, "", `#${id}`);
          },
          onEnterBack: () => {
            if (Date.now() < programmaticUntilRef.current) return;
            setActiveSection(id);
            window.history.replaceState(null, "", `#${id}`);
          },
        });
      });
    });

    // Respect direct URL hash loads like /#progress with proper navbar offset
    const initialHash = window.location.hash.replace(/^#/, "") as LandingAnchorId;
    if (LANDING_ANCHORS.some((a) => a.id === initialHash)) {
      const timer = setTimeout(() => {
        scrollToSection(initialHash);
      }, 120);
      return () => {
        clearTimeout(timer);
        ctx.revert();
      };
    }

    return () => {
      ctx.revert();
    };
  }, [scrollToSection]);

  // Animate sticky bar slide-in/out with GSAP (flat cream bar, zero blur/shadow)
  useEffect(() => {
    const bar = stickyBarRef.current;
    if (!bar) return;

    if (!stickyInitializedRef.current) {
      stickyInitializedRef.current = true;
      gsap.set(bar, {
        yPercent: stickyVisible ? 0 : -110,
        opacity: stickyVisible ? 1 : 0,
        pointerEvents: stickyVisible ? "auto" : "none",
      });
      return;
    }

    if (reducedMotion) {
      gsap.set(bar, {
        yPercent: stickyVisible ? 0 : -110,
        opacity: stickyVisible ? 1 : 0,
        pointerEvents: stickyVisible ? "auto" : "none",
      });
      return;
    }

    gsap.killTweensOf(bar);
    gsap.to(bar, {
      yPercent: stickyVisible ? 0 : -110,
      opacity: stickyVisible ? 1 : 0,
      duration: stickyVisible ? 0.28 : 0.2,
      ease: stickyVisible ? "power3.out" : "power2.in",
      onStart: () => {
        if (stickyVisible) bar.style.pointerEvents = "auto";
      },
      onComplete: () => {
        if (!stickyVisible) bar.style.pointerEvents = "none";
      },
    });
  }, [stickyVisible, reducedMotion]);

  return (
    <LandingNavContext.Provider
      value={{ activeSection, scrollToSection, scrollToTop }}
    >
      {/* Flat Sticky Landing Bar (visible once scrolled past hero top bar) */}
      <header
        ref={stickyBarRef}
        aria-label="Sticky landing navigation"
        aria-hidden={!stickyVisible}
        className="fixed top-0 left-0 right-0 z-30 bg-[#FDFAF5] border-b border-[#E5DFD5] opacity-0 pointer-events-none"
      >
        <div className="max-w-[1340px] mx-auto px-5 sm:px-8 lg:px-14 h-[68px] flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="campusbridge scroll to top"
            className="cursor-pointer shrink-0"
          >
            <BrandLogo size={26} wordmarkClassName="text-[19px]" />
          </button>

          <nav
            className="flex items-center gap-4 sm:gap-7 text-[14px] sm:text-[15px] font-medium text-[#383030]"
            aria-label="Landing section anchors"
          >
            {LANDING_ANCHORS.map((item) => {
              const active = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(item.id);
                  }}
                  aria-current={active ? "location" : undefined}
                  className={cn(
                    "hidden md:inline-flex relative py-1 transition-colors",
                    active
                      ? "text-[#383030] font-semibold"
                      : "text-[#707070] hover:text-[#383030]"
                  )}
                >
                  <span>{item.label}</span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full bg-[#383030] transition-transform duration-250 origin-left",
                      active ? "scale-x-100" : "scale-x-0"
                    )}
                  />
                </a>
              );
            })}
            <LandingSessionCta variant="nav" />
          </nav>
        </div>

        {/* Mobile Anchor Row */}
        <div className="md:hidden border-t border-[#F2ECE2] px-4 py-2 flex items-center justify-between gap-2 overflow-x-auto text-xs font-medium">
          {LANDING_ANCHORS.map((item) => {
            const active = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(item.id);
                }}
                className={cn(
                  "shrink-0 rounded-full px-3 py-1 transition-colors",
                  active
                    ? "bg-[#383030] text-white"
                    : "text-[#707070] hover:text-[#383030]"
                )}
              >
                {item.label}
              </a>
            );
          })}
        </div>
      </header>

      {children}
    </LandingNavContext.Provider>
  );
}
