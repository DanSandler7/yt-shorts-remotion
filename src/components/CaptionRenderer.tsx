import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import {
  WordTiming,
  PhraseTiming,
  getActivePhraseIndex,
} from "../utils/srtParser";
import {
  CaptionStyle,
  CaptionPosition,
  CaptionDisplayMode,
  captionTopOffset,
} from "../utils/captionStyles";
import CaptionWord from "./CaptionWord";

interface CaptionRendererProps {
  wordTimings: WordTiming[];
  phrases: PhraseTiming[];
  topPad?: number;
  captionPosition: CaptionPosition;
  displayMode: CaptionDisplayMode;
  captionStyle: CaptionStyle;
  fontSize: number;
  hookScale?: number;
}

const CaptionRenderer: React.FC<CaptionRendererProps> = ({
  wordTimings,
  phrases,
  topPad,
  captionPosition,
  displayMode,
  captionStyle,
  fontSize,
  hookScale = 1,
}) => {
  const frame = useCurrentFrame();
  const { height } = useVideoConfig();

  const activePhraseIndex = getActivePhraseIndex(phrases, frame);

  const visibleWords =
    displayMode === "phrase" && activePhraseIndex >= 0
      ? wordTimings.filter((w) => w.phraseIndex === activePhraseIndex)
      : wordTimings;

  const top =
    topPad !== undefined ? topPad : captionTopOffset(captionPosition, height);
  const isPercent = typeof top === "string";

  return (
    <div
      style={{
        position: "absolute",
        top: isPercent ? top : top,
        left: 0,
        right: 0,
        padding: "0 72px",
        boxSizing: "border-box",
        transform: isPercent ? "translateY(-50%)" : undefined,
      }}
    >
      <div
        style={{
          fontFamily: "'Arial Black', 'Helvetica Neue', Arial, sans-serif",
          fontSize: fontSize * hookScale,
          lineHeight: 1.25,
          textAlign: "center",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "flex-end",
        }}
      >
        {visibleWords.map((timing, i) => (
          <CaptionWord key={i} timing={timing} style={captionStyle} />
        ))}
      </div>
    </div>
  );
};

export default CaptionRenderer;
