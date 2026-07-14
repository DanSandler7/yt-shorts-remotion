export interface SrtEntry {
  index: number;
  startMs: number;
  endMs: number;
  text: string;
}

export interface WordTiming {
  word: string;
  startFrame: number;
  endFrame: number;
  phraseIndex: number;
  phraseStartFrame: number;
  phraseEndFrame: number;
}

export interface PhraseTiming {
  phraseIndex: number;
  text: string;
  startFrame: number;
  endFrame: number;
  words: WordTiming[];
}

/** Parse a SRT timestamp string "HH:MM:SS,mmm" into milliseconds */
function parseSrtTimestamp(ts: string): number {
  const [time, ms] = ts.split(",");
  const [h, m, s] = time.split(":").map(Number);
  return h * 3_600_000 + m * 60_000 + s * 1_000 + Number(ms);
}

/** Parse a full SRT file string into an array of SrtEntry */
export function parseSrt(srtContent: string): SrtEntry[] {
  const blocks = srtContent
    .replace(/\r\n/g, "\n")
    .trim()
    .split(/\n{2,}/);

  const entries: SrtEntry[] = [];

  for (const block of blocks) {
    const lines = block.trim().split("\n");
    if (lines.length < 3) continue;

    const index = parseInt(lines[0].trim(), 10);
    const timeLine = lines[1].trim();
    const textLines = lines.slice(2);

    const timeParts = timeLine.split(" --> ");
    if (timeParts.length !== 2) continue;

    const startMs = parseSrtTimestamp(timeParts[0].trim());
    const endMs = parseSrtTimestamp(timeParts[1].trim());
    const text = textLines.join(" ").trim();

    entries.push({ index, startMs, endMs, text });
  }

  return entries;
}

/**
 * Convert parsed SRT entries into a flat list of WordTiming objects.
 * Word timestamps are evenly distributed across the caption's duration.
 */
export function srtToWordTimings(
  entries: SrtEntry[],
  fps: number
): WordTiming[] {
  const timings: WordTiming[] = [];

  for (let phraseIndex = 0; phraseIndex < entries.length; phraseIndex++) {
    const entry = entries[phraseIndex];
    const words = entry.text
      .split(/\s+/)
      .map((w) => w.trim())
      .filter((w) => w.length > 0);

    if (words.length === 0) continue;

    const phraseStartFrame = Math.round((entry.startMs / 1000) * fps);
    const phraseEndFrame = Math.round((entry.endMs / 1000) * fps);
    const totalMs = entry.endMs - entry.startMs;
    const msPerWord = totalMs / words.length;

    for (let i = 0; i < words.length; i++) {
      const wordStartMs = entry.startMs + i * msPerWord;
      const wordEndMs = wordStartMs + msPerWord;

      timings.push({
        word: words[i],
        startFrame: Math.round((wordStartMs / 1000) * fps),
        endFrame: Math.round((wordEndMs / 1000) * fps),
        phraseIndex,
        phraseStartFrame,
        phraseEndFrame,
      });
    }
  }

  return timings;
}

/** Group word timings into phrase-level objects for one-phrase-at-a-time display. */
export function wordTimingsToPhrases(wordTimings: WordTiming[]): PhraseTiming[] {
  const phraseMap = new Map<number, PhraseTiming>();

  for (const timing of wordTimings) {
    let phrase = phraseMap.get(timing.phraseIndex);
    if (!phrase) {
      phrase = {
        phraseIndex: timing.phraseIndex,
        text: "",
        startFrame: timing.phraseStartFrame,
        endFrame: timing.phraseEndFrame,
        words: [],
      };
      phraseMap.set(timing.phraseIndex, phrase);
    }
    phrase.words.push(timing);
    phrase.text = phrase.words.map((w) => w.word).join(" ");
  }

  return Array.from(phraseMap.values()).sort(
    (a, b) => a.phraseIndex - b.phraseIndex
  );
}

/** Returns the phrase index active at the given frame, or -1 if in a gap. */
export function getActivePhraseIndex(
  phrases: PhraseTiming[],
  frame: number
): number {
  for (const phrase of phrases) {
    if (frame >= phrase.startFrame && frame < phrase.endFrame) {
      return phrase.phraseIndex;
    }
  }
  return -1;
}

/** Returns the total duration in frames derived from the last SRT entry */
export function srtDurationInFrames(entries: SrtEntry[], fps: number): number {
  if (entries.length === 0) return fps * 5;
  const lastEndMs = entries[entries.length - 1].endMs;
  return Math.ceil((lastEndMs / 1000) * fps);
}
