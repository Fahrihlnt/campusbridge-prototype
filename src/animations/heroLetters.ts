import gsap from "gsap";

export const HERO_LETTERS_CONFIG = {
  letterDuration: 0.68,
  letterStagger: 0.065,
  letterEase: "back.out(1.45)",
  stemDuration: 0.52,
  stemStagger: 0.055,
  nodeDuration: 0.32,
  smallWordDuration: 0.48,
  textDuration: 0.55,
  swayRangeDeg: 3.2,
  swayY: -5,
};

export interface TimelineHandle {
  play: () => void;
  reverse: () => void;
  kill: () => void;
}

export function createHeroLettersTimeline(
  root: HTMLElement,
  reducedMotion: boolean
): TimelineHandle {
  const ctx = gsap.context(() => {
    const letters = gsap.utils.toArray<SVGGElement>(".cb-hero-letter");
    const stems = gsap.utils.toArray<SVGPathElement>(".cb-hero-stem");
    const nodes = gsap.utils.toArray<SVGCircleElement>(".cb-hero-node");
    const smallChars = gsap.utils.toArray<SVGGElement>(".cb-small-word-char");
    const bandLines = gsap.utils.toArray<HTMLElement>(".cb-band-reveal");

    if (reducedMotion) {
      gsap.set([letters, nodes, smallChars, bandLines], {
        opacity: 1,
        x: 0,
        y: 0,
        yPercent: 0,
        scale: 1,
      });
      stems.forEach((s) => gsap.set(s, { strokeDashoffset: 0, opacity: 1 }));
      return;
    }

    stems.forEach((stem) => {
      const len = stem.getTotalLength();
      gsap.set(stem, { strokeDasharray: len, strokeDashoffset: len });
    });

    gsap.set(letters, {
      y: 44,
      scale: 0.74,
      opacity: 0,
      transformOrigin: "50% 92%",
    });
    gsap.set(nodes, { scale: 0, opacity: 0, transformOrigin: "50% 50%" });
    gsap.set(smallChars, { y: 20, opacity: 0 });
    gsap.set(bandLines, { yPercent: 105, opacity: 0 });

    const tl = gsap.timeline();

    tl.to(
      letters,
      {
        y: 0,
        scale: 1,
        opacity: 1,
        duration: HERO_LETTERS_CONFIG.letterDuration,
        stagger: HERO_LETTERS_CONFIG.letterStagger,
        ease: HERO_LETTERS_CONFIG.letterEase,
      },
      0.08
    )
      .to(
        stems,
        {
          strokeDashoffset: 0,
          duration: HERO_LETTERS_CONFIG.stemDuration,
          stagger: HERO_LETTERS_CONFIG.stemStagger,
          ease: "power2.out",
        },
        0.24
      )
      .to(
        nodes,
        {
          scale: 1,
          opacity: 1,
          duration: HERO_LETTERS_CONFIG.nodeDuration,
          stagger: 0.05,
          ease: "back.out(2.1)",
        },
        0.44
      )
      .to(
        smallChars,
        {
          y: 0,
          opacity: 1,
          duration: HERO_LETTERS_CONFIG.smallWordDuration,
          stagger: 0.035,
          ease: "power3.out",
        },
        0.58
      )
      .to(
        bandLines,
        {
          yPercent: 0,
          opacity: 1,
          duration: HERO_LETTERS_CONFIG.textDuration,
          stagger: 0.08,
          ease: "power3.out",
        },
        0.66
      )
      .add(() => {
        // Gentle Nod-style continuous stem sway
        letters.forEach((letter, idx) => {
          const dir = idx % 2 === 0 ? 1 : -1;
          gsap.to(letter, {
            rotation: dir * HERO_LETTERS_CONFIG.swayRangeDeg,
            y: HERO_LETTERS_CONFIG.swayY,
            duration: 2.8 + (idx % 3) * 0.45,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
            delay: idx * 0.24,
          });
        });
      }, 1.2);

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

export function triggerLetterHoverImpulse(
  el: SVGGElement | null,
  reducedMotion: boolean
) {
  if (!el || reducedMotion) return;
  gsap.fromTo(
    el,
    { scale: 1.07, rotation: 8 },
    {
      scale: 1,
      rotation: 0,
      duration: 0.65,
      ease: "elastic.out(1, 0.42)",
      overwrite: "auto",
    }
  );
}
