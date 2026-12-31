#!/usr/bin/env node
// Draws the PNG icons that phones want from icon.svg and icon-maskable.svg.
// Run it after changing one of them; needs `make e2e-setup` once.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';

const repo = new URL('../', import.meta.url);
const { chromium } = createRequire(new URL('e2e/package.json', repo))('@playwright/test');
const assets = new URL('internal/ui/embedded/assets/', repo);
const icon = readFileSync(new URL('icon.svg', assets), 'utf8');
const maskable = readFileSync(new URL('icon-maskable.svg', assets), 'utf8');
const noCorners = icon.replace(' rx="120"', '');
const markOnly = icon.replace(/<rect[^>]*>/, '').replace('0 0 800 800', '130 130 540 540');
if (noCorners === icon || !markOnly.includes('130 130')) throw new Error('icon.svg has changed');

const pictures = {
  'icon-192.png': [icon, 192],
  'icon-512.png': [icon, 512],
  'icon-maskable-192.png': [maskable, 192],
  'icon-maskable-512.png': [maskable, 512],
  // iOS cuts the corners itself and fills transparent ones with black.
  'apple-touch-icon.png': [noCorners, 180],
  // Android shows only the shape, in one color.
  'badge-96.png': [markOnly, 96],
};

const browser = await chromium.launch();
const page = await browser.newPage();
for (const [name, [svg, size]] of Object.entries(pictures)) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>body{margin:0}svg{display:block}</style>${svg.slice(svg.indexOf('<svg'))}`);
  await page.screenshot({ path: new URL(name, assets).pathname, omitBackground: true });
}
await browser.close();
