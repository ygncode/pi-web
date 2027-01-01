#!/usr/bin/env node
// Takes the pictures and videos of the docs. See README.md in this folder.
//
//   node scripts/docs-media/capture.mjs --binary ./pi-web [--themes dark,light] [--only session,run]
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { lastFrame, picturePage, prepareFont, toAnimatedWebp, toGrid, toMp4, toPng, toWebp, videoPage } from './browser.mjs';
import { prepareComputers, startComputers } from './demo-computers.mjs';
import { MACHINE_PICTURES, PICTURES } from './pictures.mjs';
import { VIDEOS } from './videos.mjs';

const { values: options } = parseArgs({
  options: {
    binary: { type: 'string', default: 'pi-web' },
    out: { type: 'string', default: join(import.meta.dirname, '../../user-docs/assets/media') },
    themes: { type: 'string', default: 'dark,light,nord,dracula' },
    only: { type: 'string' },
  },
});
const binary = resolve(options.binary);
const out = resolve(options.out);
const only = options.only?.split(',');
const wanted = (all) => Object.entries(all).filter(([name]) => !only || only.includes(name));
const sizesFile = join(out, 'sizes.json');

const SETTINGS = {
  'pi-web:v1:cat:enabled': 'false',
  'pi-web:v1:greetings:enabled': 'false',
  'pi-web:v1:auto-title:enabled': 'false',
};
const SCHEDULES = [
  { name: 'Morning brief', cronExpr: '0 7 * * 1-5', projectPath: '/home/alex/assistant', instructions: 'Read calendar.md and tasks.md. Tell me what matters today, in five lines.' },
  { name: 'Check for outdated packages', cronExpr: '30 9 * * 1', projectPath: '/home/alex/code/trail-map', instructions: 'List outdated packages, and say which updates are risky.' },
  { name: 'Tidy the shopping list', cronExpr: '0 17 * * 5', projectPath: '/home/alex/code/recipe-box', instructions: 'Remove what was bought, group the rest by aisle.' },
];

mkdirSync(out, { recursive: true });
const sizes = existsSync(sizesFile) ? JSON.parse(readFileSync(sizesFile, 'utf8')) : {};
const work = mkdtempSync(join(tmpdir(), 'pi-web-docs-media-'));

async function start(theme) {
  const computers = await startComputers(binary, tls);
  await computers.api('/api/settings', { settings: { ...SETTINGS, 'pi-web-theme': theme } });
  return computers;
}

async function takePictures(computers, theme, pictures) {
  for (const [name, { show, ...screen }] of pictures) {
    const { page, close } = await picturePage(computers, screen);
    try {
      const clip = await show(page, computers);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(500);
      const png = join(work, `${name}.png`);
      const area = (clip ?? { width: screen.width, height: screen.height });
      await page.screenshot({ path: png, ...(clip && { clip }) });
      toWebp(png, join(out, `${name}-${theme}.webp`));
      sizes[name] = { width: Math.round(area.width), height: Math.round(area.height) };
      console.log(`${theme} ${name}`);
    } catch (error) {
      await page.screenshot({ path: join(tmpdir(), `docs-media-failed-${name}.png`) });
      throw new Error(`${theme} ${name}: ${error.message}`, { cause: error });
    } finally {
      await close();
    }
  }
}

async function recordVideo(theme, name, { open, play, withHomelab, ...screen }) {
  const computers = await start(theme);
  const video = await videoPage(computers, screen);
  try {
    if (withHomelab) await computers.addHomelab();
    await open(video.page, computers);
    await video.page.waitForTimeout(800);
    await video.start();
    await play(video.page);
    const { list, remove } = await video.finish();
    const mp4 = join(out, `${name}-${theme}.mp4`);
    toMp4(list, mp4, screen.isPhone ? 780 : 1600);
    remove();
    const png = join(work, `${name}-poster.png`);
    lastFrame(mp4, png);
    toWebp(png, join(out, `${name}-poster-${theme}.webp`), 70);
    sizes[`${name}-poster`] = { width: screen.width, height: screen.height };
    if (name === 'run' && ['dark', 'light'].includes(theme)) toAnimatedWebp(mp4, join(out, `${name}-readme-${theme}.webp`), 1000);
    console.log(`${theme} ${name} (video)`);
  } catch (error) {
    await video.page.screenshot({ path: join(tmpdir(), `docs-media-failed-${name}.png`) }).catch(() => {});
    throw new Error(`${theme} ${name}: ${error.message}`, { cause: error });
  } finally {
    await video.close();
    computers.stop();
  }
}

await prepareFont();
const { tls, dispose } = prepareComputers();
try {
  for (const theme of options.themes.split(',')) {
    const pictures = wanted(PICTURES);
    const machinePictures = wanted(MACHINE_PICTURES);
    if (pictures.length + machinePictures.length) {
      const computers = await start(theme);
      try {
        for (const schedule of SCHEDULES)
          await computers.api('/api/schedules', { ...schedule, timezone: 'Europe/Berlin', enabled: true });
        await takePictures(computers, theme, pictures);
        if (machinePictures.length) await computers.addHomelab();
        await takePictures(computers, theme, machinePictures);
      } finally {
        computers.stop();
      }
    }
    for (const [name, video] of wanted(VIDEOS)) await recordVideo(theme, name, video);
  }
  // All four themes in one picture. It is the same for every theme of the website.
  const sessions = ['dark', 'light', 'nord', 'dracula'].map((theme) => join(out, `session-${theme}.webp`));
  if ((!only || only.includes('themes')) && sessions.every((picture) => existsSync(picture))) {
    for (const theme of options.themes.split(',')) toGrid(sessions, join(out, `themes-${theme}.webp`), 2000);
    sizes.themes = { width: sizes.session.width, height: sizes.session.height };
  }
  // The translated guides show these two by name.
  const assets = join(out, '..');
  const picture = (name) => join(out, `${name}-dark.webp`);
  if (!only) {
    toPng([picture('session')], join(assets, 'pi-web-desktop-screenshot.png'), 1600);
    toPng(['phone', 'phone-steps', 'phone-projects'].map(picture), join(assets, 'pi-web-mobile-screenshot.png'), 1600);
  }
} finally {
  dispose();
  rmSync(work, { recursive: true, force: true });
  writeFileSync(sizesFile, JSON.stringify(Object.fromEntries(Object.entries(sizes).sort()), null, 2) + '\n');
}
