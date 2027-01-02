import { describe, expect, it, vi } from 'vitest';
import { setupThinkingLevelSelector } from './chat/thinking-selector.js';

function createDom() {
  const div = document.createElement('div');
  div.innerHTML = `
    <button id="pi-chat-thinking-label">off</button>
    <div id="pi-chat-thinking-popup" style="display:none"></div>
    <div id="pi-chat-thinking-list"></div>
  `;
  document.body.appendChild(div);
  return div;
}

function cleanupDom(el) {
  el.remove();
}

describe('setupThinkingLevelSelector', () => {
  it('returns { open, close, cycle } API', () => {
    const el = createDom();
    const api = setupThinkingLevelSelector({ documentImpl: document });
    expect(api).toHaveProperty('open');
    expect(api).toHaveProperty('close');
    expect(api).toHaveProperty('cycle');
    cleanupDom(el);
  });

  it('returns false when required elements are missing', () => {
    const api = setupThinkingLevelSelector({ documentImpl: document });
    expect(api).toBe(false);
  });

  it('finds the level in the part of a long session that loads later, unless one is known', () => {
    const el = createDom();
    const entries = [];
    let known = '';
    const api = setupThinkingLevelSelector({
      documentImpl: document,
      getEntries: () => entries,
      getKnownThinkingLevel: () => known,
      setKnownThinkingLevel: (level) => (known = level),
    });
    entries.push({ type: 'thinking_level_change', thinkingLevel: 'high' });
    window.dispatchEvent(new Event('pi-tail-loaded'));
    expect(known).toBe('high');

    known = 'low';
    window.dispatchEvent(new Event('pi-tail-loaded'));
    expect(known).toBe('low');
    api.dispose();
    cleanupDom(el);
  });

  it('closes on Escape, also when the focus is not in it, as in Safari after a click', () => {
    const el = createDom();
    const api = setupThinkingLevelSelector({ documentImpl: document, windowImpl: window });
    const popup = document.getElementById('pi-chat-thinking-popup');
    const label = document.getElementById('pi-chat-thinking-label');
    api.open();
    expect(popup.style.display).toBe('flex');
    const escape = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    document.body.dispatchEvent(escape);
    expect(popup.style.display).toBe('none');
    expect(escape.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(label);

    const later = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    document.body.dispatchEvent(later);
    expect(later.defaultPrevented).toBe(false);
    api.dispose();
    cleanupDom(el);
  });

  describe('cycle', () => {
    it('calls setThinkingLevel with the next level and updates labels on success', async () => {
      const el = createDom();
      const chatApi = {
        setThinkingLevel: vi.fn().mockResolvedValue({
          ok: true,
          json: () => Promise.resolve({ thinkingLevel: 'minimal' }),
        }),
      };
      const setKnownThinkingLevel = vi.fn();
      const setThinkingLabel = vi.fn();
      const setChatStatus = vi.fn();
      const getKnownThinkingLevel = () => 'off';

      const api = setupThinkingLevelSelector({
        documentImpl: document,
        sessionId: 'test-session',
        chatApi,
        getKnownThinkingLevel,
        setKnownThinkingLevel,
        setThinkingLabel,
        setChatStatus,
      });

      await api.cycle();

      expect(chatApi.setThinkingLevel).toHaveBeenCalledWith('test-session', 'minimal');
      expect(setKnownThinkingLevel).toHaveBeenCalledWith('minimal');
      expect(setThinkingLabel).toHaveBeenCalledWith('minimal');
      expect(setChatStatus).not.toHaveBeenCalled();
      cleanupDom(el);
    });

    it('wraps around from last level to first', async () => {
      const el = createDom();
      const chatApi = {
        setThinkingLevel: vi.fn().mockResolvedValue({
          ok: true,
          json: () => Promise.resolve({ thinkingLevel: 'off' }),
        }),
      };
      const setKnownThinkingLevel = vi.fn();
      const getKnownThinkingLevel = () => 'xhigh';

      const api = setupThinkingLevelSelector({
        documentImpl: document,
        sessionId: 's',
        chatApi,
        getKnownThinkingLevel,
        setKnownThinkingLevel,
        setThinkingLabel: vi.fn(),
        setChatStatus: vi.fn(),
      });

      await api.cycle();
      expect(chatApi.setThinkingLevel).toHaveBeenCalledWith('s', 'off');
      cleanupDom(el);
    });

    it('skips unsupported levels for the current model', async () => {
      const el = createDom();
      const chatApi = {
        setThinkingLevel: vi.fn().mockResolvedValue({
          ok: true,
          json: () => Promise.resolve({ thinkingLevel: 'minimal' }),
        }),
      };
      const setKnownThinkingLevel = vi.fn();
      const getKnownThinkingLevel = () => 'off';

      // Model that only supports 'off' and 'minimal'
      const getCurrentModel = () => ({
        reasoning: true,
        thinkingLevelMap: { low: null, medium: null, high: null, xhigh: null },
      });

      const api = setupThinkingLevelSelector({
        documentImpl: document,
        sessionId: 's',
        chatApi,
        getKnownThinkingLevel,
        getCurrentModel,
        setKnownThinkingLevel,
        setThinkingLabel: vi.fn(),
        setChatStatus: vi.fn(),
      });

      await api.cycle();
      // Should skip 'low' and land on 'minimal'
      expect(chatApi.setThinkingLevel).toHaveBeenCalledWith('s', 'minimal');
      cleanupDom(el);
    });

    it('no-ops when only one level is supported', async () => {
      const el = createDom();
      const chatApi = { setThinkingLevel: vi.fn() };
      const getCurrentModel = () => ({
        reasoning: false,
      });

      const api = setupThinkingLevelSelector({
        documentImpl: document,
        sessionId: 's',
        chatApi,
        getKnownThinkingLevel: () => 'off',
        getCurrentModel,
        setKnownThinkingLevel: vi.fn(),
        setThinkingLabel: vi.fn(),
        setChatStatus: vi.fn(),
      });

      await api.cycle();
      // Only 'off' supported — no call
      expect(chatApi.setThinkingLevel).not.toHaveBeenCalled();
      cleanupDom(el);
    });

    it('cycles from unknown level (empty string) to first supported level', async () => {
      const el = createDom();
      const chatApi = {
        setThinkingLevel: vi.fn().mockResolvedValue({
          ok: true,
          json: () => Promise.resolve({ thinkingLevel: 'off' }),
        }),
      };
      const getKnownThinkingLevel = () => '';
      const getCurrentModel = () => ({ reasoning: false });

      const api = setupThinkingLevelSelector({
        documentImpl: document,
        sessionId: 's',
        chatApi,
        getKnownThinkingLevel,
        getCurrentModel,
        setKnownThinkingLevel: vi.fn(),
        setThinkingLabel: vi.fn(),
        setChatStatus: vi.fn(),
      });

      await api.cycle();
      // '' not in supported list, idx = -1, (-1+1)%1 = 0 → next = 'off'
      expect(chatApi.setThinkingLevel).toHaveBeenCalledWith('s', 'off');
      cleanupDom(el);
    });

    it('reports errors and reverts labels on failure', async () => {
      const el = createDom();
      const chatApi = {
        setThinkingLevel: vi.fn().mockResolvedValue({
          ok: false,
          json: () => Promise.resolve({ error: 'server error' }),
        }),
      };
      const setChatStatus = vi.fn();
      const setKnownThinkingLevel = vi.fn();
      const setThinkingLabel = vi.fn();

      const api = setupThinkingLevelSelector({
        documentImpl: document,
        sessionId: 's',
        chatApi,
        getKnownThinkingLevel: () => 'off',
        setKnownThinkingLevel,
        setThinkingLabel,
        setChatStatus,
      });

      await api.cycle();
      // Optimistic call with 'minimal' before API
      expect(setKnownThinkingLevel).toHaveBeenCalledWith('minimal');
      // Revert to original after failure
      expect(setKnownThinkingLevel).toHaveBeenCalledWith('off');
      expect(setThinkingLabel).toHaveBeenCalledWith('off');
      expect(setChatStatus).toHaveBeenCalledWith('server error', 'error');
      cleanupDom(el);
    });

    it('serializes rapid cycles so the backend observes the final UI order', async () => {
      const el = createDom();
      let resolveFirst;
      const firstDeferred = new Promise((r) => {
        resolveFirst = r;
      });

      const chatApi = {
        setThinkingLevel: vi
          .fn()
          .mockImplementationOnce(() =>
            firstDeferred.then(() => ({
              ok: true,
              json: () => Promise.resolve({ thinkingLevel: 'minimal' }),
            })),
          )
          .mockImplementationOnce(() =>
            Promise.resolve({
              ok: true,
              json: () => Promise.resolve({ thinkingLevel: 'low' }),
            }),
          ),
      };

      let knownThinkingLevel = 'off';
      const setKnownThinkingLevel = vi.fn((level) => {
        knownThinkingLevel = level;
      });
      const setThinkingLabel = vi.fn();
      const setChatStatus = vi.fn();

      const api = setupThinkingLevelSelector({
        documentImpl: document,
        sessionId: 's',
        chatApi,
        getKnownThinkingLevel: () => knownThinkingLevel,
        setKnownThinkingLevel,
        setThinkingLabel,
        setChatStatus,
      });

      const firstCycle = api.cycle();
      await Promise.resolve();
      await Promise.resolve();
      expect(chatApi.setThinkingLevel).toHaveBeenCalledTimes(1);
      expect(chatApi.setThinkingLevel).toHaveBeenNthCalledWith(1, 's', 'minimal');

      const secondCycle = api.cycle();

      // The UI advances immediately, but the backend request is serialized.
      expect(setKnownThinkingLevel).toHaveBeenCalledWith('minimal');
      expect(setKnownThinkingLevel).toHaveBeenCalledWith('low');
      expect(chatApi.setThinkingLevel).toHaveBeenCalledTimes(1);

      resolveFirst();
      await Promise.all([firstCycle, secondCycle]);

      expect(chatApi.setThinkingLevel).toHaveBeenCalledTimes(2);
      expect(chatApi.setThinkingLevel).toHaveBeenNthCalledWith(2, 's', 'low');
      const lastCall =
        setKnownThinkingLevel.mock.calls[setKnownThinkingLevel.mock.calls.length - 1][0];
      expect(lastCall).toBe('low');

      cleanupDom(el);
    });

    it('reverts rapid failed cycles to the last backend-confirmed level', async () => {
      const el = createDom();
      const chatApi = {
        setThinkingLevel: vi.fn().mockResolvedValue({
          ok: false,
          json: () => Promise.resolve({ error: 'server error' }),
        }),
      };

      let knownThinkingLevel = 'off';
      const setKnownThinkingLevel = vi.fn((level) => {
        knownThinkingLevel = level;
      });
      const setThinkingLabel = vi.fn();
      const setChatStatus = vi.fn();

      const api = setupThinkingLevelSelector({
        documentImpl: document,
        sessionId: 's',
        chatApi,
        getKnownThinkingLevel: () => knownThinkingLevel,
        setKnownThinkingLevel,
        setThinkingLabel,
        setChatStatus,
      });

      await Promise.all([api.cycle(), api.cycle()]);

      expect(chatApi.setThinkingLevel).toHaveBeenCalledTimes(1);
      expect(setKnownThinkingLevel).toHaveBeenCalledWith('minimal');
      expect(setKnownThinkingLevel).toHaveBeenCalledWith('low');
      const lastKnown =
        setKnownThinkingLevel.mock.calls[setKnownThinkingLevel.mock.calls.length - 1][0];
      const lastLabel = setThinkingLabel.mock.calls[setThinkingLabel.mock.calls.length - 1][0];
      expect(lastKnown).toBe('off');
      expect(lastLabel).toBe('off');
      expect(setChatStatus).toHaveBeenCalledWith('server error', 'error');

      cleanupDom(el);
    });

    it('manual picker selection invalidates pending cycle UI updates', async () => {
      const el = createDom();
      let resolveFirst;
      const firstDeferred = new Promise((r) => {
        resolveFirst = r;
      });
      const chatApi = {
        setThinkingLevel: vi
          .fn()
          .mockImplementationOnce(() =>
            firstDeferred.then(() => ({
              ok: true,
              json: () => Promise.resolve({ thinkingLevel: 'minimal' }),
            })),
          )
          .mockImplementationOnce(() =>
            Promise.resolve({
              ok: true,
              json: () => Promise.resolve({ thinkingLevel: 'high' }),
            }),
          ),
      };

      let knownThinkingLevel = 'off';
      const setKnownThinkingLevel = vi.fn((level) => {
        knownThinkingLevel = level;
      });
      const setThinkingLabel = vi.fn();

      const api = setupThinkingLevelSelector({
        documentImpl: document,
        sessionId: 's',
        chatApi,
        getKnownThinkingLevel: () => knownThinkingLevel,
        setKnownThinkingLevel,
        setThinkingLabel,
        setChatStatus: vi.fn(),
      });

      const cycle = api.cycle();
      await Promise.resolve();
      await Promise.resolve();
      expect(chatApi.setThinkingLevel).toHaveBeenCalledWith('s', 'minimal');

      const manual = document.createElement('button');
      manual.className = 'thinking-level-item';
      manual.dataset.level = 'high';
      document.getElementById('pi-chat-thinking-list').appendChild(manual);
      manual.click();

      resolveFirst();
      await cycle;
      await new Promise((r) => setTimeout(r, 0));

      expect(chatApi.setThinkingLevel).toHaveBeenCalledTimes(2);
      expect(chatApi.setThinkingLevel).toHaveBeenNthCalledWith(2, 's', 'high');
      const lastKnown =
        setKnownThinkingLevel.mock.calls[setKnownThinkingLevel.mock.calls.length - 1][0];
      const lastLabel = setThinkingLabel.mock.calls[setThinkingLabel.mock.calls.length - 1][0];
      expect(lastKnown).toBe('high');
      expect(lastLabel).toBe('high');

      cleanupDom(el);
    });

    it('manual picker failure reverts stale optimistic cycle label', async () => {
      const el = createDom();
      const chatApi = {
        setThinkingLevel: vi.fn().mockResolvedValue({
          ok: false,
          json: () => Promise.resolve({ error: 'manual failed' }),
        }),
      };

      let knownThinkingLevel = 'off';
      const setKnownThinkingLevel = vi.fn((level) => {
        knownThinkingLevel = level;
      });
      const setThinkingLabel = vi.fn();
      const setChatStatus = vi.fn();

      const api = setupThinkingLevelSelector({
        documentImpl: document,
        sessionId: 's',
        chatApi,
        getKnownThinkingLevel: () => knownThinkingLevel,
        setKnownThinkingLevel,
        setThinkingLabel,
        setChatStatus,
      });

      const cycle = api.cycle();
      expect(setKnownThinkingLevel).toHaveBeenCalledWith('minimal');

      const manual = document.createElement('button');
      manual.className = 'thinking-level-item';
      manual.dataset.level = 'high';
      document.getElementById('pi-chat-thinking-list').appendChild(manual);
      manual.click();

      await cycle;
      await new Promise((r) => setTimeout(r, 0));

      expect(chatApi.setThinkingLevel).toHaveBeenCalledTimes(1);
      expect(chatApi.setThinkingLevel).toHaveBeenCalledWith('s', 'high');
      const lastKnown =
        setKnownThinkingLevel.mock.calls[setKnownThinkingLevel.mock.calls.length - 1][0];
      const lastLabel = setThinkingLabel.mock.calls[setThinkingLabel.mock.calls.length - 1][0];
      expect(lastKnown).toBe('off');
      expect(lastLabel).toBe('off');
      expect(setChatStatus).toHaveBeenCalledWith('manual failed', 'error');

      cleanupDom(el);
    });
  });
});
