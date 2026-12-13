// node tools/render.mjs out.mp4                 full render, voice muxed in
// node tools/render.mjs shot --stills 1.2,5.5    stills at seconds
// node tools/render.mjs sheet.jpg --sheet 2      contact sheet every N seconds
import { createRequire } from 'node:module';
import { spawn, execFileSync } from 'node:child_process';
import { writeFileSync, mkdtempSync, rmSync, renameSync } from 'node:fs';
import { resolve, join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2), out = args[0];
const opt = n => { const i = args.indexOf(n); return i < 0 ? undefined : args[i + 1]; };
const browser = await chromium.launch({ args: ['--font-render-hinting=none'] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
const errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => m.type() === 'error' && errors.push(m.text()));
await page.goto('file://' + join(root, 'index.html') + '?render');
await page.evaluate(() => document.fonts.ready);
const info = await page.evaluate(() => ({ FRAMES, FPS }));
const grab = (f, q = .94) => page.evaluate(([f, q]) => { draw(f); return document.querySelector('canvas').toDataURL('image/jpeg', q).split(',')[1]; }, [f, q]).then(b => Buffer.from(b, 'base64'));
const stamp = (f) => page.evaluate(f => { draw(f); const s = document.querySelector('canvas'), c = document.createElement('canvas'); c.width = 960; c.height = 540; const x = c.getContext('2d'); x.drawImage(s, 0, 0, 960, 540); x.fillStyle = 'rgba(0,0,0,.7)'; x.fillRect(0, 0, 150, 50); x.fillStyle = '#fff'; x.font = '700 30px monospace'; x.fillText((f / FPS).toFixed(2), 10, 36); return c.toDataURL('image/jpeg', .85).split(',')[1]; }, f).then(b => Buffer.from(b, 'base64'));
if (opt('--stills')) {
  for (const s of opt('--stills').split(',')) { const f = Math.round(parseFloat(s) * info.FPS), file = `${out}-${s}.jpg`; writeFileSync(file, await grab(f)); console.log(file); }
} else if (opt('--sheet')) {
  const every = parseFloat(opt('--sheet')), from = parseFloat(opt('--from') || 0), to = parseFloat(opt('--to') || 1e9);
  const dir = mkdtempSync(join(tmpdir(), 'sheet-')); let n = 0;
  for (let t = from + every / 2; t * info.FPS < info.FRAMES && t < to; t += every) writeFileSync(join(dir, `f${String(n++).padStart(4, '0')}.jpg`), await stamp(Math.round(t * info.FPS)));
  const cols = Math.min(6, n), rows = Math.ceil(n / cols);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', join(dir, 'f%04d.jpg'), '-vf', `scale=480:-2,tile=${cols}x${rows}`, '-frames:v', '1', out]);
  rmSync(dir, { recursive: true }); console.log(`sheet ${n} frames -> ${out}`);
} else {
  const silent = out.replace(/\.mp4$/, '') + '.silent.mp4';
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(info.FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', silent], { stdio: ['pipe', 'inherit', 'inherit'] });
  const closed = new Promise(r => ff.on('close', r));
  const t0 = Date.now();
  for (let f = 0; f < info.FRAMES; f++) {
    if (!ff.stdin.write(await grab(f, .95))) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 300 === 0) console.log(`frame ${f}/${info.FRAMES}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end(); await closed;
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', silent, '-i', join(root, 'audio/voice.wav'), '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-shortest', '-movflags', '+faststart', out]);
  rmSync(silent); console.log('done ->', out);
}
if (errors.length) console.warn('PAGE ERRORS:', [...new Set(errors)].slice(0, 10));
await browser.close();
