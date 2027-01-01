// Browsers for pictures and for videos. Playwright comes from e2e/.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';
import { TOKEN } from './demo-computers.mjs';

const { chromium } = createRequire(join(import.meta.dirname, '../../e2e/'))('@playwright/test');

// Source Code Pro is in pi-web's own font stack. With it the pictures look the
// same on every computer that runs this script.
const FONT_URL = 'https://github.com/google/fonts/raw/main/ofl/sourcecodepro/SourceCodePro%5Bwght%5D.ttf';
const cache = join(homedir(), '.cache/pi-web-docs-media');

export async function prepareFont() {
  const font = join(cache, 'fonts/SourceCodePro.ttf');
  if (!existsSync(font)) {
    mkdirSync(join(cache, 'fonts'), { recursive: true });
    const response = await fetch(FONT_URL);
    if (!response.ok) throw new Error(`${FONT_URL}: ${response.status}`);
    writeFileSync(font, Buffer.from(await response.arrayBuffer()));
  }
  writeFileSync(
    join(cache, 'fonts.conf'),
    `<fontconfig><include>/etc/fonts/fonts.conf</include><dir>${join(cache, 'fonts')}</dir>
      <match><test name="family"><string>ui-monospace</string></test>
      <edit name="family" mode="assign" binding="strong"><string>Source Code Pro</string></edit></match></fontconfig>`,
  );
}

const env = { ...process.env, FONTCONFIG_FILE: join(cache, 'fonts.conf') };

// A time zone in which it is afternoon now, so that no picture says 3 AM.
function afternoon() {
  const offset = ((15 - new Date().getUTCHours() + 36) % 24) - 12;
  return offset === 0 ? 'UTC' : `Etc/GMT${offset > 0 ? '-' : '+'}${Math.abs(offset)}`;
}


// What a person would have set up: no cat, and only the panels a picture is about.
function setUpPage({ steps, tab }) {
  localStorage.setItem('pi-web:v1:cat:enabled', 'false');
  localStorage.setItem('pi-web:v1:right-sidebar-collapsed', String(!steps));
  localStorage.setItem('pi-web:v1:left-sidebar-tab', tab);
}

async function prepare(context, computers, { steps = false, tab = 'projects' }) {
  await context.addCookies([{ name: 'pi_token', value: TOKEN, url: computers.baseURL }]);
  await context.addInitScript(setUpPage, { steps, tab });
}

export async function picturePage(computers, { width, height, isPhone = false, timezoneId = afternoon(), ...setup }) {
  const browser = await chromium.launch({ env });
  const context = await browser.newContext({
    locale: 'en-US',
    timezoneId,
    baseURL: computers.baseURL,
    viewport: { width, height },
    deviceScaleFactor: 2,
    isMobile: isPhone,
    hasTouch: isPhone,
    reducedMotion: 'reduce',
  });
  await prepare(context, computers, setup);
  return { page: await context.newPage(), close: () => browser.close() };
}

// Videos have no pointer of their own. This one follows the real mouse events.
function showPointer(isPhone) {
  addEventListener('DOMContentLoaded', () => {
    const pointer = document.createElement('div');
    pointer.style.cssText = isPhone
      ? 'position:fixed;z-index:2147483647;pointer-events:none;width:36px;height:36px;margin:-18px 0 0 -18px;border-radius:50%;background:rgba(150,150,170,.45);opacity:0;transition:opacity .25s'
      : 'position:fixed;z-index:2147483647;pointer-events:none;width:20px;height:20px;left:50%;top:60%;transition:transform .12s;background:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27%3E%3Cpath d=%27M5 3l14 8-6 2-3 6z%27 fill=%27%23fff%27 stroke=%27%23111%27 stroke-width=%271.5%27/%3E%3C/svg%3E")';
    document.documentElement.append(pointer);
    const follow = ({ clientX, clientY }) => Object.assign(pointer.style, { left: `${clientX}px`, top: `${clientY}px` });
    addEventListener('mousemove', follow, true);
    addEventListener('mousedown', (event) => {
      follow(event);
      if (isPhone) pointer.style.opacity = '1';
      else pointer.style.transform = 'scale(.8)';
    }, true);
    addEventListener('mouseup', () => {
      if (isPhone) setTimeout(() => (pointer.style.opacity = '0'), 220);
      else pointer.style.transform = '';
    }, true);
  });
}

