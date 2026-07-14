# AGENTS.md

## Cursor Cloud specific instructions

This repo is a single **Remotion** (TypeScript + React) project (`yt-shorts-remotion`) that
renders 9:16 vertical YouTube Shorts with word-by-word caption highlighting. There is no
backend, database, or external service — the only "service" is the Remotion Studio dev
preview and the CLI render process.

### Running / dev
- Dev preview (Remotion Studio): `npm run dev` (alias `npm start`) → serves on
  `http://localhost:3000` (auto-increments if the port is taken).
- Render the sample composition: `npm run render` → writes `out/CaptionedShort.mp4`
  (1080×1920, 30 fps). See `README.md` for swapping in real audio/SRT assets.
- Standard commands live in `package.json` scripts and `README.md`; don't duplicate them.

### Non-obvious caveats
- The **first render downloads a Chromium "headless shell"** via `@remotion/cli` (needs
  network access). ffmpeg is bundled by Remotion. No extra system apt packages were needed
  in this environment for rendering to succeed.
- There is **no `lint`, `test`, or `typecheck` npm script**. Remotion bundles/renders with
  esbuild, which does not run a strict `tsc` type check.
- Running `npx tsc --noEmit` surfaces a **pre-existing strict-type error in `src/Root.tsx`**
  (composition prop typing). It does not block `npm run dev` or `npm run render`; don't
  assume you introduced it.
