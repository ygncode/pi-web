import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { tick } from 'svelte';
import { cleanup, render, screen, fireEvent } from '@testing-library/svelte';
import CommandPalette, { normalizePaletteSession } from './CommandPalette.svelte';
import { SessionIndex } from '../../index/session-index.svelte.js';
import { loadedIndex, row } from '../../index/session-index.test-helpers.js';
import { SYSTEM_USAGE_KEY } from '../../shared/system-usage.js';
import { isFlowOpen, closeFlow } from '../../session/swarm-flow.svelte.js';
import { addMachineSheet } from '../../shared/machines-store.svelte.js';
import { otherMachines, showAllMachines } from '../../index/other-machines.svelte.js';
import {
  jsonResponse,
  pirc,
  resetMachines,
  setMachines,
} from '../machines/machines.test-helpers.js';
import {
  getSessionPaletteApi,
  openSessionPalette,
  setSessionPaletteApi,
} from '../../shared/command-palette-runtime.js';

afterEach(() => {
  cleanup();
  setSessionPaletteApi(null);
  delete window.__piOpenSessionPalette;
  delete window.__piSessionPalette;
});

describe('CommandPalette', () => {
  it('normalizes sessions', () => {
    const session = normalizePaletteSession({ ID: 'abc', Name: 'Fix bug', Project: '/repo' });
    expect(session.href).toBe('/session?id=abc');
  });

  it('opens through the window bridge and navigates a selected session', async () => {
    const { index } = await loadedIndex({ sessions: [row('s1', 'Session one')] });
    const seen = [];
    render(CommandPalette, {
      props: {
        index,
        navigate: (url) => seen.push(url),
      },
    });
    await window.__piOpenSessionPalette();
    await screen.findByText('Session one');
    await fireEvent.click(screen.getByText('Session one'));
    expect(seen).toEqual(['/session?id=s1']);
  });

  it('offers the swarm as a picture only in a session that leads one', async () => {
    const { index } = await loadedIndex({
      sessions: [row('lead', 'Lead'), { ...row('part', 'Part'), startedBy: 'lead' }],
    });
    const { rerender } = render(CommandPalette, { props: { index, openSessionId: 'part' } });
    const action = () => document.querySelector('[data-palette-swarm-flow]');
    expect(action()).toBeNull();

    await rerender({ index, openSessionId: 'lead' });
    await openSessionPalette();
    expect(action().textContent).toContain('Ctrl+Shift+E');
    await fireEvent.click(action());
    expect(isFlowOpen('', 'lead')).toBe(true);
    expect(document.querySelector('#sessionPalette.open')).toBeNull();
    closeFlow('', 'lead');
  });

  it('registers the explicit session palette runtime API', async () => {
    const { index } = await loadedIndex({ sessions: [row('s1', 'Session one')] });
    render(CommandPalette, {
      props: {
        index,
      },
    });
    expect(getSessionPaletteApi()).toBeTruthy();
    await openSessionPalette();
    expect(await screen.findByText('Session one')).toBeTruthy();
  });

  it('shows the configured running animation beside active sessions', async () => {
    const { index } = await loadedIndex({ sessions: [row('s1', 'Session one')] });
    const { container } = render(CommandPalette, {
      props: {
        index,
        runningSessionIds: new Set(['s1']),
      },
    });
    await openSessionPalette();
    await screen.findByText('Session one');

    const spinner = container.querySelector('[data-running-spinner]');
    expect(spinner).toBeTruthy();
    expect(spinner.textContent).not.toBe('');
    expect(spinner.style.fontFamily).toContain('runcat');
  });

  it('updates while open and keeps the selected session selected', async () => {
    const { index, send } = await loadedIndex({ sessions: [row('s1', 'Ship one')] });
    render(CommandPalette, { props: { index, getCwd: () => '/repo/a' } });
    await openSessionPalette();
    const input = document.getElementById('session-palette-search');
    await fireEvent.input(input, { target: { value: 'ship' } });
    await fireEvent.keyDown(window, { key: 'ArrowDown' });
    expect(document.querySelector('.palette-result--selected').textContent).toContain('Ship one');

    const later = '2026-02-01T00:00:00Z';
    send({ type: 'upsert', session: row('s2', 'Ship two', '/repo/a', later) });
    send({ type: 'upsert', session: row('s3', 'Unrelated', '/repo/a', later) });
    send({ type: 'upsert', session: row('s4', 'Ship elsewhere', '/repo/b', later) });
    await screen.findByText('Ship two');
    expect(
      [...document.querySelectorAll('.palette-result-title')].map((el) => el.textContent),
    ).toEqual(['Ship two', 'Ship elsewhere', 'Ship one']);
    expect(document.querySelector('.palette-result--selected').textContent).toContain('Ship one');
  });

  it('only renders supported session actions', () => {
    const { container } = render(CommandPalette);
    expect(container.querySelector('[data-new-session-btn]')).toBeTruthy();
    expect(container.querySelector('[data-import-session-btn]')).toBeNull();
  });
});

