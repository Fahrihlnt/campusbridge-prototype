import gsap from "gsap";
import type { TimelineHandle } from "./heroLetters";

export const HERO_HILLS_CONFIG = {
  hillDuration: 0.56,
  hillStagger: 0.07,
  stemDuration: 0.36,
  bodyDuration: 0.48,
  figureDuration: 0.58,
  floaterDuration: 0.42,
};

export function createHeroHillsTimeline(
  root: HTMLElement,
  reducedMotion: boolean
): TimelineHandle {
  const ctx = gsap.context(() => {
    const hills = gsap.utils.toArray<SVGElement>(".cb-hill-arc");
    const stem = root.querySelector<SVGPathElement>(".cb-hills-stem");
    const body = root.querySelector<SVGGElement>(".cb-figure-body");
    const parts = gsap.utils.toArray<SVGElement>(".cb-figure-part");
    const floaters = gsap.utils.toArray<SVGElement>(".cb-hill-floater");
    const bandLines = gsap.utils.toArray<HTMLElement>(".cb-band-reveal");

    if (reducedMotion) {
      gsap.set([hills, body, parts, floaters, bandLines], {
        opacity: 1,
        scale: 1,
        scaleY: 1,
        y: 0,
        yPercent: 0,
        rotation: 0,
      });
      if (stem) gsap.set(stem, { strokeDashoffset: 0, opacity: 1 });
      return;
    }

    if (stem) {
      const len = stem.getTotalLength();
      gsap.set(stem, { strokeDasharray: len, strokeDashoffset: len });
    }

    gsap.set(hills, {
      y: 110,
      scaleY: 0.55,
      opacity: 0,
      transformOrigin: "50% 100%",
    });
    if (body) {
      gsap.set(body, {
        scale: 0,
        rotation: -18,
        opacity: 0,
        transformOrigin: "50% 100%",
      });
    }
    gsap.set(parts, {
      scale: 0,
      y: -18,
      rotation: 16,
      opacity: 0,
      transformOrigin: "50% 50%",
    });
    gsap.set(floaters, { scale: 0, opacity: 0, transformOrigin: "50% 50%" });
    gsap.set(bandLines, { yPercent: 105, opacity: 0 });

    const tl = gsap.timeline();

    tl.to(hills, {
      y: 0,
      scaleY: 1,
      opacity: 1,
      duration: HERO_HILLS_CONFIG.hillDuration,
      stagger: HERO_HILLS_CONFIG.hillStagger,
      ease: "back.out(1.25)",
    });

    if (stem) {
      tl.to(
        stem,
        {
          strokeDashoffset: 0,
          duration: HERO_HILLS_CONFIG.stemDuration,
          ease: "power2.out",
        },
        0.24
      );
    }

    if (body) {
      tl.to(
        body,
        {
          scale: 1,
          rotation: 0,
          opacity: 1,
          duration: HERO_HILLS_CONFIG.bodyDuration,
          ease: "back.out(1.7)",
        },
        0.38
      );
    }

    tl.to(
      parts,
      {
        scale: 1,
        y: 0,
        rotation: 0,
        opacity: 1,
        duration: HERO_HILLS_CONFIG.figureDuration,
        stagger: 0.06,
        ease: "elastic.out(1, 0.55)",
      },
      0.5
    )
      .to(
        floaters,
        {
          scale: 1,
          opacity: 1,
          duration: HERO_HILLS_CONFIG.floaterDuration,
          stagger: 0.05,
          ease: "back.out(1.6)",
        },
        0.6
      )
      .to(
        bandLines,
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.5,
          stagger: 0.08,
          ease: "power3.out",
        },
        0.35
      )
      .add(() => {
        // Slow organic drift for floating geometric pieces
        floaters.forEach((el, idx) => {
          gsap.to(el, {
            y: idx % 2 === 0 ? -9 : 9,
            x: idx % 3 === 0 ? 6 : -6,
            rotation: idx % 2 === 0 ? 10 : -10,
            duration: 3.1 + idx * 0.4,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          });
        });
      }, 1.05);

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
