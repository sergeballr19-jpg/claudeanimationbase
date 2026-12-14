# Project rules

- **Default video format: 5:7 portrait, 1000 × 1400 px.** Use it for every new video unless the user names another size.
  Lay out every scene, character, background, animation and caption for this frame: nothing cut off, nothing distorted,
  no black bars inside the video. Details: "Format" in ANIMATION_GUIDE.md; size comes from `PROJECT` in `src/config.js`.
- Videos built as a single code-drawn HTML page live in `videos/<name>/` and render with `node videos/canvas-render.mjs <page.html> <out.mp4>`
  (canvas must be 1000 × 1400 there too).