describe('CommandPalette machine shortcuts', () => {
  const names = ['pirc', 'personal-mac', ...Array.from({ length: 8 }, (_, i) => `box-${i}`)];
  const machines = names.map((name) => ({ ...pirc, id: name, name }));
  const hintsShown = () => !!document.querySelector('.palette-machines--keys');
  const row = (id) => document.querySelector(`[data-palette-machine="${id}"]`);
  const ctrlDown = () => fireEvent.keyDown(window, { key: 'Control', ctrlKey: true });
  const wait = async (ms) => {
    vi.advanceTimersByTime(ms);
    await tick();
  };

  beforeEach(async () => {
    vi.useFakeTimers();
    setMachines(machines);
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse({ self: { name: 'mini' }, machines })),
    );
    const { index } = await loadedIndex({ sessions: [] });
    render(CommandPalette, { index });
    await openSessionPalette();
  });

  afterEach(() => {
    addMachineSheet.open = false;
    resetMachines();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('shows the keys after a short hold, until the key is released', async () => {
    await ctrlDown();
    await wait(399);
    expect(hintsShown()).toBe(false);
    await wait(1);
    expect(hintsShown()).toBe(true);
    await fireEvent.keyUp(window, { key: 'Control' });
    expect(hintsShown()).toBe(false);
  });

  it('shows no keys after a short press', async () => {
    await ctrlDown();
    await wait(200);
    await fireEvent.keyUp(window, { key: 'Control' });
    await wait(1000);
    expect(hintsShown()).toBe(false);
  });

  it('hides the keys when the window loses focus', async () => {
    await ctrlDown();
    await wait(400);
    expect(hintsShown()).toBe(true);
    await fireEvent.blur(window);
    expect(hintsShown()).toBe(false);
  });

  it('hides the keys with the palette, and shows them when it opens with the key held', async () => {
    await ctrlDown();
    await wait(400);
    await fireEvent.keyDown(window, { key: 'Escape', ctrlKey: true });
    await openSessionPalette();
    expect(hintsShown()).toBe(false);
    await wait(400);
    expect(hintsShown()).toBe(true);
  });

  it('gives the first nine machines a key, and announces it', () => {
    expect(row('pirc').getAttribute('aria-keyshortcuts')).toBe('Control+1');
    expect(row('box-6').getAttribute('aria-keyshortcuts')).toBe('Control+9');
    expect(row('box-7').hasAttribute('aria-keyshortcuts')).toBe(false);
    expect(row('box-7').querySelector('kbd')).toBeNull();
  });

  it('switches once to the machine with that number, without waiting for the hint', async () => {
    const clicked = vi.fn((event) => event.preventDefault());
    row('personal-mac').addEventListener('click', clicked);
    const press = { key: '2', ctrlKey: true };
    expect(await fireEvent.keyDown(window, press)).toBe(false);
    expect(document.querySelector('#sessionPalette.open')).toBeNull();
    // Unhandled, the repeats would switch the browser's tab.
    cleanup();
    expect(await fireEvent.keyDown(window, { ...press, repeat: true })).toBe(false);
    expect(clicked).toHaveBeenCalledTimes(1);
    expect(await fireEvent.keyDown(window, press)).toBe(true);
    expect(await fireEvent.keyDown(window, { ...press, repeat: true })).toBe(true);
  });

  it('counts the machines the search left over', async () => {
    const clicked = vi.fn((event) => event.preventDefault());
    row('personal-mac').addEventListener('click', clicked);
    await fireEvent.input(document.getElementById('session-palette-search'), {
      target: { value: 'personal' },
    });
    expect(await fireEvent.keyDown(window, { key: '2', ctrlKey: true })).toBe(true);
    await fireEvent.keyDown(window, { key: '1', ctrlKey: true });
    expect(clicked).toHaveBeenCalledTimes(1);
  });

  it('leaves the keys for editing text alone', async () => {
    for (const key of ['a', 'c', 'v', 'x', 'z', 'ArrowLeft']) {
      expect(await fireEvent.keyDown(window, { key, ctrlKey: true })).toBe(true);
    }
  });

  it('opens Add machine by its key, only while the palette is open', async () => {
    const press = { key: 'K', ctrlKey: true, shiftKey: true };
    expect(
      document.querySelector('[data-palette-add-machine]').getAttribute('aria-keyshortcuts'),
    ).toBe('Control+Shift+K');
    await fireEvent.keyDown(window, press);
    expect(addMachineSheet.open).toBe(true);
    expect(document.querySelector('#sessionPalette.open')).toBeNull();
    addMachineSheet.open = false;
    await fireEvent.keyDown(window, press);
    expect(addMachineSheet.open).toBe(false);
  });

  it('has nothing about machines before one is added', async () => {
    setMachines([]);
    await tick();
    expect(document.querySelector('[data-palette-add-machine]')).toBeNull();
    await fireEvent.keyDown(window, { key: 'K', ctrlKey: true, shiftKey: true });
    expect(addMachineSheet.open).toBe(false);
  });
});

