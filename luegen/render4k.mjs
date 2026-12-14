#!/usr/bin/env node
// Parallel renderer: N browser pages each render a contiguous frame range of film.html into its own
// H.264 segment; the segments are joined losslessly. Also renders the Web Audio score offline.
//   node render4k.mjs --scale=2 --workers=4 --out=out/video_silent.mp4 [--from=0 --to=4380] [--score=out/score.wav]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { spawn, execFileSync } from 'node:child_process';
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';

const arg = (k, d) => { const a = process.argv.find(x => x.startsWith(`--${k}=`)); return a ? a.split('=')[1] : d; };
const scale = +arg('scale', 2), workers = +arg('workers', 4), out = resolve(arg('out', 'out/video_silent.mp4'));
const page = resolve('film.html');
mkdirSync(dirname(out), { recursive: true });
const segDir = join(dirname(out), 'segs'); mkdirSync(segDir, { recursive: true });

const browser = await chromium.launch({ args: ['--disable-gpu-vsync', '--force-color-profile=srgb'] });
async function open(sc) {
  const p = await browser.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(`file://${page}?render&scale=${sc}${process.argv.includes('--nomusic') ? '&nomusic' : ''}`); await p.evaluate(() => window.ready);
  if (errs.length) throw new Error(errs.join('\n'));
  return p;
}

const scorePath = arg('score');
if (scorePath) {
  const p = await open(1);
  const b64 = await p.evaluate(async () => {
    const SR = 48000, secs = 30, ac = new OfflineAudioContext(2, SR * secs, SR); window.SCORE(ac);
    const buf = await ac.startRendering(), n = buf.length, L = buf.getChannelData(0), R = buf.getChannelData(1);
    const dv = new DataView(new ArrayBuffer(44 + n * 8)); const w = (o, s) => [...s].forEach((c, i) => dv.setUint8(o + i, c.charCodeAt(0)));
    w(0, 'RIFF'); dv.setUint32(4, 36 + n * 8, true); w(8, 'WAVEfmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 3, true); dv.setUint16(22, 2, true);
    dv.setUint32(24, SR, true); dv.setUint32(28, SR * 8, true); dv.setUint16(32, 8, true); dv.setUint16(34, 32, true); w(36, 'data'); dv.setUint32(40, n * 8, true);
    for (let i = 0; i < n; i++) { dv.setFloat32(44 + i * 8, L[i], true); dv.setFloat32(48 + i * 8, R[i], true); }
    const bytes = new Uint8Array(dv.buffer); let bin = ''; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); return btoa(bin);
  });
  writeFileSync(resolve(scorePath), Buffer.from(b64, 'base64')); console.log('score ->', scorePath);
  await p.close();
  if (process.argv.includes('--score-only')) { await browser.close(); process.exit(0); }
}

const info = await (await open(1)).evaluate(() => ({ FRAMES: window.FRAMES, FPS: window.FPS }));
const from = +arg('from', 0), to = +arg('to', info.FRAMES), per = Math.ceil((to - from) / workers);
const t0 = Date.now();
async function work(i) {
  const a = from + i * per, b = Math.min(to, a + per); if (a >= b) return null;
  const seg = join(segDir, `seg${String(i).padStart(2, '0')}.mp4`);
  const p = await open(scale);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(info.FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', '-x264-params', 'threads=2', '-r', String(info.FPS), seg], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise(r => ff.on('close', r));
  for (let f = a; f < b; f++) {
    const b64 = await p.evaluate(f => { window.draw(f); return document.querySelector('canvas').toDataURL('image/jpeg', .95).split(',')[1]; }, f);
    if (!ff.stdin.write(Buffer.from(b64, 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
    if ((f - a) % 120 === 0) console.log(`w${i}: ${f - a}/${b - a}  (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  }
  ff.stdin.end(); await done; await p.close(); return seg;
}
const segs = (await Promise.all([...Array(workers).keys()].map(work))).filter(Boolean);
await browser.close();
const list = join(segDir, 'list.txt'); writeFileSync(list, segs.map(s => `file '${s}'`).join('\n'));
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', out]);
console.log(`rendered frames ${from}-${to} at scale ${scale} in ${((Date.now() - t0) / 1000).toFixed(0)} s -> ${out}`);
