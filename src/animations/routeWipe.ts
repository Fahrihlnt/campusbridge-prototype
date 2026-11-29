import gsap from "gsap";

export const ROUTE_WIPE_CONFIG = {
  enterDuration: 0.16,
  exitDuration: 0.24,
};

/**
 * Short flat pastel color-block wipe for ordinary in-app section changes.
 */
export function playRouteColorWipe(
  curtain: HTMLDivElement | null,
  color: string,
  reducedMotion: boolean
): gsap.core.Timeline | null {
  if (!curtain || reducedMotion) return null;

  gsap.killTweensOf(curtain);
  curtain.style.backgroundColor = color;

  const tl = gsap.timeline();
  tl.set(curtain, {
    opacity: 1,
    scaleY: 0,
    transformOrigin: "50% 100%",
    pointerEvents: "none",
  })
    .to(curtain, {
      scaleY: 1,
      duration: ROUTE_WIPE_CONFIG.enterDuration,
      ease: "power2.in",
    })
    .set(curtain, { transformOrigin: "50% 0%" })
    .to(curtain, {
      scaleY: 0,
      duration: ROUTE_WIPE_CONFIG.exitDuration,
      ease: "power3.out",
    })
    .set(curtain, { opacity: 0 });

  return tl;
}
