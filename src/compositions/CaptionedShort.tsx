import React from "react";
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useVideoConfig,
} from "remotion";
import { parseSrt, srtToWordTimings } from "../utils/srtParser";
import CaptionRenderer from "../components/CaptionRenderer";

// ─────────────────────────────────────────────────────────────────────────────
// Constants — mirror the Python/PIL pipeline conventions
// ─────────────────────────────────────────────────────────────────────────────
export const TOP_PAD = 170;

// ─────────────────────────────────────────────────────────────────────────────
// Props
// ─────────────────────────────────────────────────────────────────────────────
export interface CaptionedShortProps {
  audioFile: string;
  srtFile: string;
  backgroundColor: string;
}

export const captionedShortDefaultProps: CaptionedShortProps = {
  audioFile: "audio/sample.mp3",
  srtFile: "captions/sample.srt",
  backgroundColor: "#1a1a2e",
};

// ─────────────────────────────────────────────────────────────────────────────
// Composition component
// ─────────────────────────────────────────────────────────────────────────────

/**
 * CaptionedShort — 1080×1920 vertical composition.
 *
 * Reads `srtFile` via staticFile() at bundle time (Remotion makes the
 * /public directory available as static assets). The SRT is fetched once
 * inside the component via a synchronous-style pattern using Remotion's
 * delayRender / continueRender for async data, but to keep things simple
 * and avoid hydration issues we embed the SRT content as a prop when
 * registering the composition in Root.tsx.
 */
export const CaptionedShort: React.FC<
  CaptionedShortProps & { srtContent: string }
> = ({ audioFile, srtContent, backgroundColor }) => {
  const { fps } = useVideoConfig();

  const entries = parseSrt(srtContent);
  const wordTimings = srtToWordTimings(entries, fps);

  return (
    <AbsoluteFill
      style={{
        background: backgroundColor,
      }}
    >
      {/* Subtle vignette overlay */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.45) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Audio track */}
      <Audio src={staticFile(audioFile)} />

      {/* Word-by-word caption renderer */}
      <CaptionRenderer wordTimings={wordTimings} topPad={TOP_PAD} />
    </AbsoluteFill>
  );
};
