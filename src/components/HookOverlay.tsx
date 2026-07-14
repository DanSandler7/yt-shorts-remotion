import React from "react";
import { useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";
import { PhraseTiming } from "../utils/srtParser";

interface HookOverlayProps {
  phrases: PhraseTiming[];
  hookDurationFrames?: number;
}

/**
 * Emphasizes the opening hook — a brief flash and label to grab attention
 * in the first ~1.5 s (critical retention window for Shorts).
 */
const HookOverlay: React.FC<HookOverlayProps> = ({
  phrases,
  hookDurationFrames = 45,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (phrases.length === 0 || frame >= hookDurationFrames) {
    return null;
  }

  const flashOpacity = interpolate(frame, [0, 8, hookDurationFrames], [0.35, 0.12, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse at center, rgba(255,255,255,${flashOpacity}) 0%, transparent 70%)`,
          pointerEvents: "none",
        }}
      />

      {frame < fps * 0.5 && (
        <div
          style={{
            position: "absolute",
            top: 120,
            left: 0,
            right: 0,
            textAlign: "center",
            opacity: interpolate(frame, [0, 6, fps * 0.5], [0, 1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          <span
            style={{
              display: "inline-block",
              padding: "8px 20px",
              borderRadius: 6,
              background: "rgba(255,255,255,0.12)",
              border: "1px solid rgba(255,255,255,0.25)",
              color: "rgba(255,255,255,0.9)",
              fontFamily: "Arial, sans-serif",
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            Watch this
          </span>
        </div>
      )}
    </>
  );
};

/** Scale multiplier for captions during the hook window. */
export function useHookScale(hookDurationFrames: number): number {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame >= hookDurationFrames) {
    return 1;
  }

  const scale = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 180, mass: 0.5 },
    durationInFrames: hookDurationFrames,
  });

  return interpolate(scale, [0, 1], [1.08, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

export default HookOverlay;
