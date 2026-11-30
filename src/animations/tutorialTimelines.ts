import gsap from "gsap";

export const TUTORIAL_ANIM_CONFIG = {
  spotlightDuration: 0.42,
  spotlightEase: "power3.inOut",
  calloutDuration: 0.34,
  connectorDuration: 0.36,
};

export interface SpotlightRect {
  x: number;
  y: number;
  width: number;
  height: number;
  rx: number;
}

export function animateSpotlightCutout(
  maskRect: SVGRectElement | null,
  pulseRect: SVGRectElement | null,
  connectorPath: SVGPathElement | null,
  connectorNode: SVGCircleElement | null,
  calloutEl: HTMLDivElement | null,
  rect: SpotlightRect,
  reducedMotion: boolean
): gsap.core.Timeline {
  const tl = gsap.timeline();

  if (reducedMotion) {
    if (maskRect) {
      gsap.set(maskRect, {
        attr: {
          x: rect.x,
          y: rect.y,
          width: rect.width,
          height: rect.height,
          rx: rect.rx,
        },
      });
    }
    if (pulseRect) {
      gsap.set(pulseRect, {
        attr: {
          x: rect.x - 4,
          y: rect.y - 4,
          width: rect.width + 8,
          height: rect.height + 8,
          rx: rect.rx + 4,
        },
        opacity: 1,
      });
    }
    if (connectorPath) gsap.set(connectorPath, { strokeDashoffset: 0, opacity: 1 });
    if (connectorNode) gsap.set(connectorNode, { scale: 1, opacity: 1 });
    if (calloutEl) gsap.set(calloutEl, { opacity: 1, scale: 1, y: 0 });
    return tl;
  }

  if (maskRect) {
    tl.to(
      maskRect,
      {
        attr: {
          x: rect.x,
          y: rect.y,
          width: rect.width,
          height: rect.height,
          rx: rect.rx,
        },
        duration: TUTORIAL_ANIM_CONFIG.spotlightDuration,
        ease: TUTORIAL_ANIM_CONFIG.spotlightEase,
      },
      0
    );
  }

  if (pulseRect) {
    tl.fromTo(
      pulseRect,
      {
        attr: {
          x: rect.x - 2,
          y: rect.y - 2,
          width: rect.width + 4,
          height: rect.height + 4,
          rx: rect.rx + 2,
        },
        opacity: 0.95,
      },
      {
        attr: {
          x: rect.x - 10,
          y: rect.y - 10,
          width: rect.width + 20,
          height: rect.height + 20,
          rx: rect.rx + 8,
        },
        opacity: 0,
        duration: 0.72,
        ease: "power2.out",
      },
      0.22
    );
  }

  if (calloutEl) {
    tl.fromTo(
      calloutEl,
      { opacity: 0, y: 14, scale: 0.94 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: TUTORIAL_ANIM_CONFIG.calloutDuration,
        ease: "back.out(1.35)",
      },
      0.16
    );
  }

  if (connectorPath) {
    const len = connectorPath.getTotalLength();
    gsap.set(connectorPath, { strokeDasharray: len, strokeDashoffset: len });
    tl.to(
      connectorPath,
      {
        strokeDashoffset: 0,
        duration: TUTORIAL_ANIM_CONFIG.connectorDuration,
        ease: "power2.out",
      },
      0.24
    );
  }

  if (connectorNode) {
    tl.fromTo(
      connectorNode,
      { scale: 0, opacity: 0, transformOrigin: "50% 50%" },
      { scale: 1, opacity: 1, duration: 0.26, ease: "back.out(2.2)" },
      0.48
    );
  }

  return tl;
}

/**
 * Layer 2 "How this works" looping 6-7s shapes-only GSAP mini-animations.
 */
