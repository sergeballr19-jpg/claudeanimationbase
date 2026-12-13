---
name: clawd-animation
description: >-
  Makes short hand-painted 2D cartoon animations (p5.js + p5.brush, boiling ink lines, watercolour
  washes) starring Clawd, the orange Claude mascot, or any character the user designs, and renders
  them to MP4 with headless Chrome. Storyboard first, then shot by shot with contact sheets to check
  the work. Use when the user asks for an animation, cartoon, animated clip, music video or
  "Clawd video". For a vertical TikTok/Reels version of the finished MP4 use ffmpeg-skill
  (export.py --preset tiktok) afterwards.
---

# clawd-animation

The kit (engine, character, renderer and the full rulebook) lives in one folder, `KIT`:

```bash
KIT=""
for d in "$(git rev-parse --show-toplevel 2>/dev/null)" \
         /mnt/skills/user/clawd-animation/kit "$HOME/.claude/skills/clawd-animation/kit"; do
  [ -n "$d" ] && [ -f "$d/ANIMATION_GUIDE.md" ] && [ -f "$d/render.mjs" ] && KIT="$d" && break
done
echo "KIT=$KIT"
```
If `KIT` is read-only (claude.ai: `/mnt/skills/...`), copy it once: `cp -r "$KIT" /tmp/clawd && KIT=/tmp/clawd`.

## Workflow

1. **Read `$KIT/ANIMATION_GUIDE.md` completely before drawing anything.** It holds the rules
   (handmade, alive, one piece, no text, transitions, timing for the viewer) and the whole API.
   Look at `$KIT/docs/emotions.jpg` and `$KIT/docs/views.jpg` (the model sheets).
2. Give the user a short storyboard (shots, durations, the event in each shot) before coding,
   unless they asked you to just go.
3. Write the video in `$KIT/src/scenes/` (see `demo.js`) and set the length in `$KIT/src/config.js`.
4. Install once per session: `cd "$KIT" && npm ci --no-audit --no-fund`.
   Needs Node.js 18+, ffmpeg and Chrome/Chromium (found automatically, also Playwright's Chromium;
   otherwise `--chrome=<path>` or `CHROME_PATH`).
5. Check your work with contact sheets and look at them (Read tool):
   `node render.mjs --sheet=0.5,1,1.5,2 --out=out/check/a.jpg`, motion with `--strip=2.0:2.5`.
6. Render: `node render.mjs --clip --out=out/video.mp4`. Faster on several cores:
   `node render.mjs --frames --workers=4` then `node render.mjs --encode --out=out/video.mp4`.

## Speed and the GPU (tell the user the expected time before a long render)

- No GPU (cloud sandboxes, claude.ai, most laptops): add `--soft-gl`. Measured in a 4-core cloud
  container: about 10 s per frame with watercolour fills, so an 11 s video at 24 fps takes
  ~45 min on one worker. For quick results, avoid p5.brush watercolour `fill` (use flat `wash`),
  shorten the video, or render `--range=0:4` previews first.
- NVIDIA GPU on headless Linux: `--gpu-angle=gl-egl` (or `vulkan`); `node gpu_probe.mjs <chrome>`
  shows which renderer the flags get.
- Long tool calls can time out on claude.ai. Use `--frames` (resumable) in several calls.

## TikTok / Reels / Shorts

The kit renders 1920x1080 (16:9). For a 9:16 upload run the finished MP4 through ffmpeg-skill:
`python3 <ffmpeg-skill>/scripts/export.py out/video.mp4 --preset tiktok --fit pad --pad-fill blur -o out/video_tiktok.mp4`
(or design the scene so the action stays in the centre and use `--fit crop`).

## Output on claude.ai

Copy finished files to `/mnt/user-data/outputs/` so the user can download them, and say plainly if
the render did not finish; never describe frames you did not render and look at.