/** A page whose screen is recorded at two pixels per point, from start() to finish(). */
export async function videoPage(computers, { width, height, isPhone = false, ...setup }) {
  const browser = await chromium.launch({ env, args: ['--force-device-scale-factor=2', '--hide-scrollbars'] });
  const context = await browser.newContext({
    locale: 'en-US',
    timezoneId: afternoon(),
    baseURL: computers.baseURL,
    viewport: null,
  });
  await prepare(context, computers, setup);
  await context.addInitScript(showPointer, isPhone);
  const page = await context.newPage();
  const devtools = await context.newCDPSession(page);
  const { windowId } = await devtools.send('Browser.getWindowForTarget');
  await devtools.send('Browser.setWindowBounds', { windowId, bounds: { width, height } });

  const folder = mkdtempSync(join(tmpdir(), 'pi-web-docs-video-'));
  const frames = [];
  devtools.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
    const file = join(folder, `${String(frames.length).padStart(5, '0')}.png`);
    writeFileSync(file, Buffer.from(data, 'base64'));
    frames.push({ file, at: metadata.timestamp });
    devtools.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
  });

  return {
    page,
    start: () => devtools.send('Page.startScreencast', { format: 'png' }),
    /** Returns the frames as an ffmpeg concat list. */
    async finish() {
      await devtools.send('Page.stopScreencast');
      const endedAt = Date.now() / 1000;
      await browser.close();
      const list = frames
        .map(({ file, at }, i) => `file '${file}'\nduration ${((frames[i + 1]?.at ?? Math.max(endedAt, at + 0.04)) - at).toFixed(4)}`)
        .join('\n');
      writeFileSync(join(folder, 'frames.txt'), `${list}\nfile '${frames.at(-1).file}'\n`);
      return { list: join(folder, 'frames.txt'), remove: () => rmSync(folder, { recursive: true, force: true }) };
    },
    close: () => browser.close(),
  };
}

const ffmpeg = (...args) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: ['ignore', 'inherit', 'inherit'] });

export const toWebp = (png, out, quality = 82) =>
  ffmpeg('-i', png, '-c:v', 'libwebp', '-quality', String(quality), '-compression_level', '6', '-preset', 'text', out);

/** Four pictures of the same size in two rows. */
export const toGrid = (pictures, out, width) =>
  ffmpeg(...pictures.flatMap((picture) => ['-i', picture]), '-filter_complex',
    `xstack=inputs=4:layout=0_0|w0_0|0_h0|w0_h0,scale=${width}:-2:flags=lanczos`,
    '-c:v', 'libwebp', '-quality', '82', '-compression_level', '6', '-preset', 'text', out);

export const toMp4 = (list, out, width) =>
  ffmpeg('-f', 'concat', '-safe', '0', '-i', list, '-vf', `fps=30,scale=${width}:-2:flags=lanczos,format=yuv420p`,
    '-c:v', 'libx264', '-preset', 'veryslow', '-crf', '27', '-tune', 'animation', '-movflags', '+faststart', '-an', out);

export const lastFrame = (video, out) => ffmpeg('-sseof', '-0.2', '-i', video, '-update', '1', '-frames:v', '1', out);

export const toAnimatedWebp = (video, out, width) =>
  ffmpeg('-i', video, '-vf', `fps=10,scale=${width}:-2:flags=lanczos`, '-c:v', 'libwebp_anim', '-quality', '60',
    '-compression_level', '6', '-loop', '0', out);

/** Phones side by side, or one screen, as a small PNG. */
export const toPng = (inputs, out, width) =>
  ffmpeg(...inputs.flatMap((input) => ['-i', input]), '-filter_complex',
    `${inputs.length > 1 ? `hstack=${inputs.length},` : ''}scale=${width}:-2:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=none`, out);
