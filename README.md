# YT Shorts Remotion

Remotion (TypeScript / React) project for producing **9:16 vertical YouTube Shorts** with word-by-word synchronized caption highlighting. Mirrors an existing Python/PIL/ffmpeg pipeline.

---

## Quick start

```bash
# 1. Install dependencies
npm install

# 2. Open Remotion Studio (live preview)
npm run dev

# 3. Render the sample composition to /out/CaptionedShort.mp4
npm run render
```

---

## Project structure

```
/src
  /compositions     — one file per video style/template
    CaptionedShort.tsx
  /components       — reusable building blocks
    CaptionWord.tsx     (single word with spring animation + highlight)
    CaptionRenderer.tsx (lays out all WordTiming objects)
  /utils
    srtParser.ts    (SRT parser + word-timing helpers)
  Root.tsx          — registers compositions with Remotion
  index.ts

/public
  /audio            — put your MP3/WAV files here
    sample.mp3      (silent placeholder, 9 s)
  /captions         — put your SRT files here
    sample.srt      (4-line placeholder)

/out                — rendered MP4 output goes here
remotion.config.ts
```

---

## Swapping in real audio & captions

1. Drop your audio file into `public/audio/`, e.g. `my-video.mp3`.
2. Drop the matching SRT into `public/captions/`, e.g. `my-video.srt`.
3. In `src/Root.tsx`, update the two constants at the top:

```ts
const SRT_FILE   = "captions/my-video.srt";
const AUDIO_FILE = "audio/my-video.mp3";
```

4. Run `npm run dev` to preview, then `npm run render` to export.

The **composition duration is calculated automatically** from the last timestamp in the SRT — no hardcoding needed.

---

## Adjusting TOP_PAD and background color

### TOP_PAD (caption vertical position)

`TOP_PAD` is defined as an exported constant in `src/compositions/CaptionedShort.tsx`:

```ts
export const TOP_PAD = 170; // px from the top edge of the 1920px frame
```

Change the value there to move all captions up or down.

### Background color

The default background is dark navy `#1a1a2e`. Override it via the `backgroundColor` prop in `src/Root.tsx`:

```ts
defaultProps={{
  ...captionedShortDefaultProps,
  backgroundColor: "#0f0f23",   // any CSS color / gradient string
  ...
}}
```

Or pass it as a Remotion input prop on the CLI:

```bash
npx remotion render CaptionedShort out/CaptionedShort.mp4 --props='{"backgroundColor":"#0f0f23"}'
```

---

## Render command reference

```bash
# Basic render (uses defaultProps from Root.tsx)
npm run render
# → outputs out/CaptionedShort.mp4  (1080×1920, 30 fps)

# Explicit CLI form
npx remotion render CaptionedShort out/CaptionedShort.mp4

# Override props inline
npx remotion render CaptionedShort out/CaptionedShort.mp4 \
  --props='{"backgroundColor":"#ff0000"}'
```

---

## Caption animation

Each word uses a **scale-pop + gold color highlight** (`CaptionWord.tsx`):
- **Inactive (upcoming):** white at 90 % opacity
- **Active (currently spoken):** gold `#FFD700`, scale springs to 1.15×, gold glow shadow
- **Past (already spoken):** white at 55 % opacity (dim)

The animation is a `spring()` with `damping: 10, stiffness: 200, mass: 0.4` — tweak those in `CaptionWord.tsx` to taste.

---

## SRT parser details (`src/utils/srtParser.ts`)

| Export | Description |
|---|---|
| `parseSrt(content)` | Parses raw SRT string → `SrtEntry[]` |
| `srtToWordTimings(entries, fps)` | Distributes word timestamps evenly across each caption's duration → `WordTiming[]` |
| `srtDurationInFrames(entries, fps)` | Returns total frame count from last SRT timestamp |

`WordTiming` shape:
```ts
{ word: string; startFrame: number; endFrame: number }
```

---

## Resolution & FPS

- **Width:** 1080 px  
- **Height:** 1920 px  
- **FPS:** 30  

These are set in `src/Root.tsx` as `WIDTH`, `HEIGHT`, `FPS` constants.
