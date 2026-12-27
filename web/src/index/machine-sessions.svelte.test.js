/* global $effect, $derived */
import { afterEach, expect, it, vi } from 'vitest';
import { flushSync } from 'svelte';
import { machineSessions, resetMachineSessionsForTests } from './machine-sessions.svelte.js';
import { raiseMachineGeneration } from '../shared/machine-generation.svelte.js';
import { row } from './session-index.test-helpers.js';

afterEach(() => {
  resetMachineSessionsForTests();
  vi.unstubAllGlobals();
});

function serve(lists) {
  const fetchImpl = vi.fn(async (url) =>
    Response.json({ epoch: 'e', seq: 1, projects: [], sessions: lists[url] || [] }),
  );
  vi.stubGlobal('fetch', fetchImpl);
  return fetchImpl;
}

it('loads each machine from itself, whatever the address bar names', async () => {
  serve({ '/api/session-index': [row('s', 'Hub')], '/m/pirc/api/session-index': [row('s', 'RC')] });
  await Promise.all([machineSessions('').index.refresh(), machineSessions('pirc').index.refresh()]);
  expect(machineSessions('').index.session('s').name).toBe('Hub');
  expect(machineSessions('pirc').index.session('s').name).toBe('RC');
});

it('keeps a list updating after the component that first asked for it is gone', async () => {
  const lists = { '/api/session-index': [row('a')] };
  serve(lists);
  // What a component shows of the list; the result unmounts it.
  const showCount = (onCount) =>
    $effect.root(() => {
      const count = $derived(machineSessions('').index.sessionsIn('/repo/a').length);
      $effect(() => onCount(count));
    });

  const unmountFirst = showCount(() => {});
  flushSync();
  unmountFirst();

  let shown;
  const unmountSecond = showCount((count) => (shown = count));
  await machineSessions('').index.refresh();
  flushSync();
  expect(shown).toBe(1);

  lists['/api/session-index'] = [row('a'), row('b')];
  await machineSessions('').index.refresh();
  flushSync();
  expect(shown).toBe(2);
  unmountSecond();
});

it('marks a run that ended while its session was not open, on its own machine only', () => {
  const hub = machineSessions('');
  const pirc = machineSessions('pirc');
  hub.open('s');
  for (const sessions of [hub, pirc]) {
    sessions.applySnapshot({ ids: ['s', 't'], statuses: { s: { project: '/r' } } });
    sessions.applyDelta({ id: 's', running: false });
  }
  expect([...hub.unseenDone]).toEqual([]);
  expect([...pirc.unseenDone]).toEqual(['s']);
  hub.applySnapshot({ ids: [], statuses: {} });
  expect([...hub.unseenDone]).toEqual(['t']);
  pirc.open('s');
  expect([...pirc.unseenDone]).toEqual([]);
  expect([...pirc.running]).toEqual([['t', '']]);
});

it('starts at the session last open there, else at the newest one that exists', async () => {
  serve({
    '/api/session-index': [
      row('old', 'Old', '/r', '2026-01-01T00:00:00Z'),
      row('new', 'New', '/r', '2026-01-02T00:00:00Z'),
    ],
  });
  const hub = machineSessions('');
  expect(hub.startSessionId()).toBe('');
  hub.open('gone');
  hub.open('');
  expect(hub.startSessionId()).toBe('gone');
  await hub.index.refresh();
  hub.index.projects = () => [{ path: '/r' }];
  expect(hub.startSessionId()).toBe('new');
  hub.open('old');
  expect(hub.startSessionId()).toBe('old');
});

it('starts afresh when another computer answers under the id', async () => {
  let answer;
  vi.stubGlobal('fetch', () => new Promise((resolve) => (answer = resolve)));
  const old = machineSessions('pirc');
  const loading = old.index.refresh();
  old.open('s');
  old.cwd = '/r';
  raiseMachineGeneration('pirc');
  const fresh = machineSessions('pirc');
  // The old computer's list arrives only now.
  answer(Response.json({ epoch: 'e', seq: 1, projects: [], sessions: [row('s')] }));
  await loading;
  expect(fresh.index.session('s')).toBeUndefined();
  expect(fresh.startSessionId()).toBe('');
  expect(fresh.cwd).toBe('');
});
