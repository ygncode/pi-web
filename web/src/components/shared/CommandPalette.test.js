import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, fireEvent } from '@testing-library/svelte';
import CommandPalette, { normalizePaletteSession } from './CommandPalette.svelte';
import { SessionIndex } from '../../index/session-index.svelte.js';
import { loadedIndex, row } from '../../index/session-index.test-helpers.js';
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
    ).toEqual(['Ship two', 'Ship one']);
    expect(document.querySelector('.palette-result--selected').textContent).toContain('Ship one');
  });

  it('only renders supported session actions', () => {
    const { container } = render(CommandPalette);
    expect(container.querySelector('[data-new-session-btn]')).toBeTruthy();
    expect(container.querySelector('[data-import-session-btn]')).toBeNull();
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
        (el) => el.querySelector('.palette-result-machine')?.textContent,
      ),
    ).toEqual(['Pi RC', undefined, undefined, 'Pi RC']);
    expect(
      [...document.querySelectorAll('.palette-result[data-palette-session-machine]')].map(
        (el) => el.dataset.paletteSessionMachine,
      ),
    ).toEqual(['pirc', '', '', 'pirc']);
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
      { ...pirc, status: 'offline', index: new SessionIndex(), running: new Map() },
    ];
    await open();
    await search('ship');
    expect(titles()).toEqual(['Ship here', 'Ship hidden']);
    expect(document.querySelector('[data-palette-missing-machine]').textContent).toMatch(
      /Pi RC\s*Offline/,
    );
  });

  it('keeps to this machine when the view is off', async () => {
    showAllMachines(false);
    await open();
    await search('ship');
    expect(titles()).toEqual(['Ship here', 'Ship hidden']);
    expect(document.querySelector('[data-palette-session-machine]')).toBeNull();
  });
});
