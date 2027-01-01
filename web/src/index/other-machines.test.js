import { flushSync } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { resetMachineSessionsForTests } from './machine-sessions.svelte.js';
import { raiseMachineGeneration } from '../shared/machine-generation.svelte.js';
import { machinesStore } from '../shared/machines-store.svelte.js';
import { createStatusEvents } from '../shared/status-events.js';
import {
  otherMachines,
  showAllMachines,
  startOtherMachines,
  syncOtherMachines,
} from './other-machines.svelte.js';

afterEach(() => {
  machinesStore.machines = [];
  showAllMachines(true);
  syncOtherMachines();
  resetMachineSessionsForTests();
  window.history.replaceState({}, '', '/');
  vi.unstubAllGlobals();
});

it('lists every machine but the one being viewed', async () => {
  const fetchImpl = vi.fn(async () => Response.json({ sessions: [], projects: [] }));
  vi.stubGlobal('fetch', fetchImpl);
  window.history.replaceState({}, '', '/m/pirc/');
  machinesStore.self = { name: 'mini' };
  machinesStore.machines = [
    { id: 'pirc', name: 'pirc', status: 'ready' },
    { id: 'work', name: 'work', status: 'offline' },
  ];
  syncOtherMachines();
  expect(otherMachines.machines.map(({ id }) => id)).toEqual(['', 'work']);
  await vi.waitFor(() =>
    expect(fetchImpl.mock.calls.map(([url]) => url)).toEqual([
      '/api/session-index',
      '/m/work/api/session-index',
    ]),
  );
  showAllMachines(false);
  syncOtherMachines();
  expect(otherMachines.machines).toEqual([]);
});

describe('startOtherMachines', () => {
  class FakeEventSource {
    static all = [];
    constructor(url) {
      Object.assign(this, { url, listeners: {}, closed: false });
      FakeEventSource.all.push(this);
    }
    addEventListener(name, fn) {
      (this.listeners[name] ||= []).push(fn);
    }
    close() {
      this.closed = true;
    }
    emit(name, data) {
      for (const fn of this.listeners[name] || []) fn({ data: JSON.stringify(data) });
    }
  }
  const open = () => FakeEventSource.all.filter((stream) => !stream.closed);
  const openUrls = () => open().map(({ url }) => url);
  const send = (machine, event, data) => open()[0].emit('machine-event', { machine, event, data });
  const other = (id) => otherMachines.machines.find((machine) => machine.id === id);

  let disposers;
  let fetchImpl;
  let hubList;

  beforeEach(() => {
    FakeEventSource.all = [];
    disposers = [];
    machinesStore.self = { name: 'mini' };
    hubList = [
      { id: 'pirc', name: 'pirc', status: 'ready' },
      { id: 'work', name: 'work', status: 'ready' },
    ];
    fetchImpl = vi.fn(async (url) =>
      url === '/api/machines'
        ? Response.json({ self: { name: 'mini' }, machines: hubList })
        : Response.json({ epoch: 'e', seq: 1, sessions: [], projects: [] }),
    );
    vi.stubGlobal('fetch', fetchImpl);
  });

  afterEach(() => {
    for (const dispose of disposers) dispose();
    flushSync();
  });

  function start(path = '/') {
    window.history.replaceState({}, '', path);
    const onDelta = vi.fn();
    const page = createStatusEvents({ EventSourceImpl: FakeEventSource, onDelta });
    page.connect();
    const stop = startOtherMachines({ EventSourceImpl: FakeEventSource });
    disposers.push(stop, page.cleanup);
    flushSync();
    return { onDelta, stop };
  }

  function loadList() {
    machinesStore.machines = hubList;
    flushSync();
  }

  it.each([
    ['the hub', '/', '/events?id=__all__', '/api/machines/events?page='],
    ['a remote', '/m/pirc/', '/m/pirc/events?id=__all__', '/api/machines/events?page=pirc'],
  ])('keeps exactly one __all__ stream open on %s', (_, path, own, merged) => {
    const { onDelta, stop } = start(path);
    expect(openUrls()).toEqual([own]);
    loadList();
    expect(openUrls()).toEqual([merged]);
    open()[0].emit('status-delta', { id: 'a', running: true });
    expect(onDelta).toHaveBeenCalledOnce();

    showAllMachines(false);
    flushSync();
    expect(openUrls()).toEqual([own]);
    showAllMachines(true);
    flushSync();
    expect(openUrls()).toEqual([merged]);
    stop();
    expect(openUrls()).toEqual([own]);
    open()[0].emit('status-delta', { id: 'a', running: false });
    expect(onDelta).toHaveBeenCalledTimes(2);
  });

  it('gives each event to its own machine', async () => {
    start('/m/pirc/');
    loadList();
    await vi.waitFor(() => expect(other('').index.loaded && other('work').index.loaded).toBe(true));
    send('work', 'status-snapshot', { running: ['a', 'b'], statuses: { a: { project: '/r' } } });
    send('', 'status-delta', { id: 'a', running: true, project: '/hub' });
    send('work', 'status-delta', { id: 'b', running: false });
    send('gone', 'status-delta', { id: 'x', running: true });
    expect([...other('work').running]).toEqual([['a', '/r']]);
    expect([...other('').running]).toEqual([['a', '/hub']]);

    const session = { id: 's', name: 'Fix bug', project: '/r' };
    send('work', 'session-index', {
      type: 'upsert',
      epoch: 'e',
      seq: 2,
      session,
      projectEnabled: true,
    });
    expect(other('work').index.allSessions()).toMatchObject([session]);
    expect(other('').index.allSessions()).toEqual([]);
  });

  it('shows a machine going offline and coming back, keeping its list', async () => {
    start();
    loadList();
    await vi.waitFor(() => expect(other('work').index.loaded).toBe(true));
    send('work', 'status-snapshot', { running: ['a'] });
    hubList = [hubList[0], { ...hubList[1], status: 'unauthorized' }];
    send('work', 'connection', { online: false });
    expect(other('work').status).toBe('offline');
    expect(other('work').running.size).toBe(0);
    expect(other('work').index.loaded).toBe(true);
    expect(other('pirc').status).toBe('ready');
    // The hub knows why.
    await vi.waitFor(() => expect(other('work').status).toBe('unauthorized'));
    send('work', 'connection', { online: true });
    expect(other('work').status).toBe('ready');
  });

  it('asks for a fresh snapshot when another computer takes over an id', async () => {
    start();
    loadList();
    const [first] = open();
    machinesStore.machines = [{ ...hubList[0], url: 'https://new' }, hubList[1]];
    flushSync();
    // The router notices the new address only after the list has changed.
    raiseMachineGeneration('pirc');
    flushSync();
    expect(first.closed).toBe(true);
    send('pirc', 'status-snapshot', { running: ['a'] });
    expect([...other('pirc').running.keys()]).toEqual(['a']);
  });

  it('picks up a machine added in another tab, with a fresh snapshot', async () => {
    start();
    loadList();
    const [first] = open();
    hubList = [...hubList, { id: 'new', name: 'new', status: 'ready' }];
    send('new', 'connection', { online: true });
    await vi.waitFor(() => expect(other('new')).toBeTruthy());
    await vi.waitFor(() => expect(first.closed).toBe(true));
    expect(openUrls()).toEqual(['/api/machines/events?page=']);
  });
});
