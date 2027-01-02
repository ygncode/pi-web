import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { tick } from 'svelte';
import { render } from '@testing-library/svelte';
import CommandPalette from '../components/shared/CommandPalette.svelte';
import { machineSessions, resetMachineSessionsForTests } from '../index/machine-sessions.svelte.js';
import { setupSessionGlobals } from './session-globals.js';
import { sessionModals, resetSessionModals } from './session-modals.svelte.js';
import { closeFlow, isFlowOpen } from './swarm-flow.svelte.js';
import { sessionRuntime, resetSessionRuntime } from './session-runtime.js';
import { openSessionPalette, setSessionPaletteApi } from '../shared/command-palette-runtime.js';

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

  it('plays the done sound for a finished response but not for a compaction', async () => {
    localStorage.setItem('pi-share:v1:notify-on-done', 'true');
    const played = [];
    const OriginalAudio = window.Audio;
    window.Audio = function (src) {
      played.push(src);
      return { play: () => Promise.resolve(), volume: 0 };
    };
    try {
      window.dispatchEvent(new CustomEvent('pi-worker-done', { detail: { noResponse: true } }));
      expect(played).toEqual([]);

      window.dispatchEvent(new CustomEvent('pi-worker-done', { detail: {} }));
      await vi.waitFor(() => expect(played).toHaveLength(1));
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

  it('announces only a run of its own session on its own machine', async () => {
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
      await new Promise((resolve) => setTimeout(resolve));
      expect(play).not.toHaveBeenCalled();
      finish({ sessionId: 's.jsonl', machineId: '' });
      await vi.waitFor(() => expect(play).toHaveBeenCalledOnce());
    } finally {
      vi.unstubAllGlobals();
      localStorage.removeItem('pi-share:v1:notify-on-done');
    }
  });

  it('is silent at the end of a run in a swarm until the server has news', async () => {
    localStorage.setItem('pi-share:v1:notify-on-done', 'true');
    const play = vi.fn(() => Promise.resolve());
    vi.stubGlobal('Audio', function () {
      return { play };
    });
    vi.stubGlobal('fetch', async () =>
      Response.json({
        epoch: 'e',
        seq: 0,
        projects: [],
        sessions: [{ id: 's.jsonl' }, { id: 'below.jsonl', startedBy: 's.jsonl' }],
      }),
    );
    await machineSessions('').index.load();
    open('');
    try {
      const detail = { sessionId: 's.jsonl', machineId: '' };
      window.dispatchEvent(new CustomEvent('pi-worker-done', { detail }));
      await new Promise((resolve) => setTimeout(resolve));
      expect(play).not.toHaveBeenCalled();
      window.dispatchEvent(new CustomEvent('pi-swarm-news'));
      await vi.waitFor(() => expect(play).toHaveBeenCalledOnce());
    } finally {
      vi.unstubAllGlobals();
      resetMachineSessionsForTests();
      localStorage.removeItem('pi-share:v1:notify-on-done');
    }
  });
});

