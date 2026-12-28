#!/usr/bin/env node
// Opens every page of the built docs site (website/dist) in all sizes and themes and
// fails when one scrolls sideways, or far past its last content.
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
  [820, 1180],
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

/** Runs in the page: how far it can be scrolled sideways, and past its last content. */
function measure() {
  const { scrollHeight, scrollWidth } = document.documentElement;
  const last = document.querySelector('.VPDocFooter') ?? document.querySelector('.VPFooter');
  const spaceAtEnd = scrollHeight - (last.getBoundingClientRect().bottom + scrollY);
  // A window taller than the page shows empty space, but there is nothing to scroll.
  const canScroll = scrollHeight > innerHeight;
  return { spaceAtEnd: canScroll ? Math.round(spaceAtEnd) : 0, sideways: scrollWidth - innerWidth };
}

const problems = [];
const browser = await playwright[values.browser].launch();
const page = await browser.newPage();
await page.route(/^https:/, (route) => route.abort());
for (const name of pages) {
  await page.goto(site + name);
  await page.waitForFunction(() => document.querySelector('#app')?.__vue_app__);
  for (const [width, height] of SIZES) {
    await page.setViewportSize({ width, height });
    for (const theme of THEMES) {
      await page.evaluate((id) => {
        document.documentElement.dataset.theme = id;
        document.documentElement.classList.toggle('dark', id !== 'light');
      }, theme);
      const { spaceAtEnd, sideways } = await page.evaluate(measure);
      const where = `/${name} at ${width}x${height}, ${theme}`;
      if (spaceAtEnd > MAX_SPACE_AT_END_PX) problems.push(`${where}: ${spaceAtEnd}px of empty space at the end`);
      if (sideways > 0) problems.push(`${where}: scrolls ${sideways}px sideways`);
    }
  }
}
await browser.close();
server.close();

console.log(problems.slice(0, 40).join('\n'));
console.log(`${pages.length} pages, ${SIZES.length} sizes, ${THEMES.length} themes: ${problems.length} problems`);
process.exitCode = problems.length ? 1 : 0;
