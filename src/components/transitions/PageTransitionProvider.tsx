"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useCampusBridgeStore } from "@/store/useCampusBridgeStore";
import { scrollToTopImmediate } from "@/lib/lenisController";
import {
  focusMainHeading,
  killActivePageTransitions,
  playPageEnter,
  playPageExit,
  tweenFrameColor,
} from "@/animations/pageTransition";

export interface NavigateOptions {
  replace?: boolean;
  originX?: number;
  beforeNavigate?: () => void;
}

interface PageTransitionContextValue {
  navigate: (href: string, options?: NavigateOptions) => void;
}

const PageTransitionContext = createContext<PageTransitionContextValue>({
  navigate: () => {},
});

function normalizePath(url: string): string {
  const withoutHash = url.split("#")[0] ?? "";
  const withoutQuery = withoutHash.split("?")[0] ?? "";
  if (withoutQuery.length > 1 && withoutQuery.endsWith("/")) {
    return withoutQuery.slice(0, -1);
  }
  return withoutQuery || "/";
}

export function PageTransitionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const reducedMotion = useReducedMotion();

  const accentRef = useRef<HTMLDivElement | null>(null);
  const prevPathRef = useRef<string>(pathname);
  const navTokenRef = useRef<number>(0);

  const navigate = useCallback(
    (href: string, options?: NavigateOptions) => {
      const targetPath = normalizePath(href);
      const currentPath = normalizePath(pathname);

      // Ignore clicks to the current route
      if (targetPath === currentPath) {
        return;
      }

      const token = ++navTokenRef.current;

      playPageExit({
        targetPath,
        accentEl: accentRef.current,
        originX: options?.originX,
        reducedMotion,
        onExitComplete: () => {
          // Ignore stale exit completion if superseded by a newer click
          if (navTokenRef.current !== token) return;
          options?.beforeNavigate?.();
          if (options?.replace) {
            router.replace(href, { scroll: false });
          } else {
            router.push(href, { scroll: false });
          }
        },
      });
    },
    [pathname, reducedMotion, router]
  );

  // Sync frame color on initial mount & play enter choreography synchronously before paint
  useLayoutEffect(() => {
    if (prevPathRef.current === pathname) {
      tweenFrameColor(pathname, true);
      return;
    }

    prevPathRef.current = pathname;
    scrollToTopImmediate();

    // If the longer signature 3x4 tile grid entry transition is running, let it own the screen
    if (useCampusBridgeStore.getState().nodeTransition.active) {
      tweenFrameColor(pathname, true);
      return;
    }

    playPageEnter({
      pathname,
      accentEl: accentRef.current,
      reducedMotion,
      onComplete: () => {
        focusMainHeading();
      },
    });
  }, [pathname, reducedMotion]);

  // Initialize accent shape hidden off-top once & clean up on unmount
  useEffect(() => {
    if (accentRef.current) {
      accentRef.current.style.opacity = "0";
      accentRef.current.style.transform = "translate3d(0, -36px, 0)";
    }
    return () => {
      killActivePageTransitions(true);
    };
  }, []);

  return (
    <PageTransitionContext.Provider value={{ navigate }}>
      {children}
      {/* Single flat Nod half-circle geometric accent sweeping along the top edge */}
      <div
        ref={accentRef}
        data-transition-accent="true"
        aria-hidden="true"
        className="fixed top-0 left-0 z-[65] pointer-events-none opacity-0"
        style={{
          width: "112px",
          height: "30px",
          borderRadius: "0 0 9999px 9999px",
        }}
      />
    </PageTransitionContext.Provider>
  );
}

export function usePageTransition() {
  return useContext(PageTransitionContext);
}
