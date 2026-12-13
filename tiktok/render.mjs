// render.mjs: headless render of index.html → MP4 (1080x1920, 30 fps) with the mixed soundtrack.
//   node render.mjs --sheet=0.5,3,6 [--out=out/sheet.jpg]   contact sheet of chosen times (checks)
//   node render.mjs [--range=0:10] [--fps=30] --out=out/tiktok.mp4
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
// Playwright: local install, else the global one
const req = createRequire(import.meta.url);
let pw; try { pw = req('playwright'); } catch { pw = req(execSync('npm root -g').toString().trim() + '/playwright'); }
const { chromium } = pw;
const args = Object.fromEntries(process.argv.slice(2).map(a => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const here = dirname(new URL(import.meta.url).pathname);
writeFileSync(`${here}/src/timeline.js`, 'window.TL = ' + readFileSync(`${here}/src/timeline.json`, 'utf8') + ';\n');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
page.on('pageerror', e => { console.error('PAGE ERROR', e.message); process.exit(1); });
await page.goto(pathToFileURL(resolve(here, 'index.html')).href);
await page.evaluate(() => window.ready);
const grab = async (t, q = .92) => Buffer.from((await page.evaluate(([t, q]) => { renderAt(t); return document.getElementById('c').toDataURL('image/jpeg', q); }, [t, q])).split(',')[1], 'base64');
const run = (cmd, a, input) => new Promise((ok, bad) => { const p = spawn(cmd, a, { stdio: [input ? 'pipe' : 'ignore', 'inherit', 'inherit'] }); p.on('close', c => c ? bad(new Error(cmd + ' ' + c)) : ok()); if (input) input(p.stdin); });
if (args.sheet) {
  const ts = String(args.sheet).split(',').map(Number), outp = args.out || 'out/sheet.jpg', dir = `${here}/out/tmp`; mkdirSync(dir, { recursive: true });
  for (const [i, t] of ts.entries()) writeFileSync(`${dir}/s${String(i).padStart(3, '0')}.jpg`, await grab(t, .85));
  const cols = +(args.cols || Math.min(ts.length, 6)), rows = Math.ceil(ts.length / cols);
  await run('ffmpeg', ['-v', 'error', '-y', '-i', `${dir}/s%03d.jpg`, '-vf', `scale=${args.w || 360}:-1,tile=${cols}x${rows}:padding=6`, '-frames:v', '1', outp]);
  console.log('wrote ' + outp);
} else {
  const fps = +(args.fps || 30), [a, b] = args.range ? String(args.range).split(':').map(Number) : [0, await page.evaluate(() => DURATION)];
  const outp = args.out || 'out/tiktok.mp4', audio = args.audio ?? `${here}/audio/mix.wav`; mkdirSync(dirname(resolve(outp)), { recursive: true });
  const n = Math.round((b - a) * fps);
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
    ...(audio ? ['-ss', String(a), '-i', audio, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '192k', '-shortest'] : []),
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', outp], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = 0; f < n; f++) { const buf = await grab(a + f / fps); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 150 === 0) console.log(`frame ${f}/${n}  ${((Date.now() - t0) / 1000).toFixed(0)}s`); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log('wrote ' + outp);
}
await browser.close();
