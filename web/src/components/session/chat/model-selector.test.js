// @vitest-environment jsdom
import { expect, it, vi } from 'vitest';
import { setupModelSelector } from './model-selector.js';

it('does not say that no model is configured when pi has none ready', async () => {
  document.body.innerHTML =
    '<div id="pi-chat-model-popup"><input id="pi-chat-model-search" /><div id="pi-chat-model-list"></div></div>';
  setupModelSelector({
    modelLabelBtn: document.createElement('button'),
    chatApi: {
      listModels: () => Promise.resolve({ ok: true, json: () => Promise.resolve({ models: [] }) }),
    },
  });
  const list = document.getElementById('pi-chat-model-list');
  await vi.waitFor(() => expect(list.textContent).toContain('pi has no model that is ready'));
  expect(list.textContent).toContain('/login');
  expect(list.textContent).not.toContain('pi setup');
});
