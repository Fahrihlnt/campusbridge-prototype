import gsap from "gsap";
import type { TimelineHandle } from "./heroLetters";

export const HERO_TILEGRID_CONFIG = {
  tileDuration: 0.52,
  tileStagger: 0.035,
  tileEase: "back.out(1.4)",
  lineDuration: 0.46,
  nodeDuration: 0.28,
  textDuration: 0.48,
};

export function createHeroTileGridTimeline(
  root: HTMLElement,
  reducedMotion: boolean
): TimelineHandle {
  const ctx = gsap.context(() => {
    const tiles = gsap.utils.toArray<SVGGElement>(".cb-grid-tile");
    const lines = gsap.utils.toArray<SVGPathElement>(".cb-grid-line");
    const nodes = gsap.utils.toArray<SVGCircleElement>(".cb-grid-node");
    const bandLines = gsap.utils.toArray<HTMLElement>(".cb-band-reveal");

    if (reducedMotion) {
      gsap.set([tiles, nodes, bandLines], {
        opacity: 1,
        scale: 1,
        y: 0,
        yPercent: 0,
      });
      lines.forEach((l) => gsap.set(l, { strokeDashoffset: 0, opacity: 1 }));
      return;
    }

    lines.forEach((line) => {
      const len = line.getTotalLength();
      gsap.set(line, { strokeDasharray: len, strokeDashoffset: len });
    });

    gsap.set(tiles, {
      scale: 0.42,
      y: 16,
      opacity: 0,
      transformOrigin: "50% 50%",
    });
    gsap.set(nodes, { scale: 0, opacity: 0, transformOrigin: "50% 50%" });
    gsap.set(bandLines, { yPercent: 105, opacity: 0 });

    const tl = gsap.timeline();

    tl.to(tiles, {
      scale: 1,
      y: 0,
      opacity: 1,
      duration: HERO_TILEGRID_CONFIG.tileDuration,
      stagger: { amount: 0.36, from: "center" },
      ease: HERO_TILEGRID_CONFIG.tileEase,
    })
      .to(
        lines,
        {
          strokeDashoffset: 0,
          duration: HERO_TILEGRID_CONFIG.lineDuration,
          stagger: 0.06,
          ease: "power2.out",
        },
        0.26
      )
      .to(
        nodes,
        {
          scale: 1,
          opacity: 1,
          duration: HERO_TILEGRID_CONFIG.nodeDuration,
          stagger: 0.05,
          ease: "back.out(2.1)",
        },
        0.44
      )
      .to(
        bandLines,
        {
          yPercent: 0,
          opacity: 1,
          duration: HERO_TILEGRID_CONFIG.textDuration,
          stagger: 0.08,
          ease: "power3.out",
        },
        0.22
      );

    (root as HTMLElement & { __cbTl?: gsap.core.Timeline }).__cbTl = tl;
  }, root);

  const getTl = () =>
    (root as HTMLElement & { __cbTl?: gsap.core.Timeline }).__cbTl;

  return {
    play: () => getTl()?.play(),
    reverse: () => getTl()?.reverse(),
    kill: () => ctx.revert(),
  };
}
