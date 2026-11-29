import gsap from "gsap";
import { PALETTE } from "@/components/ui/Shapes";
import { getSectionTheme } from "@/lib/sectionTheme";

export const PAGE_TRANSITION_CONFIG = {
  exitDuration: 0.19,
  exitOffsetY: -16,
  frameDuration: 0.44,
  enterDuration: 0.34,
  enterOffsetY: 16,
  enterStagger: 0.04,
  maxStaggerBlocks: 6,
  reducedFadeDuration: 0.12,
  safetyResetMs: 750,
};

export interface TransitionDestinationStyle {
  frameColor: string;
  accentColor: string;
}

export function getDestinationTransitionStyle(
  pathname: string
): TransitionDestinationStyle {
  if (pathname === "/" || pathname === "") {
    return {
      frameColor: PALETTE.framePink,
      accentColor: PALETTE.cobalt,
    };
  }
  if (pathname.startsWith("/onboarding")) {
    return {
      frameColor: PALETTE.framePink,
      accentColor: PALETTE.sky,
    };
  }
  const theme = getSectionTheme(pathname);
  return {
    frameColor: theme.frameColor,
    accentColor: theme.accentColor,
  };
}

let activeExitTl: gsap.core.Timeline | null = null;
let activeEnterTl: gsap.core.Timeline | null = null;
let activeFrameTween: gsap.core.Tween | null = null;
let activeFrameTargetColor: string | null = null;
let activeAccentTl: gsap.core.Timeline | null = null;
let safetyTimer: ReturnType<typeof setTimeout> | null = null;

function clearSafetyTimer() {
  if (safetyTimer !== null) {
    clearTimeout(safetyTimer);
    safetyTimer = null;
  }
}

function getPageContentEl(): HTMLElement | null {
  if (typeof document === "undefined") return null;
  return document.querySelector<HTMLElement>("[data-transition-content]");
}

function getFrameEl(): HTMLElement | null {
  if (typeof document === "undefined") return null;
  return document.querySelector<HTMLElement>("[data-transition-frame]");
}

/**
 * Kills any running exit/enter/accent timelines so fast repeated clicks
 * never stack, flicker, or leave content hidden or shapes stuck.
 */
export function killActivePageTransitions(resetVisuals = false) {
  clearSafetyTimer();

  if (activeExitTl) {
    activeExitTl.kill();
    activeExitTl = null;
  }
  if (activeEnterTl) {
    activeEnterTl.kill();
    activeEnterTl = null;
  }
  if (activeFrameTween) {
    activeFrameTween.kill();
    activeFrameTween = null;
    activeFrameTargetColor = null;
  }
  if (activeAccentTl) {
    activeAccentTl.kill();
    activeAccentTl = null;
  }

  if (resetVisuals) {
    const content = getPageContentEl();
    if (content) {
      gsap.set(content, { clearProps: "opacity,transform" });
      const blocks = collectEnterBlocks(content);
      if (blocks.length > 0) {
        gsap.set(blocks, { clearProps: "opacity,transform" });
      }
    }
  }
}

/**
 * Finds the top-level main blocks (headline, panel, cards) inside the current
 * page content container for a short, crisp staggered enter.
 */
function collectEnterBlocks(content: HTMLElement): HTMLElement[] {
  const firstChild = content.firstElementChild as HTMLElement | null;
  const candidateParent =
    firstChild && firstChild.children.length >= 2 ? firstChild : content;

  const blocks = Array.from(candidateParent.children).filter(
    (node): node is HTMLElement =>
      node instanceof HTMLElement &&
      node.offsetParent !== null &&
      node.tagName !== "SCRIPT" &&
      node.tagName !== "STYLE"
  );

  if (blocks.length === 0) return [content];
  return blocks.slice(0, PAGE_TRANSITION_CONFIG.maxStaggerBlocks);
}

/**
 * Smoothly tweens the surrounding pastel frame to the destination section color.
 */
