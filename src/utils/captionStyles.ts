export type CaptionStyleName = "gold" | "bold" | "neon";

export interface CaptionStyle {
  activeColor: string;
  upcomingColor: string;
  pastColor: string;
  activeFontWeight: number;
  inactiveFontWeight: number;
  activeScale: number;
  activeGlow: string;
  inactiveShadow: string;
  strokeWidth: number;
  strokeColor: string;
}

export const CAPTION_STYLES: Record<CaptionStyleName, CaptionStyle> = {
  gold: {
    activeColor: "#FFD700",
    upcomingColor: "rgba(255,255,255,0.9)",
    pastColor: "rgba(255,255,255,0.55)",
    activeFontWeight: 800,
    inactiveFontWeight: 600,
    activeScale: 1.15,
    activeGlow: "0 0 18px rgba(255,215,0,0.7)",
    inactiveShadow: "0 2px 8px rgba(0,0,0,0.6)",
    strokeWidth: 0,
    strokeColor: "transparent",
  },
  bold: {
    activeColor: "#FFFFFF",
    upcomingColor: "#FFFFFF",
    pastColor: "rgba(255,255,255,0.7)",
    activeFontWeight: 900,
    inactiveFontWeight: 800,
    activeScale: 1.12,
    activeGlow: "0 0 24px rgba(255,255,255,0.5)",
    inactiveShadow: "0 3px 12px rgba(0,0,0,0.9)",
    strokeWidth: 4,
    strokeColor: "#000000",
  },
  neon: {
    activeColor: "#00FF88",
    upcomingColor: "rgba(200,255,230,0.85)",
    pastColor: "rgba(100,200,160,0.45)",
    activeFontWeight: 800,
    inactiveFontWeight: 600,
    activeScale: 1.18,
    activeGlow: "0 0 28px rgba(0,255,136,0.8), 0 0 56px rgba(0,255,136,0.3)",
    inactiveShadow: "0 2px 10px rgba(0,0,0,0.7)",
    strokeWidth: 2,
    strokeColor: "#003322",
  },
};

export type CaptionPosition = "upper" | "center" | "lower-third";

/** Vertical placement tuned for YouTube Shorts safe zones (avoid top/bottom UI). */
export function captionTopOffset(position: CaptionPosition, frameHeight: number): number | string {
  switch (position) {
    case "upper":
      return 200;
    case "center":
      return "42%";
    case "lower-third":
      return "58%";
    default:
      return "42%";
  }
}

export type CaptionDisplayMode = "phrase" | "all";
