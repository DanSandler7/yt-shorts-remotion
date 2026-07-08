import React from "react";
import { WordTiming } from "../utils/srtParser";
import CaptionWord from "./CaptionWord";

interface CaptionRendererProps {
  wordTimings: WordTiming[];
  topPad: number;
}

/**
 * Lays out all words as a flowing inline block inside a fixed-position
 * container. Each word is rendered by CaptionWord which handles its own
 * active/inactive state.
 */
const CaptionRenderer: React.FC<CaptionRendererProps> = ({ wordTimings, topPad }) => {
  return (
    <div
      style={{
        position: "absolute",
        top: topPad,
        left: 0,
        right: 0,
        padding: "0 64px",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          fontFamily: "'Arial Black', 'Helvetica Neue', Arial, sans-serif",
          fontSize: 68,
          lineHeight: 1.3,
          textAlign: "center",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "flex-end",
          gap: "0 0",
        }}
      >
        {wordTimings.map((timing, i) => (
          <CaptionWord key={i} timing={timing} />
        ))}
      </div>
    </div>
  );
};

export default CaptionRenderer;