export function tweenFrameColor(
  targetPath: string,
  reducedMotion: boolean
) {
  const frame = getFrameEl();
  if (!frame) return;

  const { frameColor } = getDestinationTransitionStyle(targetPath);

  if (
    activeFrameTween &&
    activeFrameTargetColor === frameColor &&
    !reducedMotion
  ) {
    return;
  }

  if (activeFrameTween) {
    activeFrameTween.kill();
    activeFrameTween = null;
    activeFrameTargetColor = null;
  }

  if (reducedMotion) {
    gsap.set(frame, { backgroundColor: frameColor });
    return;
  }

  activeFrameTargetColor = frameColor;
  activeFrameTween = gsap.to(frame, {
    backgroundColor: frameColor,
    duration: PAGE_TRANSITION_CONFIG.frameDuration,
    ease: "power2.inOut",
    onComplete: () => {
      activeFrameTween = null;
      activeFrameTargetColor = null;
    },
  });
}

/**
 * Plays the subtle Nod geometric accent shape: a single flat half-circle crest
 * in the destination section's accent color that emerges near the clicked nav
 * item along the top edge, glides smoothly across, and tucks away cleanly.
 * Never covers the viewport or blocks content.
 */
function playAccentShapeExitSweep(
  accentEl: HTMLDivElement | null,
  accentColor: string,
  originX: number | undefined,
  reducedMotion: boolean
) {
  if (!accentEl || reducedMotion || typeof window === "undefined") return;

  if (activeAccentTl) {
    activeAccentTl.kill();
    activeAccentTl = null;
  }

  const vw = window.innerWidth;
  const shapeW = 112;
  const startX =
    typeof originX === "number"
      ? Math.max(24, Math.min(vw - shapeW - 24, originX - shapeW / 2))
      : Math.max(24, vw * 0.35 - shapeW / 2);
  const direction = startX > vw * 0.52 ? -1 : 1;
  const midX = Math.max(
    24,
    Math.min(vw - shapeW - 24, startX + direction * 92)
  );

  accentEl.style.backgroundColor = accentColor;

  activeAccentTl = gsap.timeline();
  activeAccentTl
    .set(accentEl, {
      opacity: 1,
      x: startX,
      y: -30,
      scaleX: 0.65,
      scaleY: 0.45,
      transformOrigin: "50% 0%",
    })
    .to(accentEl, {
      y: 0,
      scaleX: 1.08,
      scaleY: 1,
      x: midX,
      duration: PAGE_TRANSITION_CONFIG.exitDuration + 0.05,
      ease: "power2.out",
    });
}

function finishAccentShapeSweep(
  accentEl: HTMLDivElement | null,
  reducedMotion: boolean
) {
  if (!accentEl) return;

  if (activeAccentTl) {
    activeAccentTl.kill();
    activeAccentTl = null;
  }

  if (reducedMotion) {
    gsap.set(accentEl, { opacity: 0, y: -36 });
    return;
  }

  const currentX = Number(gsap.getProperty(accentEl, "x")) || 0;
  const vw = typeof window !== "undefined" ? window.innerWidth : 1280;
  const direction = currentX > vw * 0.5 ? -1 : 1;

  activeAccentTl = gsap.timeline({
    onComplete: () => {
      activeAccentTl = null;
    },
  });

  activeAccentTl.to(accentEl, {
    x: currentX + direction * 64,
    y: -34,
    scaleX: 0.55,
    scaleY: 0.35,
    opacity: 0,
    duration: 0.22,
    ease: "power2.in",
  });
}

export interface PageExitParams {
  targetPath: string;
  accentEl: HTMLDivElement | null;
  originX?: number;
  reducedMotion: boolean;
  onExitComplete: () => void;
}

/**
 * Plays the fast, snappy exit before Next.js route navigation:
 * - Current content fades & lifts slightly (-16px) in 190ms (power2.in)
 * - Outer pastel frame begins smooth color tween toward destination section
 * - Single Nod flat half-circle accent pops along top edge in destination color
 */
