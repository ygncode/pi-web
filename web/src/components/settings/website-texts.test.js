// What Settings says of itself on the piremotecontrol website.
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/svelte';
import AboutSettings from './AboutSettings.svelte';
import AppearanceSettings from './AppearanceSettings.svelte';

const text = () => document.body.textContent;

afterEach(() => {
  cleanup();
  document.querySelector('meta[name="pi-web-service"]')?.remove();
  vi.unstubAllGlobals();
});

it.each([true, false])('speaks of the account or of this pi-web, website: %s', (website) => {
  if (website)
    document.head.insertAdjacentHTML('beforeend', '<meta name="pi-web-service" content="1">');
  vi.stubGlobal('fetch', async () => Response.json({}));
  render(AppearanceSettings, { settings: {}, onSave() {}, onSaved() {} });
  expect(/instance|folder/.test(text())).toBe(!website);
  expect(/where you are signed in.*belong to your account/s.test(text())).toBe(website);
  cleanup();
  render(AboutSettings);
  expect(!!document.querySelector('[data-version-row]')).toBe(!website);
});
