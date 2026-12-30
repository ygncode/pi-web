#!/usr/bin/env node
// Opens every page of the built docs site (website/dist) in all sizes and themes and
// fails when one scrolls sideways, or far past its last content, or when the
// navigation bar does not fit, or when a link names a section that does not exist.
//
//   node scripts/check-docs-layout.mjs [--browser webkit] [folder]
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname, join } from 'node:path';
import { parseArgs } from 'node:util';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { browser: { type: 'string', default: 'chromium' } },
});
const playwright = createRequire(join(import.meta.dirname, '../e2e/'))('@playwright/test');
const root = positionals[0] ?? join(import.meta.dirname, '../website/dist');

const MAX_SPACE_AT_END_PX = 64;
const SIZES = [
  [390, 844],
  [768, 1024],
  [820, 1180],
  [960, 600],
  [1180, 820],
  [1418, 906],
  [2560, 1440],
  [1440, 2400],
];
const THEMES = ['dark', 'light', 'nord', 'dracula'];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };

const server = createServer((request, response) => {
  const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname).replace('/pi-web/', '/');
  const file = [path, `${path}.html`, join(path, 'index.html')]
    .map((each) => join(root, each))
    .find((each) => statSync(each, { throwIfNoEntry: false })?.isFile());
  if (!file) return response.writeHead(404).end();
  response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
  response.end(readFileSync(file));
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const site = `http://127.0.0.1:${server.address().port}/pi-web/`;

const pages = readdirSync(root, { recursive: true })
  .filter((file) => file.endsWith('.html') && file !== '404.html')
  .map((file) => file.replace(/(index)?\.html$/, ''));

/** Runs in the page: how far it can be scrolled sideways, and past its last content,
 * and how far the navigation bar reaches out of the window. */
function measure() {
  const { scrollHeight, scrollWidth } = document.documentElement;
  // News posts have both. A hidden one ends at 0.
  const ends = [...document.querySelectorAll('.VPDocFooter, .VPFooter')].map((each) => each.getBoundingClientRect().bottom);
  const spaceAtEnd = scrollHeight - (Math.max(...ends) + scrollY);
  // A window taller than the page shows empty space, but there is nothing to scroll.
  const canScroll = scrollHeight > innerHeight;
  // The bar is fixed, so nothing scrolls when its last button is cut off.
  const lastButton = [...document.querySelectorAll('.VPNavBar .nav-button')].at(-1);
  const cutOff = Math.ceil(lastButton.getBoundingClientRect().right - innerWidth);
  return { cutOff, spaceAtEnd: canScroll ? Math.round(spaceAtEnd) : 0, sideways: scrollWidth - innerWidth };
}

/** Runs in the page: the ids that links can name, and the links of this site that name one. */
function sections() {
  const links = [...document.querySelectorAll('a[href*="#"]')].filter(({ origin, hash }) => origin === location.origin && hash);
  return {
    ids: [...document.querySelectorAll('[id]')].map(({ id }) => id),
    links: links.map(({ pathname, hash }) => [pathname, decodeURIComponent(hash.slice(1))]),
  };
}

const problems = [];
const sectionsOf = new Map();
const browser = await playwright[values.browser].launch();
const page = await browser.newPage();
await page.route(/^https:/, (route) => route.abort());
// The bar is widest with a number of stars.
await page.addInitScript(() => localStorage.setItem('pi-web-docs-stars', JSON.stringify({ n: 1234, t: Date.now() })));
for (const name of pages) {
  await page.goto(site + name);
  await page.waitForFunction(() => document.querySelector('#app')?.__vue_app__);
  sectionsOf.set(new URL(site + name).pathname, await page.evaluate(sections));
  for (const [width, height] of SIZES) {
    await page.setViewportSize({ width, height });
    for (const theme of THEMES) {
      await page.evaluate((id) => {
        document.documentElement.dataset.theme = id;
        document.documentElement.classList.toggle('dark', id !== 'light');
      }, theme);
      const { cutOff, spaceAtEnd, sideways } = await page.evaluate(measure);
      const where = `/${name} at ${width}x${height}, ${theme}`;
      if (spaceAtEnd > MAX_SPACE_AT_END_PX) problems.push(`${where}: ${spaceAtEnd}px of empty space at the end`);
      if (cutOff > 0) problems.push(`${where}: the navigation bar is ${cutOff}px too wide`);
      if (sideways > 0) problems.push(`${where}: scrolls ${sideways}px sideways`);
    }
  }
}
for (const [from, { links }] of sectionsOf) {
  for (const [to, id] of links) {
    if (!sectionsOf.get(to)?.ids.includes(id)) problems.push(`${from}: no section "${id}" in ${to}`);
  }
}
await browser.close();
server.close();

console.log(problems.slice(0, 40).join('\n'));
console.log(`${pages.length} pages, ${SIZES.length} sizes, ${THEMES.length} themes: ${problems.length} problems`);
process.exitCode = problems.length ? 1 : 0;
