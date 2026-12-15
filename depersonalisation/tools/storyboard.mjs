// node tools/storyboard.mjs OUTDIR  -> one still per shot (at ~60% of the shot) + shots.json
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..'), out = process.argv[2]; mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--font-render-hinting=none'] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
const errors = []; page.on('pageerror', e => errors.push(e.message));
await page.goto('file://' + join(root, 'index.html') + '?render'); await page.evaluate(() => document.fonts.ready);
const shots = await page.evaluate(() => SCENES.map((s, i) => { const t1 = i + 1 < SCENES.length ? SCENES[i + 1].t0 : DURATION; const at = s.at != null ? s.at : s.t0 + (t1 - s.t0) * .62; return { i: i + 1, t0: +s.t0.toFixed(2), t1: +t1.toFixed(2), at: +at.toFixed(2), sfx: s.sfx || '' }; }));
for (const s of shots) {
  const b64 = await page.evaluate(f => { draw(f); return document.querySelector('canvas').toDataURL('image/jpeg', .9).split(',')[1]; }, Math.round(s.at * 60));
  writeFileSync(join(out, `shot${String(s.i).padStart(2, '0')}.jpg`), Buffer.from(b64, 'base64'));
}
writeFileSync(join(out, 'shots.json'), JSON.stringify(shots, null, 1));
console.log(shots.length, 'shots'); if (errors.length) console.warn('PAGE ERRORS', [...new Set(errors)]);
await browser.close();
