import gsap from "gsap";

export const ENTRY_TRANSITION_CONFIG = {
  fadeIn: 0.22,
  tilesAssemble: 0.5,
  captionIn: 0.28,
  hold: 0.42,
  shrinkTravel: 0.52,
  fadeOut: 0.22,
};

interface EntryTransitionParams {
  overlay: HTMLDivElement;
  gridWrap: HTMLDivElement;
  caption: HTMLDivElement;
  reducedMotion: boolean;
  onNavigate: () => void;
  onComplete: () => void;
}

/**
 * Signature Landing -> App transition modeled on the Nod video:
 * 12 flat geometric tiles assemble into the 3x4 Nod quilt in the center,
 * pause briefly with "Building your opportunity map...", then shrink and
 * glide directly into the top-left #navbar-brand-logo mark.
 */
export function playSignatureEntryTransition({
  overlay,
  gridWrap,
  caption,
  reducedMotion,
  onNavigate,
  onComplete,
}: EntryTransitionParams): gsap.core.Timeline | null {
  if (reducedMotion) {
    onNavigate();
    onComplete();
    return null;
  }

  const tiles = Array.from(
    gridWrap.querySelectorAll<HTMLElement>(".cb-entry-tile")
  );
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  const tl = gsap.timeline({
    onComplete,
  });

  gsap.set(overlay, { opacity: 0, pointerEvents: "auto" });
  gsap.set(gridWrap, { x: 0, y: 0, scale: 1, opacity: 1 });
  gsap.set(caption, { opacity: 0, y: 12 });

  tiles.forEach((tile, i) => {
    const angle = (i / tiles.length) * Math.PI * 2;
    gsap.set(tile, {
      x: Math.cos(angle) * 70,
      y: Math.sin(angle) * 70,
      scale: 0.35,
      opacity: 0,
    });
  });

  tl.to(overlay, {
    opacity: 1,
    duration: ENTRY_TRANSITION_CONFIG.fadeIn,
    ease: "power2.out",
  })
    .to(
      tiles,
      {
        x: 0,
        y: 0,
        scale: 1,
        opacity: 1,
        duration: ENTRY_TRANSITION_CONFIG.tilesAssemble,
        stagger: { amount: 0.24, from: "center" },
        ease: "back.out(1.45)",
      },
      0.08
    )
    .to(
      caption,
      {
        opacity: 1,
        y: 0,
        duration: ENTRY_TRANSITION_CONFIG.captionIn,
        ease: "power2.out",
      },
      0.34
    )
    .call(() => {
      onNavigate();
    }, [], 0.64)
    .to({}, { duration: ENTRY_TRANSITION_CONFIG.hold })
    .to(caption, {
      opacity: 0,
      y: -8,
      duration: 0.18,
      ease: "power2.in",
    })
    .add(() => {
      const navLogo = document.getElementById("navbar-brand-logo");
      let destX = -(vw / 2) + 56;
      let destY = -(vh / 2) + 42;
      if (navLogo) {
        const rect = navLogo.getBoundingClientRect();
        destX = rect.left + 16 - vw / 2;
        destY = rect.top + rect.height / 2 - vh / 2;
      }

      gsap.to(gridWrap, {
        x: destX,
        y: destY,
        scale: 0.14,
        opacity: 0,
        duration: ENTRY_TRANSITION_CONFIG.shrinkTravel,
        ease: "power3.inOut",
      });
    })
    .to(
      overlay,
      {
        opacity: 0,
        duration: ENTRY_TRANSITION_CONFIG.fadeOut,
        ease: "power2.out",
      },
      "+=0.38"
    );

  return tl;
}
