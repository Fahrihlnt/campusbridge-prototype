import gsap from "gsap";

export const EYE_TRANSITION_CONFIG = {
  curtainIn: 0.16,
  eyeOpen: 0.34,
  irisGlide: 0.34,
  eyeClose: 0.28,
  frameTween: 0.44,
};

interface EyeTransitionParams {
  overlay: HTMLDivElement | null;
  eyeShape: SVGPathElement | null;
  irisCircle: SVGCircleElement | null;
  frameEl: HTMLElement | null;
  targetFrameColor: string;
  reducedMotion: boolean;
  onSwap: () => void;
  onComplete: () => void;
}

/**
 * Replicates the Nod Coding Bootcamp video transition (00:12-00:19):
 * Charcoal curtain -> Almond white eye aperture opens with coral #FF8787 iris ->
 * Frame tweens color -> Eye blinks closed revealing incoming slide composition.
 */
export function playEyeIrisTransition({
  overlay,
  eyeShape,
  irisCircle,
  frameEl,
  targetFrameColor,
  reducedMotion,
  onSwap,
  onComplete,
}: EyeTransitionParams): gsap.core.Timeline | null {
  if (reducedMotion || !overlay || !eyeShape || !irisCircle) {
    if (frameEl) frameEl.style.backgroundColor = targetFrameColor;
    onSwap();
    onComplete();
    return null;
  }

  const tl = gsap.timeline({
    onComplete: () => {
      gsap.set(overlay, { pointerEvents: "none", opacity: 0 });
      onComplete();
    },
  });

  gsap.set(overlay, { pointerEvents: "auto", opacity: 0 });
  gsap.set(eyeShape, {
    scaleY: 0.03,
    scaleX: 0.72,
    transformOrigin: "50% 50%",
  });
  gsap.set(irisCircle, {
    scale: 0.55,
    x: -36,
    transformOrigin: "50% 50%",
  });

  tl.to(overlay, {
    opacity: 1,
    duration: EYE_TRANSITION_CONFIG.curtainIn,
    ease: "power1.out",
  })
    .to(
      eyeShape,
      {
        scaleY: 1,
        scaleX: 1,
        duration: EYE_TRANSITION_CONFIG.eyeOpen,
        ease: "power3.out",
      },
      0.08
    )
    .to(
      irisCircle,
      {
        scale: 1,
        x: 10,
        duration: EYE_TRANSITION_CONFIG.irisGlide,
        ease: "power2.inOut",
      },
      0.1
    );

  if (frameEl) {
    tl.to(
      frameEl,
      {
        backgroundColor: targetFrameColor,
        duration: EYE_TRANSITION_CONFIG.frameTween,
        ease: "power2.inOut",
      },
      0.14
    );
  }

  tl.call(() => {
    onSwap();
  }, [], 0.42)
    .to(
      irisCircle,
      {
        x: 0,
        scale: 0.4,
        duration: 0.22,
        ease: "power2.in",
      },
      0.46
    )
    .to(
      eyeShape,
      {
        scaleY: 0.02,
        scaleX: 0.85,
        duration: EYE_TRANSITION_CONFIG.eyeClose,
        ease: "power3.in",
      },
      0.46
    )
    .to(
      overlay,
      {
        opacity: 0,
        duration: 0.22,
        ease: "power2.out",
      },
      0.66
    );

  return tl;
}
