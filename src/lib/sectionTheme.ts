import { PALETTE } from "@/components/ui/Shapes";

export interface SectionTheme {
  id: string;
  frameColor: string;
  accentColor: string;
  tourId: string;
}

export function getSectionTheme(pathname: string): SectionTheme {
  if (pathname.startsWith("/discover")) {
    return {
      id: "discover",
      frameColor: PALETTE.frameMint,
      accentColor: PALETTE.mint,
      tourId: "discover",
    };
  }
  if (pathname.startsWith("/opportunities/")) {
    return {
      id: "opportunity-detail",
      frameColor: PALETTE.frameMint,
      accentColor: PALETTE.cobalt,
      tourId: "opportunity-detail",
    };
  }
  if (pathname.startsWith("/documents")) {
    return {
      id: "documents",
      frameColor: PALETTE.frameButter,
      accentColor: PALETTE.butter,
      tourId: "documents",
    };
  }
  if (pathname.startsWith("/tracker")) {
    return {
      id: "tracker",
      frameColor: PALETTE.frameSky,
      accentColor: PALETTE.sky,
      tourId: "tracker",
    };
  }
  if (pathname.startsWith("/roadmap")) {
    return {
      id: "roadmap",
      frameColor: PALETTE.framePeach,
      accentColor: PALETTE.peach,
      tourId: "roadmap",
    };
  }
  if (pathname.startsWith("/notifications")) {
    return {
      id: "notifications",
      frameColor: PALETTE.frameCoral,
      accentColor: PALETTE.coral,
      tourId: "notifications",
    };
  }
  if (pathname.startsWith("/profile")) {
    return {
      id: "profile",
      frameColor: PALETTE.creamDeep,
      accentColor: PALETTE.cobalt,
      tourId: "profile",
    };
  }
  if (pathname.startsWith("/ai-assistant")) {
    return {
      id: "bridge-ai",
      frameColor: PALETTE.frameSky,
      accentColor: PALETTE.cobalt,
      tourId: "bridge-ai",
    };
  }
  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/progress")
  ) {
    return {
      id: "planned",
      frameColor: PALETTE.frameStone,
      accentColor: PALETTE.ink,
      tourId: "dashboard",
    };
  }
  return {
    id: "dashboard",
    frameColor: PALETTE.framePink,
    accentColor: PALETTE.vermilion,
    tourId: "dashboard",
  };
}
