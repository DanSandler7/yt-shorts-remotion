import React from "react";
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useVideoConfig,
} from "remotion";
import {
  parseSrt,
  srtToWordTimings,
  wordTimingsToPhrases,
  srtDurationInFrames,
} from "../utils/srtParser";
import {
  CAPTION_STYLES,
  CaptionStyleName,
  CaptionPosition,
  CaptionDisplayMode,
} from "../utils/captionStyles";
import CaptionRenderer from "../components/CaptionRenderer";
import HookOverlay, { useHookScale } from "../components/HookOverlay";
import ProgressBar from "../components/ProgressBar";

// ─────────────────────────────────────────────────────────────────────────────
// Props — defaults tuned for high-retention YouTube Shorts
// ─────────────────────────────────────────────────────────────────────────────
export interface CaptionedShortProps {
  audioFile: string;
  srtFile: string;
  backgroundColor: string;
  /** Caption visual preset: gold (original), bold (stroke + white), neon */
  captionStyle: CaptionStyleName;
  /** phrase = one SRT line at a time (recommended); all = full transcript */
  displayMode: CaptionDisplayMode;
  /** Vertical placement avoiding YouTube UI overlays */
  captionPosition: CaptionPosition;
  fontSize: number;
  /** Opening hook flash + label in first ~1.5 s */
  showHook: boolean;
  /** Thin progress bar below top safe zone */
  showProgress: boolean;
}

export const captionedShortDefaultProps: CaptionedShortProps = {
  audioFile: "audio/sample.mp3",
  srtFile: "captions/sample.srt",
  backgroundColor: "#1a1a2e",
  captionStyle: "bold",
  displayMode: "phrase",
  captionPosition: "center",
  fontSize: 72,
  showHook: true,
  showProgress: true,
};

const HOOK_DURATION_FRAMES = 45;

// ─────────────────────────────────────────────────────────────────────────────
// Inner component — needs hooks for hook scale
// ─────────────────────────────────────────────────────────────────────────────
const CaptionedShortInner: React.FC<
  CaptionedShortProps & { srtContent: string }
> = ({
  audioFile,
  srtContent,
  backgroundColor,
  captionStyle,
  displayMode,
  captionPosition,
  fontSize,
  showHook,
  showProgress,
}) => {
  const { fps } = useVideoConfig();
  const hookScale = useHookScale(HOOK_DURATION_FRAMES);

  const entries = parseSrt(srtContent);
  const wordTimings = srtToWordTimings(entries, fps);
  const phrases = wordTimingsToPhrases(wordTimings);
  const durationInFrames = srtDurationInFrames(entries, fps);
  const style = CAPTION_STYLES[captionStyle];

  return (
    <AbsoluteFill style={{ background: backgroundColor }}>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.45) 100%)",
          pointerEvents: "none",
        }}
      />

      <Audio src={staticFile(audioFile)} />

      {showProgress && <ProgressBar durationInFrames={durationInFrames} />}

      {showHook && (
        <HookOverlay
          phrases={phrases}
          hookDurationFrames={HOOK_DURATION_FRAMES}
        />
      )}

      <CaptionRenderer
        wordTimings={wordTimings}
        phrases={phrases}
        captionPosition={captionPosition}
        displayMode={displayMode}
        captionStyle={style}
        fontSize={fontSize}
        hookScale={showHook ? hookScale : 1}
      />
    </AbsoluteFill>
  );
};

/**
 * CaptionedShort — 1080×1920 vertical composition optimized for YouTube Shorts.
 */
export const CaptionedShort: React.FC<
  CaptionedShortProps & { srtContent: string }
> = (props) => <CaptionedShortInner {...props} />;