export function playPageExit({
  targetPath,
  accentEl,
  originX,
  reducedMotion,
  onExitComplete,
}: PageExitParams) {
  killActivePageTransitions(false);

  const { accentColor } = getDestinationTransitionStyle(targetPath);
  tweenFrameColor(targetPath, reducedMotion);

  if (reducedMotion) {
    finishAccentShapeSweep(accentEl, true);
    onExitComplete();
    return;
  }

  playAccentShapeExitSweep(accentEl, accentColor, originX, false);

  const content = getPageContentEl();
  if (!content) {
    onExitComplete();
    return;
  }

  activeExitTl = gsap.timeline({
    onComplete: () => {
      activeExitTl = null;
      onExitComplete();
    },
  });

  activeExitTl.to(content, {
    opacity: 0,
    y: PAGE_TRANSITION_CONFIG.exitOffsetY,
    duration: PAGE_TRANSITION_CONFIG.exitDuration,
    ease: "power2.in",
  });

  // Safety recovery so content can never stay invisible if a route swap aborts
  clearSafetyTimer();
  safetyTimer = setTimeout(() => {
    const el = getPageContentEl();
    if (el) {
      gsap.set(el, { clearProps: "opacity,transform" });
    }
    finishAccentShapeSweep(accentEl, true);
  }, PAGE_TRANSITION_CONFIG.safetyResetMs);
}

export interface PageEnterParams {
  pathname: string;
  accentEl: HTMLDivElement | null;
  reducedMotion: boolean;
  onComplete?: () => void;
}

/**
 * Plays the crisp enter once the new route renders:
 * - Ensures frame matches destination color
 * - Tucks away the top accent half-circle cleanly
 * - Staggers main page blocks up from +16px (power3.out, ~380-430ms total)
 */
export function playPageEnter({
  pathname,
  accentEl,
  reducedMotion,
  onComplete,
}: PageEnterParams) {
  clearSafetyTimer();
  if (activeExitTl) {
    activeExitTl.kill();
    activeExitTl = null;
  }
  if (activeEnterTl) {
    activeEnterTl.kill();
    activeEnterTl = null;
  }

  tweenFrameColor(pathname, reducedMotion);
  finishAccentShapeSweep(accentEl, reducedMotion);

  const content = getPageContentEl();
  if (!content) {
    onComplete?.();
    return;
  }

  gsap.set(content, { opacity: 1, y: 0 });

  if (reducedMotion) {
    activeEnterTl = gsap.timeline({
      onComplete: () => {
        gsap.set(content, { clearProps: "opacity,transform" });
        activeEnterTl = null;
        onComplete?.();
      },
    });
    activeEnterTl.fromTo(
      content,
      { opacity: 0 },
      {
        opacity: 1,
        duration: PAGE_TRANSITION_CONFIG.reducedFadeDuration,
        ease: "power1.out",
      }
    );
    return;
  }

  const blocks = collectEnterBlocks(content);
  const staggerAmount =
    blocks.length > 1
      ? Math.min(0.11, (blocks.length - 1) * PAGE_TRANSITION_CONFIG.enterStagger)
      : 0;

  activeEnterTl = gsap.timeline({
    onComplete: () => {
      gsap.set(content, { clearProps: "opacity,transform" });
      gsap.set(blocks, { clearProps: "opacity,transform" });
      activeEnterTl = null;
      onComplete?.();
    },
  });

  activeEnterTl.fromTo(
    blocks,
    { opacity: 0, y: PAGE_TRANSITION_CONFIG.enterOffsetY },
    {
      opacity: 1,
      y: 0,
      duration: PAGE_TRANSITION_CONFIG.enterDuration,
      stagger:
        blocks.length > 1
          ? staggerAmount / (blocks.length - 1)
          : 0,
      ease: "power3.out",
      clearProps: "transform",
    }
  );
}

/**
 * Moves keyboard/screen-reader focus to the primary heading of the newly
 * rendered route without causing a scroll jump.
 */
export function focusMainHeading() {
  if (typeof document === "undefined") return;
  const content = getPageContentEl();
  const heading =
    content?.querySelector<HTMLElement>("h1") ??
    document.querySelector<HTMLElement>("main h1") ??
    document.querySelector<HTMLElement>("h1");

  if (!heading) return;
  if (!heading.hasAttribute("tabindex")) {
    heading.setAttribute("tabindex", "-1");
  }
  heading.style.outline = "none";
  heading.focus({ preventScroll: true });
}
