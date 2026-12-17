// Render a contact sheet of stills: node tools/stills.mjs 10,40,70 out/sheet.png
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
import fs from "node:fs";
import { execFileSync } from "node:child_process";

const frames = (process.argv[2] || "0").split(",").map(Number);
const out = process.argv[3] || "out/sheet.png";
const scale = Number(process.argv[4] || 0.3);
const serveUrl = process.env.BUNDLE || (await bundle({ entryPoint: path.resolve("src/index.ts") }));
const browserExecutable = "/opt/pw-browsers/chromium";
const composition = await selectComposition({ serveUrl, id: "HimalyAd", browserExecutable });
fs.mkdirSync("out/stills", { recursive: true });
const files = [];
for (const frame of frames) {
  const file = `out/stills/f${String(frame).padStart(4, "0")}.png`;
  await renderStill({ composition, serveUrl, output: file, frame, browserExecutable, scale });
  files.push(file);
}
const cols = Math.min(files.length, 6);
const args = [];
files.forEach((f) => args.push("-i", f));
const rows = Math.ceil(files.length / cols);
const layout = files.map((_, i) => `${(i % cols) ? Array.from({ length: i % cols }).map((_, k) => `w${k}`).join("+") : "0"}_${Math.floor(i / cols) ? Array.from({ length: Math.floor(i / cols) }).map((_, k) => `h${k}`).join("+") : "0"}`).join("|");
execFileSync("ffmpeg", ["-v", "error", "-y", ...args, "-filter_complex", `${files.map((_, i) => `[${i}:v]`).join("")}xstack=inputs=${files.length}:layout=${layout}:fill=black`, out]);
console.log(out);
