// Renderer for the glow reels: --reel=<folder>.
//   node render.mjs --sheet=1,2.5,4 [--cols=4] [--w=360] --out=out/sheet.jpg   contact sheet at video times
//   node render.mjs --frames [--workers=4]                                      all frames → out/frames/*.jpg (resumable)
//   node render.mjs --encode                                                     frames + <reel>/mix.wav → <reel>/<reel>-5x7.mp4
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const args = Object.fromEntries(process.argv.slice(2).map(a => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const FPS = 30, W = 1080, H = 1512;
const DURATION = JSON.parse(fs.readFileSync(path.join(ROOT, args.reel || 'motivation', 'meta.json'))).duration;
const REEL = args.reel || 'motivation';
const OUT = path.join(ROOT, REEL, 'out');
fs.mkdirSync(OUT, { recursive: true });

function serve() {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.json': 'application/json' };
  const srv = http.createServer((req, res) => {
    const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
    if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' });
    fs.createReadStream(p).pipe(res);
  });
  return new Promise(r => srv.listen(0, () => r(srv)));
}

async function openPage(browser, port) {
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  page.on('pageerror', e => console.error('page error:', e.message));
  await page.goto(`http://localhost:${port}/index.html?render=1&reel=${REEL}`);
  await page.waitForFunction(() => window.READY === true, null, { timeout: 30000 });
  fs.writeFileSync(path.join(ROOT, REEL, 'cues.json'), JSON.stringify(await page.evaluate(() => window.CUE_LIST)));
  return page;
}
const grab = (page, t, q = .95) => page.evaluate(([t, q]) => { drawFrame(t); return document.getElementById('c').toDataURL('image/jpeg', q).split(',')[1]; }, [t, q]);

const srv = await serve();
const port = srv.address().port;
const browser = await chromium.launch({ args: ['--no-sandbox'] });

if (args.sheet) {
  const times = String(args.sheet).split(',').map(Number);
  const cols = +(args.cols || Math.min(4, times.length)), w = +(args.w || 360);
  const page = await openPage(browser, port);
  const tmp = fs.mkdtempSync(path.join(OUT, 'sheet-'));
  for (let i = 0; i < times.length; i++) fs.writeFileSync(path.join(tmp, `${String(i).padStart(3, '0')}.jpg`), Buffer.from(await grab(page, times[i]), 'base64'));
  const out = args.out || path.join(OUT, 'sheet.jpg');
  const rows = Math.ceil(times.length / cols);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(tmp, '%03d.jpg'), '-vf', `scale=${w}:-1,tile=${cols}x${rows}:padding=4:color=0x333333`, '-frames:v', '1', out]);
  fs.rmSync(tmp, { recursive: true });
  console.log('sheet →', out);
}

if (args.frames) {
  const dir = path.join(OUT, 'frames'); fs.mkdirSync(dir, { recursive: true });
  const N = Math.round(DURATION * FPS);
  const todo = [];
  for (let f = 0; f < N; f++) if (!fs.existsSync(path.join(dir, `${String(f).padStart(5, '0')}.jpg`))) todo.push(f);
  const workers = +(args.workers || 4);
  let next = 0, done = 0; const t0 = Date.now();
  await Promise.all(Array.from({ length: workers }, async () => {
    const page = await openPage(browser, port);
    while (next < todo.length) {
      const f = todo[next++];
      const b64 = await grab(page, f / FPS, .96);
      fs.writeFileSync(path.join(dir, `${String(f).padStart(5, '0')}.jpg`), Buffer.from(b64, 'base64'));
      if (++done % 150 === 0) console.log(`${done}/${todo.length} frames, ${((Date.now() - t0) / done).toFixed(0)} ms/frame`);
    }
  }));
  console.log(`frames done: ${done} rendered`);
}

await browser.close(); srv.close();

if (args.encode) {
  const out = args.out || path.join(ROOT, REEL, `${REEL}-5x7.mp4`);
  const audio = path.join(ROOT, REEL, 'mix.wav');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', path.join(OUT, 'frames', '%05d.jpg'),
    ...(fs.existsSync(audio) ? ['-i', audio] : []),
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '22', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-movflags', '+faststart',
    ...(fs.existsSync(audio) ? ['-c:a', 'aac', '-b:a', '256k', '-shortest'] : []), out], { stdio: 'inherit' });
  console.log('video →', out);
}