describe('setupSessionGlobals — the swarm as a picture', () => {
  const press = ({ repeat = false } = {}) => {
    const event = new KeyboardEvent('keydown', {
      key: 'E',
      repeat,
      metaKey: true,
      shiftKey: true,
      cancelable: true,
    });
    window.dispatchEvent(event);
    return event.defaultPrevented;
  };
  let dispose;

  beforeEach(async () => {
    window.scrollTo = vi.fn();
    vi.stubGlobal('fetch', async () =>
      Response.json({
        epoch: 'e',
        seq: 0,
        projects: [],
        sessions: [
          { id: 'lead.jsonl' },
          { id: 'below.jsonl', startedBy: 'lead.jsonl' },
          { id: 'away.jsonl', lead: true },
        ],
      }),
    );
    await machineSessions('').index.load();
  });

  afterEach(() => {
    dispose();
    for (const id of ['lead.jsonl', 'away.jsonl']) closeFlow('', id);
    vi.unstubAllGlobals();
    resetMachineSessionsForTests();
  });

  const open = (sessionId) =>
    (dispose = setupSessionGlobals({
      windowImpl: window,
      documentImpl: document,
      sessionId,
      machineId: '',
    }));

  it.each(['lead.jsonl', 'away.jsonl'])('is shown and hidden by its keys (%s)', (id) => {
    open(id);
    expect(press()).toBe(true);
    expect(isFlowOpen('', id)).toBe(true);
    press();
    expect(isFlowOpen('', id)).toBe(false);
  });

  it('does not flicker while the keys are held', () => {
    open('lead.jsonl');
    press();
    expect(press({ repeat: true })).toBe(true);
    expect(isFlowOpen('', 'lead.jsonl')).toBe(true);
  });

  it('takes the place of the session search when its keys are pressed there', async () => {
    open('lead.jsonl');
    const { unmount } = render(CommandPalette, {
      props: {
        index: machineSessions('').index,
        openSessionId: 'lead.jsonl',
        runningSessionIds: new Set(),
      },
    });
    await openSessionPalette();
    expect(document.querySelector('#sessionPalette.open')).not.toBeNull();
    press();
    await tick();
    expect(document.querySelector('#sessionPalette.open')).toBeNull();
    expect(isFlowOpen('', 'lead.jsonl')).toBe(true);
    unmount();
  });

  it('is not there in a session that leads no swarm', () => {
    open('below.jsonl');
    expect(press()).toBe(false);
    expect(isFlowOpen('', 'below.jsonl')).toBe(false);
  });
});

describe('setupSessionGlobals — on-screen keyboard', () => {
  const LAYOUT_HEIGHT = 768;
  const root = document.documentElement;
  let dispose;
  let viewport;

  function report(state) {
    Object.assign(viewport, { offsetTop: 0, scale: 1 }, state);
    viewport.dispatchEvent(new Event('resize'));
    return {
      open: root.classList.contains('pi-keyboard-open'),
      height: root.style.getPropertyValue('--viewport-height'),
      top: root.style.getPropertyValue('--viewport-offset-top'),
      inset: root.style.getPropertyValue('--keyboard-inset'),
    };
  }

  beforeEach(() => {
    window.scrollTo = vi.fn();
    vi.spyOn(root, 'clientHeight', 'get').mockReturnValue(LAYOUT_HEIGHT);
    viewport = Object.assign(new EventTarget(), {
      height: LAYOUT_HEIGHT,
      offsetTop: 0,
      scale: 1,
    });
    window.visualViewport = viewport;
    dispose = setupSessionGlobals({ windowImpl: window, documentImpl: document });
  });

  afterEach(() => {
    dispose?.();
    delete window.visualViewport;
    vi.restoreAllMocks();
  });

  it.each([
    ['no keyboard', { height: 768 }, { open: false, height: '768px', top: '0px', inset: '0px' }],
    ['keyboard', { height: 360 }, { open: true, height: '360px', top: '0px', inset: '408px' }],
    [
      'keyboard, panned',
      { height: 360, offsetTop: 100 },
      { open: true, height: '360px', top: '100px', inset: '308px' },
    ],
    [
      'bar for a hardware keyboard',
      { height: 713 },
      { open: true, height: '713px', top: '0px', inset: '55px' },
    ],
    [
      'pinch zoom',
      { height: 384, offsetTop: 100, scale: 2 },
      { open: false, height: '768px', top: '0px', inset: '0px' },
    ],
    [
      'keyboard while zoomed',
      { height: 180, offsetTop: 100, scale: 2 },
      { open: true, height: '360px', top: '0px', inset: '408px' },
    ],
  ])('%s', (_name, state, expected) => {
    expect(report(state)).toEqual(expected);
  });

  it('leaves nothing behind when the page goes away with the keyboard open', () => {
    report({ height: 360 });
    dispose();
    dispose = null;
    expect(root.classList.contains('pi-keyboard-open')).toBe(false);
    expect(root.style.getPropertyValue('--viewport-height')).toBe('');
  });
});
