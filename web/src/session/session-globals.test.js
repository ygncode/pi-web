import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setupSessionGlobals } from './session-globals.js';
import { sessionModals, resetSessionModals } from './session-modals.svelte.js';
import { sessionRuntime, resetSessionRuntime } from './session-runtime.js';
import { setSessionPaletteApi } from '../shared/command-palette-runtime.js';

// Focused coverage for the global keyboard shortcuts + relay buttons, which the
// e2e suite does not exercise. The other wiring (done-notifier, version, palette,
// component-owned pieces are covered by their own tests; here we just confirm
// setupSessionGlobals registers them without throwing in jsdom.

function dispatchKey(key, { meta = false, shift = false } = {}) {
  window.dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      metaKey: meta,
      shiftKey: shift,
      bubbles: true,
      cancelable: true,
    }),
  );
}

describe('setupSessionGlobals — keyboard shortcuts', () => {
  let dispose;

  beforeEach(() => {
    document.body.innerHTML = `
      <aside id="sidebar"></aside>
      <button id="new-btn"></button>
      <button id="shortcuts-help-btn"></button>
      <button id="new-session-header-btn"></button>
    `;
    document.body.classList.remove('sidebar-collapsed');
    window.matchMedia = vi.fn(() => ({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    window.fetch = vi.fn(async () => new Response('{}', { status: 200 }));
    window.scrollTo = vi.fn();
    dispose = setupSessionGlobals({
      windowImpl: window,
      documentImpl: document,
    });
  });

  afterEach(() => {
    dispose?.();
    vi.restoreAllMocks();
    document.body.innerHTML = '';
    resetSessionModals();
    resetSessionRuntime();
    setSessionPaletteApi(null);
  });

  it('plays the done sound for a finished response but not for a compaction', () => {
    localStorage.setItem('pi-share:v1:notify-on-done', 'true');
    const played = [];
    const OriginalAudio = window.Audio;
    window.Audio = function (src) {
      played.push(src);
      return { play: () => Promise.resolve(), volume: 0 };
    };
    try {
      window.dispatchEvent(new CustomEvent('pi-worker-done', { detail: { compactionOnly: true } }));
      expect(played).toEqual([]);

      window.dispatchEvent(new CustomEvent('pi-worker-done', { detail: {} }));
      expect(played).toHaveLength(1);
    } finally {
      window.Audio = OriginalAudio;
      localStorage.removeItem('pi-share:v1:notify-on-done');
    }
  });

  it('Cmd+K calls the Svelte command-palette runtime when present', () => {
    const open = vi.fn();
    setSessionPaletteApi({ open });
    dispatchKey('k', { meta: true });
    expect(open).toHaveBeenCalledOnce();
  });

  it('Cmd+T clicks the hidden new-session relay', () => {
    const click = vi.fn();
    document.getElementById('new-btn').addEventListener('click', click);
    dispatchKey('t', { meta: true });
    expect(click).toHaveBeenCalledOnce();
  });

  it('Cmd+B toggles the sidebar-collapsed body class on desktop', () => {
    expect(document.body.classList.contains('sidebar-collapsed')).toBe(false);
    dispatchKey('b', { meta: true });
    expect(document.body.classList.contains('sidebar-collapsed')).toBe(true);
  });

  it('Cmd+Shift+N toggles the right sidebar via the runtime registry', () => {
    const toggle = vi.fn();
    sessionRuntime.rightSidebar = { toggle };
    dispatchKey('n', { meta: true, shift: true });
    expect(toggle).toHaveBeenCalledOnce();
  });

  it('Cmd+P opens the manage projects modal, and closes it on a second press', () => {
    expect(sessionModals.projects).toBe(false);
    dispatchKey('p', { meta: true });
    expect(sessionModals.projects).toBe(true);
    dispatchKey('p', { meta: true });
    expect(sessionModals.projects).toBe(false);
  });

  it('Cmd+/ opens the shortcuts modal via the modal store', () => {
    expect(sessionModals.shortcuts).toBe(false);
    dispatchKey('/', { meta: true });
    expect(sessionModals.shortcuts).toBe(true);
  });

  it('the shortcuts-help button opens the shortcuts modal', () => {
    expect(sessionModals.shortcuts).toBe(false);
    document.getElementById('shortcuts-help-btn').click();
    expect(sessionModals.shortcuts).toBe(true);
  });

  it('the header new-session button clicks the hidden new-session relay', () => {
    const click = vi.fn();
    document.getElementById('new-btn').addEventListener('click', click);
    document.getElementById('new-session-header-btn').click();
    expect(click).toHaveBeenCalledOnce();
  });
});

describe('setupSessionGlobals across session pages', () => {
  let disposers;
  const open = (machineId) => {
    const dispose = setupSessionGlobals({
      windowImpl: window,
      documentImpl: document,
      sessionId: 's.jsonl',
      machineId,
    });
    disposers.push(dispose);
    return dispose;
  };

  beforeEach(() => {
    disposers = [];
    window.scrollTo = vi.fn();
  });

  afterEach(() => {
    disposers.forEach((dispose) => dispose());
    vi.restoreAllMocks();
    window.history.replaceState({}, '', '/');
  });

  it('opens Settings once, on the machine of the page that is still open', () => {
    window.history.replaceState({}, '', '/m/pirc/session?id=s.jsonl');
    open('mini')();
    open('pirc');
    const pushState = vi.spyOn(window.history, 'pushState');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: ',', metaKey: true }));
    expect(pushState.mock.calls.map(([, , url]) => url)).toEqual(['/m/pirc/settings']);
  });

  it('leaves no document listeners behind', () => {
    const added = vi.spyOn(document, 'addEventListener');
    const removed = vi.spyOn(document, 'removeEventListener');
    open('mini')();
    const unsignalled = added.mock.calls.filter(([, , options]) => !options?.signal);
    expect(unsignalled.length).toBeGreaterThan(0);
    for (const [type, handler] of unsignalled) {
      expect(removed.mock.calls.some((call) => call[0] === type && call[1] === handler)).toBe(true);
    }
  });

  it('announces only a run of its own session on its own machine', () => {
    localStorage.setItem('pi-share:v1:notify-on-done', 'true');
    const play = vi.fn(() => Promise.resolve());
    vi.stubGlobal('Audio', function () {
      return { play };
    });
    open('');
    const finish = (detail) => window.dispatchEvent(new CustomEvent('pi-worker-done', { detail }));
    try {
      finish({ sessionId: 's.jsonl', machineId: 'pirc' });
      finish({ sessionId: 'other.jsonl', machineId: '' });
      expect(play).not.toHaveBeenCalled();
      finish({ sessionId: 's.jsonl', machineId: '' });
      expect(play).toHaveBeenCalledOnce();
    } finally {
      vi.unstubAllGlobals();
      localStorage.removeItem('pi-share:v1:notify-on-done');
    }
  });
});
