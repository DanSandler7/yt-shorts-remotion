import React, { useEffect, useState } from "react";
import { Composition, staticFile, continueRender, delayRender } from "remotion";
import {
  CaptionedShort,
  captionedShortDefaultProps,
} from "./compositions/CaptionedShort";
import { parseSrt, srtDurationInFrames } from "./utils/srtParser";

const FPS = 30;
const WIDTH = 1080;
const HEIGHT = 1920;

const SRT_FILE = "captions/sample.srt";
const AUDIO_FILE = "audio/sample.mp3";

export const RemotionRoot: React.FC = () => {
  const [handle] = useState(() => delayRender("Loading SRT file"));
  const [srtContent, setSrtContent] = useState<string>("");
  const [durationInFrames, setDurationInFrames] = useState<number>(FPS * 10);

  useEffect(() => {
    fetch(staticFile(SRT_FILE))
      .then((res) => res.text())
      .then((text) => {
        setSrtContent(text);
        const entries = parseSrt(text);
        const frames = srtDurationInFrames(entries, FPS);
        setDurationInFrames(frames);
        continueRender(handle);
      })
      .catch((err) => {
        console.error("Failed to load SRT:", err);
        continueRender(handle);
      });
  }, [handle]);

  return (
    <Composition
      id="CaptionedShort"
      component={CaptionedShort as unknown as React.FC<Record<string, unknown>>}
      durationInFrames={durationInFrames}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{
        ...captionedShortDefaultProps,
        audioFile: AUDIO_FILE,
        srtFile: SRT_FILE,
        srtContent,
      }}
    />
  );
};