export function createHowItWorksLoop(
  screenId: string,
  root: SVGSVGElement,
  reducedMotion: boolean
): () => void {
  if (reducedMotion) return () => {};

  const ctx = gsap.context(() => {
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.9 });

    if (screenId === "opportunity-detail" || screenId === "global") {
      // 3 rows morphing half-circle -> mint circle while score bar/number rises
      const halves = gsap.utils.toArray<SVGElement>(".mini-half");
      const circles = gsap.utils.toArray<SVGElement>(".mini-circle");
      const scoreEl = root.querySelector<SVGTextElement>(".mini-score-text");
      const proxy = { n: 50 };

      gsap.set(circles, { scale: 0, opacity: 0, transformOrigin: "50% 50%" });
      gsap.set(halves, { scale: 1, opacity: 1, transformOrigin: "50% 50%" });
      if (scoreEl) scoreEl.textContent = "50%";

      halves.forEach((h, i) => {
        const at = 0.6 + i * 1.15;
        tl.to(h, { scale: 0, opacity: 0, duration: 0.28, ease: "power2.in" }, at)
          .to(
            circles[i],
            { scale: 1, opacity: 1, duration: 0.42, ease: "back.out(2)" },
            at + 0.14
          )
          .to(
            proxy,
            {
              n: i === 0 ? 67 : i === 1 ? 83 : 100,
              duration: 0.48,
              ease: "power2.out",
              onUpdate: () => {
                if (scoreEl) scoreEl.textContent = `${Math.round(proxy.n)}%`;
              },
            },
            at + 0.14
          );
      });
      tl.to({}, { duration: 1.3 });
    } else if (screenId === "documents" || screenId === "readiness-analyzer" || screenId === "profile") {
      // Empty pills fill sequentially while readiness number climbs
      const pills = gsap.utils.toArray<SVGRectElement>(".mini-pill-fill");
      const scoreEl = root.querySelector<SVGTextElement>(".mini-doc-score");
      const proxy = { n: 25 };

      gsap.set(pills, { scaleX: 0, transformOrigin: "0% 50%" });
      if (scoreEl) scoreEl.textContent = "1/4";

      pills.forEach((p, i) => {
        const at = 0.5 + i * 0.85;
        tl.to(p, { scaleX: 1, duration: 0.4, ease: "back.out(1.4)" }, at)
          .to(
            proxy,
            {
              n: (i + 1) * 25,
              duration: 0.35,
              onUpdate: () => {
                if (scoreEl)
                  scoreEl.textContent = `${Math.min(4, Math.max(1, Math.round(proxy.n / 25)))}/4`;
              },
            },
            at
          );
      });
      tl.to({}, { duration: 1.2 });
    } else if (screenId === "tracker") {
      // A white card glides cleanly across the 4 pastel columns
      const card = root.querySelector<SVGGElement>(".mini-kanban-card");
      if (card) {
        tl.set(card, { x: 0, y: 0, rotation: 0 })
          .to(card, { y: -8, rotation: 3, duration: 0.25, ease: "power2.out" }, 0.4)
          .to(card, { x: 76, y: 0, rotation: 0, duration: 0.55, ease: "power3.inOut" })
          .to({}, { duration: 0.5 })
          .to(card, { y: -8, rotation: -3, duration: 0.25, ease: "power2.out" })
          .to(card, { x: 152, y: 0, rotation: 0, duration: 0.55, ease: "power3.inOut" })
          .to({}, { duration: 0.5 })
          .to(card, { y: -8, rotation: 2, duration: 0.25, ease: "power2.out" })
          .to(card, { x: 228, y: 0, rotation: 0, duration: 0.55, ease: "power3.inOut" })
          .to({}, { duration: 1.1 });
      }
    } else if (screenId === "roadmap" || screenId === "dashboard") {
      // Nodes pop along the line and vermilion triangle glides to today
      const nodes = gsap.utils.toArray<SVGCircleElement>(".mini-road-node");
      const tri = root.querySelector<SVGPolygonElement>(".mini-today-tri");
      gsap.set(nodes, { scale: 0, transformOrigin: "50% 50%" });
      if (tri) gsap.set(tri, { x: 0 });

      tl.to(nodes, {
        scale: 1,
        duration: 0.35,
        stagger: 0.22,
        ease: "back.out(2)",
      });
      if (tri) {
        tl.to(tri, { x: 118, duration: 1.4, ease: "power2.inOut" }, 0.9)
          .to({}, { duration: 1.2 });
      }
    } else if (screenId === "notifications") {
      // Tiered reminder pills arrive at D-7, D-3, D-1
      const alerts = gsap.utils.toArray<SVGGElement>(".mini-alert-row");
      gsap.set(alerts, { x: 30, opacity: 0 });
      tl.to(alerts, {
        x: 0,
        opacity: 1,
        duration: 0.45,
        stagger: 0.85,
        ease: "back.out(1.4)",
      }).to({}, { duration: 1.4 });
    } else if (screenId === "bridge-ai") {
      // Source card -> BridgeAI mark -> cited answer pill sequence
      const steps = gsap.utils.toArray<SVGElement>(".mini-ai-step");
      gsap.set(steps, { scale: 0.82, opacity: 0.2, transformOrigin: "50% 50%" });
      tl.to(steps, {
        scale: 1,
        opacity: 1,
        duration: 0.42,
        stagger: 0.55,
        ease: "back.out(1.6)",
      }).to({}, { duration: 1.4 });
    } else {
      // Discover: tiles highlight & two slide into bottom compare bar
      const tiles = gsap.utils.toArray<SVGRectElement>(".mini-disc-tile");
      gsap.set(tiles, { scale: 0.85, opacity: 0.55, transformOrigin: "50% 50%" });
      tl.to(tiles, {
        scale: 1,
        opacity: 1,
        duration: 0.38,
        stagger: 0.2,
        ease: "back.out(1.5)",
      })
        .to([tiles[0], tiles[2]], { y: 12, duration: 0.45, ease: "power2.out" }, "+=0.3")
        .to({}, { duration: 1.2 });
    }
  }, root);

  return () => ctx.revert();
}
