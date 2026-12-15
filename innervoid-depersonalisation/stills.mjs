import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
const B = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const times = process.argv.slice(2).map(Number);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id: 'Main', browserExecutable: B});
for (const t of times) {
  await renderStill({composition, serveUrl, output: `out/stills/s_${t}.png`, frame: Math.round(t * 30), scale: 0.4, browserExecutable: B, logLevel: 'error'});
}
console.log('done');
