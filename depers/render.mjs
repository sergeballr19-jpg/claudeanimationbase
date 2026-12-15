// node depers/render.mjs --sheet=0,30,60   -> stills to depers/out/sheet_*.jpg
// node depers/render.mjs                    -> depers/out/video_silent.mp4 (900 frames)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, 'out'); mkdirSync(out, { recursive: true });
const arg = k => process.argv.find(a => a.startsWith(`--${k}=`))?.split('=')[1];
const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
page.on('console', m => console.log('[page]', m.text()));
page.on('pageerror', e => console.log('[err]', e.message));
await page.goto('file://' + path.join(here, 'index.html'));
await page.evaluate(() => window.ready);
const grab = async f => {
  const b64 = await page.evaluate(f => { window.renderFrame(f); return document.getElementById('c').toDataURL('image/jpeg', 0.93).slice(23); }, f);
  return Buffer.from(b64, 'base64');
};
const sheet = arg('sheet');
if (sheet) {
  for (const f of sheet.split(',').map(Number)) writeFileSync(path.join(out, `s_${String(f).padStart(4, '0')}.jpg`), await grab(f));
} else {
  const N = Number(arg('frames') || 900);
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '30', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', path.join(out, 'video_silent.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = 0; f < N; f++) {
    const buf = await grab(f);
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 100 === 0) console.log('frame', f, ((Date.now() - t0) / 1000).toFixed(1) + 's');
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
}
await browser.close();
