# OpenRSI Robotics

[**Open the live dashboard**](https://openrsi.foundation/robotics/?v=0.9.0) · [Watch the motion tour](https://github.com/OpenRSI-Foundation/OpenRSI-Robotics-Dashboard/releases/download/v0.9.0/OpenRSI-Robotics.mp4) · [Download the interactive dashboard](https://github.com/OpenRSI-Foundation/OpenRSI-Robotics-Dashboard/releases/download/v0.9.0/OpenRSI-Robotics.html) · [Task protocols](PROTOCOLS.md) · [Data and credits](SOURCES.md)

Open the downloaded HTML in a desktop browser. The file includes the interface, video, fonts and sounds. It runs offline. This is a research preview using archived results. The final benchmark cohort is still open.

[![Real2Sim dashboard showing blueprint and studio illustration modes](docs/preview.png)](https://openrsi.foundation/robotics/?v=0.9.0)

## Cover animation

The [studio cover](docs/hero-studio.md) keeps the left wrist and gripper in focus while the other arm turns into a drawing. The five orange lines in the numeral follow the cover scan. A drafting pass sweeps across the letters in Sim in time with the arms. The cover moves from particles to studio artwork, a technical drawing and a field of type. The small circular control pauses or resumes the sequence. Select the orange cube to see a synchronized loop of the real handoff and simulation. The cover effects are illustrative. The site respects reduced motion, with a simpler scan on devices without WebGL 2.

## [Task gallery](https://openrsi.foundation/robotics/?v=0.9.0#gallery)

Each ring shows ten moments in one Work clip. The rings follow a helix and rotate independently, realigning every twelve seconds. Selecting one brings it onto the centre line and sends a ripple through its neighbours. Drag one horizontally to select a task and turn its ring. Release to snap the recordings into alignment. The blue drawing on the right is a stylized view of the same footage. Selecting a moment holds it for a few seconds before rotation resumes. **Pause** holds the current view. With reduced motion enabled, select **Rotate** to start it. Select a row for a larger preview on desktop, hover over a moment, or click the front tile to open the video at that time. On a keyboard, use left and right to change the moment and up and down to select a task. On a phone, tap a ring or use the task selector.

Open **Filters** to search or combine arm count, end effector and object type. Arm count describes the robot station. The object tag refers to what the robot manipulates. For instance, the towel is deformable, while the bed in the room cleanup scene is part of the setting. Searching also matches the robot model or task ID.

[![Ten rings of recorded task footage in the Real2Sim gallery](docs/gallery.png)](https://openrsi.foundation/robotics/?v=0.9.0#gallery)

**View scores** takes you to the selected task in Run explorer. G518 appears once in the gallery and has two separate runs. Use the archive menu to compare them. Table reset (AGI-TABLE) appears as Robot response in its run because only motion response was measured.

## A short tour

1. Select **Watch replay** to compare the Work recording and a candidate simulation from the lift at 8.20 seconds. Seek back to watch from the beginning. The view selector starts on **Side by side**. Drag the divider in **Wipe**, or use **Blend** to vary the opacity of the simulated view. The two video pairs are historical examples without linked scores.
2. Choose a task in **Run explorer**. Use **Play curve** to walk through submissions, or focus the chart and use the arrow keys. The orange marker identifies the first round to reach the best positive score. On wide screens, miniature traces show valid submissions on the same 0–1 scale, with gaps for missing scores. Toggle a legend entry to isolate a series. Open **Submission log** for exact round status.
3. Use the date menu to switch from the six-task December 19 archive to the five-task December 27 P8 run. The CSV button exports all rows in the selected archive. Missing values remain empty. A physical log from a failed submission never enters the best score.
4. Scroll to **Replay studio** to compare the handoff and ball maze. The diamonds on the time ruler jump to bookmarked frames. On desktop, hover over the timeline to preview a corresponding pair of sampled frames. The preview time belongs to the sample. Seeking still uses the full recording. With the ruler focused, use the arrow keys to step one frame in a paired recording, or Shift and an arrow key to move one second. Frame numbers start at zero. Image overlays are visual aids only. The sound control enables optional interface cues. Media playback stays muted.

The other tracks contain a searchable 29-task RUA Static archive, two RUA Dynamic pilots and nine environment-generation courses. Each keeps its own protocol and scale.

## Run or build

Use Node.js 22.12+ and npm. The browser checks use installed Google Chrome via Playwright Core.

```sh
npm ci
npm run dev
npm run build
npm run check
npm run check:motion
npm run check:gallery
```

- `dist/index.html` is the static web entry. Serve it with the adjacent assets.
- `dist/OpenRSI.html` opens locally with its adjacent media directory.
- `dist/OpenRSI-Robotics.html` is the self-contained download. It loads embedded media on demand and includes third-party notices.
- `URL=http://127.0.0.1:5173/ npm run check` exercises the web version while the development server is running.

The frontend is read-only. It has no backend, API keys, analytics or simulator dependency. Assets load relative to the page, including under a subpath. Artwork in each header is illustrative.

## Updating the preview

Keep batches separate when the verifier or agent changes. Add an archive under `src/data` and register it in `src/archive.ts`. Each task has an ordered list of rounds. Only valid scores contribute to a best-so-far curve. Keep failed submissions in order with null scores. Add licensed Work posters and videos under `public/media`, with one filename stem per task ID. Pair a reconstruction only when its recording and timing have been checked. Update the documentation, browser checks and credits with the new cohort.

For a new batch, add the archive key to `scripts/gallery-posters.mjs` and the hardware and object labels to `src/catalog.ts`. Run `node scripts/gallery-posters.mjs` with FFmpeg and ffprobe installed to extract the ten midpoint thumbnails from each public Work clip and record its duration. Use `node scripts/replay-posters.mjs` to refresh the matched preview frames for the two replay pairs. Review the gallery checks if the task count changes.

This repository contains noncommercial and share-alike source material. Check the terms for each asset before reuse. The dataset contains no private Dev recordings. See [SOURCES.md](SOURCES.md) for measurement boundaries and attribution.

## Publishing

The public site lives at [openrsi.foundation/robotics](https://openrsi.foundation/robotics/?v=0.9.0). Its [Pages repository](https://github.com/OpenRSI-Foundation/robotics) contains the web distribution. The source, offline build workflow and archive notes live here.

After reviewing content and pushing main, a maintainer with write access to the Pages repository can run `npm run deploy:pages`. This builds and checks the viewer, then pushes an allowlisted static site to the Pages repository. The offline HTML downloads and the source checkout stay out of the web distribution. Verify the live URL after the Pages build with `URL=https://openrsi.foundation/robotics/ npm run check`.