describe('CommandPalette CPU and memory use', () => {
  const machine = (id, status = 'ready') => ({ ...pirc, id, name: id, status });
  const machines = [
    machine('pirc'),
    machine('old'),
    machine('slow'),
    machine('off', 'offline'),
    machine('no-model', 'pi_not_ready'),
  ];
  const link = (id) => document.querySelector(`[data-palette-machine="${id}"]`);
  const shown = (id) =>
    link(id).querySelector('.machine-usage--known')?.textContent.replace(/\s+/g, ' ').trim();
  const description = (id) =>
    document.getElementById(link(id).getAttribute('aria-describedby'))?.textContent;
  const asked = (id) =>
    fetch.mock.calls.filter(([url]) => url === `/m/${id}/api/system-usage`).length;
  const search = (value) =>
    fireEvent.input(document.getElementById('session-palette-search'), { target: { value } });
  const wait = async (ms) => {
    await vi.advanceTimersByTimeAsync(ms);
    await tick();
  };
  let reply;

  beforeEach(async () => {
    vi.useFakeTimers();
    setMachines(machines);
    reply = {
      pirc: () => jsonResponse({ cpuPercent: 7.4, memoryPercent: 58.6 }),
      old: () => jsonResponse({ error: 'not found' }, 404),
      slow: () => new Promise(() => {}),
    };
    vi.stubGlobal(
      'fetch',
      vi.fn((url, { signal } = {}) => {
        const id = /^\/m\/(.+)\/api\/system-usage$/.exec(url)?.[1];
        if (!id) return Promise.resolve(jsonResponse({ self: { name: 'mini' }, machines }));
        return new Promise((resolve, reject) => {
          signal.addEventListener('abort', () => reject(signal.reason));
          Promise.resolve(reply[id]()).then(resolve);
        });
      }),
    );
    const { index } = await loadedIndex({ sessions: [] });
    render(CommandPalette, { index });
  });

  afterEach(() => {
    cleanup();
    localStorage.removeItem(SYSTEM_USAGE_KEY);
    resetMachines();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('asks the ready machines at once, and only while it is open', async () => {
    await wait(5000);
    expect(fetch).not.toHaveBeenCalled();
    await openSessionPalette();
    await wait(0);
    expect(machines.map(({ id }) => asked(id))).toEqual([1, 1, 1, 0, 0]);
    expect(shown('pirc')).toBe('CPU 7% MEM 59%');
    await wait(2000);
    expect(asked('pirc')).toBe(2);
    getSessionPaletteApi().close();
    await wait(6000);
    expect(asked('pirc')).toBe(2);
  });

  it('asks a machine that gives no numbers once, until it opens again', async () => {
    await openSessionPalette();
    await wait(12_000);
    await search('nothing');
    await search('');
    await wait(4000);
    expect([asked('old'), asked('slow')]).toEqual([1, 1]);
    expect(shown('old')).toBeUndefined();
    expect(link('old').textContent).toContain('Ready');
    getSessionPaletteApi().close();
    await tick();
    await openSessionPalette();
    await wait(0);
    expect([asked('old'), asked('slow')]).toEqual([2, 2]);
  });

  it('on the website, a row that a search hides and shows again is not asked more often', async () => {
    document.head.insertAdjacentHTML('beforeend', '<meta name="pi-web-service" content="1">');
    try {
      await openSessionPalette();
      for (let second = 0; second < 120; second++) {
        await search(second % 2 ? '' : 'nothing');
        await wait(1000);
        expect(asked('pirc')).toBeLessThanOrEqual(1 + Math.floor((second + 1) / 5));
      }
      expect(asked('pirc')).toBeGreaterThan(5);
      expect(asked('pirc')).toBeLessThanOrEqual(12);
      await search('');
      await wait(60_000);
      expect(asked('pirc')).toBe(12);
      expect(link('pirc').textContent).toContain('Ready');
      getSessionPaletteApi().close();
      await tick();
      await openSessionPalette();
      await wait(0);
      expect(asked('pirc')).toBe(13);
    } finally {
      document.head.querySelector('meta[name="pi-web-service"]').remove();
    }
  });

  it('takes a number away before it is old', async () => {
    await openSessionPalette();
    await wait(0);
    reply.pirc = () => new Promise(() => {});
    await wait(3900);
    expect(shown('pirc')).toBeDefined();
    await wait(200);
    expect(shown('pirc')).toBeUndefined();
    expect(description('pirc')).toBe('');
  });

  it('does not switch between numbers and Ready for a slow machine', async () => {
    reply.pirc = () =>
      new Promise((resolve) =>
        setTimeout(() => resolve(jsonResponse({ cpuPercent: 7, memoryPercent: 59 })), 3000),
      );
    await openSessionPalette();
    const seen = [];
    for (let second = 0; second < 20; second++) {
      await wait(1000);
      const now = shown('pirc') ? 'numbers' : 'Ready';
      if (seen.at(-1) !== now) seen.push(now);
    }
    expect(seen).toEqual(['Ready', 'numbers', 'Ready']);
    expect(asked('pirc')).toBe(2);
    getSessionPaletteApi().close();
    await tick();
    await openSessionPalette();
    await wait(3000);
    expect(shown('pirc')).toBeDefined();
  });

  it('takes the numbers away at once when the next answer is an error', async () => {
    await openSessionPalette();
    await wait(0);
    reply.pirc = () => jsonResponse({ code: 'machine_offline' }, 502);
    await wait(2000);
    expect(shown('pirc')).toBeUndefined();
  });

  it('follows the setting', async () => {
    localStorage.setItem(SYSTEM_USAGE_KEY, 'false');
    await openSessionPalette();
    await wait(4000);
    expect(asked('pirc')).toBe(0);
    expect(link('pirc').querySelector('.machine-usage')).toBeNull();
  });

  it('describes a row in words, without a change while the row has the focus', async () => {
    await openSessionPalette();
    await wait(0);
    expect(description('pirc')).toBe('CPU and memory in use on pirc: 7%, 59%');
    link('pirc').focus();
    reply.pirc = () => jsonResponse({ cpuPercent: 80, memoryPercent: 60 });
    await wait(2000);
    expect(shown('pirc')).toBe('CPU 80% MEM 60%');
    expect(description('pirc')).toContain('7%, 59%');
    link('pirc').blur();
    await wait(2000);
    expect(description('pirc')).toContain('80%, 60%');
    expect(link('off').hasAttribute('aria-describedby')).toBe(false);
  });
});

describe('CommandPalette with every machine shown', () => {
  const day = (n) => `2026-01-0${n}T00:00:00Z`;
  const titles = () =>
    [...document.querySelectorAll('.palette-results .palette-result-title')].map(
      (el) => el.textContent,
    );
  const search = (value) =>
    fireEvent.input(document.getElementById('session-palette-search'), { target: { value } });
  let own;
  let remote;

  beforeEach(async () => {
    setMachines([pirc]);
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse({ self: { name: 'mini' }, machines: [pirc] })),
    );
    own = await loadedIndex({
      sessions: [
        row('same', 'Ship here', '/repo/a', day(2)),
        row('s2', 'Ship hidden', '/repo/a', day(1)),
      ],
      projects: [{ path: '/repo/a', enabled: false }],
      filterEnabled: true,
    });
    remote = await loadedIndex({
      sessions: [
        row('same', 'Ship there', '/repo/a', day(3)),
        row('r2', 'Ship old', '/srv', '2025-01-01T00:00:00Z'),
      ],
    });
    otherMachines.machines = [{ ...pirc, index: remote.index, running: new Map() }];
  });

  afterEach(() => {
    otherMachines.machines = [];
    showAllMachines(true);
    resetMachines();
    vi.unstubAllGlobals();
  });

  const open = async (props = {}) => {
    render(CommandPalette, { index: own.index, getCwd: () => '/repo/a', ...props });
    await openSessionPalette();
  };

  it('stays in the open project until something is typed, then searches everything', async () => {
    const navigate = vi.fn();
    await open({ navigate });
    expect(titles()).toEqual(['Ship here', 'Ship hidden']);
    await search('ship');
    expect(titles()).toEqual(['Ship there', 'Ship here', 'Ship hidden', 'Ship old']);
    expect(
      [...document.querySelectorAll('.palette-results .palette-result')].map(
        (el) => el.querySelector('[data-palette-session-machine]')?.textContent,
      ),
    ).toEqual(['Pi RC', undefined, undefined, 'Pi RC']);
    await fireEvent.click(screen.getByText('Ship there'));
    expect(navigate).toHaveBeenCalledWith('/m/pirc/session?id=same');
  });

  it('links to the hub from a page on another machine', async () => {
    window.history.replaceState({}, '', '/m/pirc/session?id=x');
    otherMachines.machines = [
      { id: '', name: 'mini', status: 'ready', index: remote.index, running: new Map() },
    ];
    const navigate = vi.fn();
    await open({ navigate });
    await search('ship there');
    await fireEvent.keyDown(window, { key: 'Enter' });
    expect(navigate).toHaveBeenCalledWith('/session?id=same');
  });

  it('marks and selects the same id on two machines separately', async () => {
    otherMachines.machines[0].running = new Map([['same', '/repo/a']]);
    await open({ runningSessionIds: new Set() });
    await search('ship');
    const running = document.querySelectorAll('[data-running-spinner]');
    expect(running).toHaveLength(1);
    expect(running[0].closest('.palette-result').textContent).toContain('Ship there');

    await fireEvent.keyDown(window, { key: 'ArrowDown' });
    await fireEvent.keyDown(window, { key: 'ArrowDown' });
    const selected = () =>
      [...document.querySelectorAll('.palette-result--selected')].map(
        (el) => el.querySelector('.palette-result-title').textContent,
      );
    expect(selected()).toEqual(['Ship here']);
    remote.send({ type: 'upsert', session: row('r3', 'Ship newest', '/srv', day(4)) });
    await screen.findByText('Ship newest');
    expect(selected()).toEqual(['Ship here']);
  });

  it('names an offline machine without hiding the other results', async () => {
    otherMachines.machines = [
      {
        ...pirc,
        status: 'offline',
        index: new SessionIndex({ fetchSnapshot: () => new Promise(() => {}) }),
        running: new Map(),
      },
    ];
    await open();
    await search('ship');
    expect(titles()).toEqual(['Ship here', 'Ship hidden']);
    expect(document.querySelector('[data-palette-missing-machine]').textContent).toMatch(
      /Pi RC\s*Offline/,
    );
  });

  it('searches every project of one computer, and names the other ones', async () => {
    resetMachines();
    otherMachines.machines = [];
    own.send({
      type: 'upsert',
      session: row('s3', 'Ship elsewhere', '/srv/api', day(3)),
      projectEnabled: true,
    });
    own.send({
      type: 'upsert',
      session: row('s4', 'Ship unseen', '/srv/secret', day(4)),
      projectEnabled: false,
    });
    await open();
    expect(titles()).toEqual(['Ship here', 'Ship hidden']);
    await search('ship');
    // The open project is searched although it is hidden, another hidden one is not.
    expect(titles()).toEqual(['Ship elsewhere', 'Ship here', 'Ship hidden']);
    const metas = [...document.querySelectorAll('.palette-results .palette-result-meta')];
    expect(metas.map((el) => el.textContent.split(' · ')[0] === 'api')).toEqual([
      true,
      false,
      false,
    ]);
  });

  it('keeps to this machine when the view is off', async () => {
    showAllMachines(false);
    await open();
    await search('ship');
    expect(titles()).toEqual(['Ship here', 'Ship hidden']);
  });
});
