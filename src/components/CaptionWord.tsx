import React from "react";
import { useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";
import { WordTiming } from "../utils/srtParser";
import { CaptionStyle } from "../utils/captionStyles";

interface CaptionWordProps {
  timing: WordTiming;
  style: CaptionStyle;
}

/**
 * Renders a single word. When the playhead is within that word's frame range,
 * it "pops" with a scale spring animation and switches to the highlight color.
 */
const CaptionWord: React.FC<CaptionWordProps> = ({ timing, style }) => {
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

  const clampedScale = interpolate(scale, [0, 1], [1, style.activeScale], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const color = isActive
    ? style.activeColor
    : isPast
      ? style.pastColor
      : style.upcomingColor;

  const stroke =
    style.strokeWidth > 0
      ? `${style.strokeWidth}px ${style.strokeColor}`
      : undefined;

  return (
    <span
      style={{
        display: "inline-block",
        color,
        WebkitTextStroke: stroke,
        paintOrder: style.strokeWidth > 0 ? "stroke fill" : undefined,
        transform: `scale(${clampedScale})`,
        transformOrigin: "center bottom",
        marginRight: "0.22em",
        fontWeight: isActive ? style.activeFontWeight : style.inactiveFontWeight,
        textShadow: isActive ? style.activeGlow : style.inactiveShadow,
      }}
    >
      {timing.word}
    </span>
  );
};

export default CaptionWord;
