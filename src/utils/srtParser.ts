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
 * Word timestamps are evenly distributed across the caption's duration
 * unless word-level timing is already embedded.
 */
export function srtToWordTimings(
  entries: SrtEntry[],
  fps: number
): WordTiming[] {
  const timings: WordTiming[] = [];

  for (const entry of entries) {
    const words = entry.text
      .split(/\s+/)
      .map((w) => w.trim())
      .filter((w) => w.length > 0);

    if (words.length === 0) continue;

    const totalMs = entry.endMs - entry.startMs;
    const msPerWord = totalMs / words.length;

    for (let i = 0; i < words.length; i++) {
      const wordStartMs = entry.startMs + i * msPerWord;
      const wordEndMs = wordStartMs + msPerWord;

      timings.push({
        word: words[i],
        startFrame: Math.round((wordStartMs / 1000) * fps),
        endFrame: Math.round((wordEndMs / 1000) * fps),
      });
    }
  }

  return timings;
}

/** Returns the total duration in frames derived from the last SRT entry */
export function srtDurationInFrames(entries: SrtEntry[], fps: number): number {
  if (entries.length === 0) return fps * 5;
  const lastEndMs = entries[entries.length - 1].endMs;
  return Math.ceil((lastEndMs / 1000) * fps);
}
