import React from "react";
import { useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";
import { WordTiming } from "../utils/srtParser";

interface CaptionWordProps {
  timing: WordTiming;
}

/**
 * Renders a single word. When the playhead is within that word's frame range,
 * it "pops" with a scale spring animation and switches to the highlight color.
 */
const CaptionWord: React.FC<CaptionWordProps> = ({ timing }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isActive = frame >= timing.startFrame && frame < timing.endFrame;
  const isPast = frame >= timing.endFrame;

  const scale = isActive
    ? spring({
        frame: frame - timing.startFrame,
        fps,
        config: { damping: 10, stiffness: 200, mass: 0.4 },
        durationInFrames: timing.endFrame - timing.startFrame,
      })
    : 1;

  const clampedScale = interpolate(scale, [0, 1], [1, 1.15], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const color = isActive ? "#FFD700" : isPast ? "rgba(255,255,255,0.55)" : "rgba(255,255,255,0.9)";

  return (
    <span
      style={{
        display: "inline-block",
        color,
        transform: `scale(${clampedScale})`,
        transformOrigin: "center bottom",
        marginRight: "0.22em",
        fontWeight: isActive ? 800 : 600,
        textShadow: isActive
          ? "0 0 18px rgba(255,215,0,0.7)"
          : "0 2px 8px rgba(0,0,0,0.6)",
        transition: "color 0.05s",
      }}
    >
      {timing.word}
    </span>
  );
};

export default CaptionWord;
