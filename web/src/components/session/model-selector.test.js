import { describe, expect, it, vi } from 'vitest';
import { setupModelSelector } from './chat/model-selector.js';

function createDom() {
  const div = document.createElement('div');
  div.innerHTML = `
    <button id="pi-chat-model-label">Model</button>
    <div id="pi-chat-model-popup" style="display:none">
      <input id="pi-chat-model-search" />
      <button id="pi-chat-model-refresh"></button>
      <div id="pi-chat-model-list"></div>
    </div>
    <textarea id="pi-chat-message"></textarea>
  `;
  document.body.appendChild(div);
  return div;
}

function cleanupDom(el) {
  el.remove();
}

describe('setupModelSelector', () => {
  it('returns { open, close } API', () => {
    const el = createDom();
    const chatApi = {
      listModels: () => Promise.resolve({ ok: true, json: () => Promise.resolve({ models: [] }) }),
    };
    const api = setupModelSelector({ documentImpl: document, sessionId: 's', chatApi });
    expect(api).toHaveProperty('open');
    expect(api).toHaveProperty('close');
    cleanupDom(el);
  });

  describe('open', () => {
    it('shows the popup and focuses the search input', () => {
      const el = createDom();
      const chatApi = {
        listModels: () =>
          Promise.resolve({ ok: true, json: () => Promise.resolve({ models: [] }) }),
      };
      const api = setupModelSelector({ documentImpl: document, sessionId: 's', chatApi });
      const popup = document.getElementById('pi-chat-model-popup');
      const search = document.getElementById('pi-chat-model-search');
      search.focus = vi.fn();

      api.open();

      expect(popup.style.display).toBe('flex');
      expect(search.focus).toHaveBeenCalled();
      cleanupDom(el);
    });

    it('clears the search input on open', () => {
      const el = createDom();
      const chatApi = {
        listModels: () =>
          Promise.resolve({ ok: true, json: () => Promise.resolve({ models: [] }) }),
      };
      const api = setupModelSelector({ documentImpl: document, sessionId: 's', chatApi });
      const search = document.getElementById('pi-chat-model-search');
      search.value = 'stale text';

      api.open();

      expect(search.value).toBe('');
      cleanupDom(el);
    });
  });

  describe('close', () => {
    it('hides the popup', () => {
      const el = createDom();
      const chatApi = {
        listModels: () =>
          Promise.resolve({ ok: true, json: () => Promise.resolve({ models: [] }) }),
      };
      const api = setupModelSelector({ documentImpl: document, sessionId: 's', chatApi });
      const popup = document.getElementById('pi-chat-model-popup');

      api.open();
      expect(popup.style.display).toBe('flex');

      api.close();
      expect(popup.style.display).toBe('none');
      cleanupDom(el);
    });

    it('re-focuses the chat textarea when close(true) is called', () => {
      const el = createDom();
      const chatApi = {
        listModels: () =>
          Promise.resolve({ ok: true, json: () => Promise.resolve({ models: [] }) }),
      };
      const api = setupModelSelector({ documentImpl: document, sessionId: 's', chatApi });
      const textarea = document.getElementById('pi-chat-message');
      textarea.focus = vi.fn();

      api.open();
      api.close(true);

      expect(textarea.focus).toHaveBeenCalled();
      cleanupDom(el);
    });

    it('does not focus the textarea when close(false) is called', () => {
      const el = createDom();
      const chatApi = {
        listModels: () =>
          Promise.resolve({ ok: true, json: () => Promise.resolve({ models: [] }) }),
      };
      const api = setupModelSelector({ documentImpl: document, sessionId: 's', chatApi });
      const textarea = document.getElementById('pi-chat-message');
      textarea.focus = vi.fn();

      api.open();
      api.close(false);

      expect(textarea.focus).not.toHaveBeenCalled();
      cleanupDom(el);
    });
  });

  describe('refresh button', () => {
    const json = (models) => Promise.resolve({ ok: true, json: () => Promise.resolve({ models }) });
    const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

    it('asks the server for a fresh list and redraws the open popup', async () => {
      const el = createDom();
      const listModels = vi
        .fn()
        .mockReturnValueOnce(json([{ provider: 'xai', id: 'grok' }]))
        .mockReturnValueOnce(
          json([
            { provider: 'xai', id: 'grok' },
            { provider: 'claude-code', id: 'claude-opus-5-5' },
          ]),
        );
      const api = setupModelSelector({
        documentImpl: document,
        sessionId: 's',
        chatApi: { listModels },
      });
      await tick();
      api.open();
      const list = document.getElementById('pi-chat-model-list');
      expect(list.textContent).not.toContain('claude-opus-5-5');

      document.getElementById('pi-chat-model-refresh').click();
      await tick();
      await tick();

      expect(listModels).toHaveBeenCalledTimes(2);
      expect(listModels).toHaveBeenLastCalledWith({ refresh: true });
      expect(list.textContent).toContain('claude-opus-5-5');
      expect(document.getElementById('pi-chat-model-refresh').disabled).toBe(false);
      cleanupDom(el);
    });

    it('shows why the list cannot be loaded, as text', async () => {
      const el = createDom();
      const error = 'extension: bad key <b>x</b>';
      const listModels = vi
        .fn()
        .mockResolvedValue({ ok: false, json: () => Promise.resolve({ error }) });
      setupModelSelector({ documentImpl: document, sessionId: 's', chatApi: { listModels } });
      await vi.waitFor(() => expect(document.body.textContent).toContain(error));
      cleanupDom(el);
    });

    it('ignores clicks while a refresh is in flight', async () => {
      const el = createDom();
      let resolveRefresh;
      const listModels = vi
        .fn()
        .mockReturnValueOnce(json([{ provider: 'xai', id: 'grok' }]))
        .mockReturnValueOnce(new Promise((resolve) => (resolveRefresh = resolve)));
      setupModelSelector({ documentImpl: document, sessionId: 's', chatApi: { listModels } });
      await tick();
      const button = document.getElementById('pi-chat-model-refresh');

      button.click();
      button.click();
      expect(listModels).toHaveBeenCalledTimes(2);
      expect(button.disabled).toBe(true);

      resolveRefresh({ ok: true, json: () => Promise.resolve({ models: [] }) });
      await tick();
      await tick();
      expect(button.disabled).toBe(false);
      cleanupDom(el);
    });
  });
});
