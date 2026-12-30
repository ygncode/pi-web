import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/svelte';
import { tick } from 'svelte';
import PreviewPanel from './PreviewPanel.svelte';
import { previewPanel, refreshPreviews } from '../../session/preview/preview-panel.svelte.js';

let chat;

beforeEach(async () => {
  vi.useFakeTimers();
  const app = { appPort: 5173, port: 1, title: 'Trail app', sessionId: '', running: true };
  vi.stubGlobal(
    'fetch',
    vi.fn(async () =>
      Response.json({ on: true, previews: [{ ...app, url: 'http://localhost:1' }] }),
    ),
  );
  Object.assign(previewPanel, { chosen: null, path: '/', loads: 0, grabbing: [], error: null });
  chat = document.body.appendChild(document.createElement('textarea'));
  await refreshPreviews();
  render(PreviewPanel, { sessionId: 's' });
  await tick();
});
afterEach(() => {
  cleanup();
  chat.remove();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

async function grab() {
  document.querySelector('iframe').focus();
  window.dispatchEvent(new Event('blur'));
  await vi.advanceTimersByTimeAsync(1);
}

it('counts on while the list of previews is refreshed', async () => {
  chat.focus();
  for (let i = 0; i < 4; i++) {
    await grab();
    await refreshPreviews();
    await tick();
  }
  expect(document.querySelector('iframe')).not.toBeNull();
  await grab();
  await tick();
  expect(document.querySelector('iframe')).toBeNull();
  expect(document.querySelector('[role="status"]').textContent).toContain('Trail app');
  expect(document.activeElement).toBe(chat);

  document.querySelector('[data-preview-show-again]').click();
  await tick();
  expect(document.querySelector('iframe')).not.toBeNull();
});
