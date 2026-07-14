import React from "react";
import { useCurrentFrame, interpolate } from "remotion";

interface ProgressBarProps {
  durationInFrames: number;
}

/**
 * Thin progress bar below the top safe zone — gives viewers a sense of
 * pacing and encourages completion on longer Shorts.
 */
const ProgressBar: React.FC<ProgressBarProps> = ({ durationInFrames }) => {
  const frame = useCurrentFrame();

  const progress = interpolate(frame, [0, durationInFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        top: 100,
        left: 48,
        right: 48,
        height: 4,
        borderRadius: 2,
        background: "rgba(255,255,255,0.15)",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          width: `${progress * 100}%`,
          height: "100%",
          borderRadius: 2,
          background: "linear-gradient(90deg, #FFD700, #FF6B35)",
          boxShadow: "0 0 8px rgba(255,215,0,0.5)",
        }}
      />
    </div>
  );
};

export default ProgressBar;
