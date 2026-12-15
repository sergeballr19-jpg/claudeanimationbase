import { Config } from '@remotion/cli/config';
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setCodec('h264');
Config.setCrf(16);
Config.setChromiumOpenGlRenderer('angle');
// In the cloud container the pre-installed Chromium is used; elsewhere Remotion fetches its own.
import { existsSync } from 'node:fs';
const LOCAL_CHROME = '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
if (existsSync(LOCAL_CHROME)) Config.setBrowserExecutable(LOCAL_CHROME);
