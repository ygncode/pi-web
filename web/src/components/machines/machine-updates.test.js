// Settings → Machines: versions and updates.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import MachinesSettings from './MachinesSettings.svelte';
import { confirmRequest, settleConfirm } from '../../shared/confirm-dialog.svelte.js';
import { jsonResponse, pirc, resetMachines } from './machines.test-helpers.js';

const laptop = { ...pirc, id: 'laptop', name: 'Laptop', status: 'offline', version: '' };
const release = {
  current: 'v0.0.1-beta.44',
  latest: '0.0.1-beta.99',
  hasUpdate: true,
  isDev: false,
  runningSessions: [],
};

const q = (selector) => document.querySelector(selector);
const row = (id) => q(`[data-machine-row="${id}"]`);
const updateButton = (id) => row(id).querySelector('[data-machine-update]');
const resultOf = (id) => row(id).querySelector('[data-machine-update-result]');
const message = () => confirmRequest.current?.message;

let versions;
let run;
let answer; // for POST /api/machines/update
let posts;
let hubDown;
let reload;

beforeEach(() => {
  versions = [
    { ...release, id: '', name: 'mini', canRestart: true },
    { ...release, id: 'pirc', name: 'Pi RC' },
  ];
  run = null;
  posts = [];
  hubDown = false;
  reload = vi.fn();
  answer = () => {
    run = runOf({ id: 'pirc', state: 'installing', to: release.latest });
    return jsonResponse({ update: run }, 202);
  };
  vi.useFakeTimers({ shouldAdvanceTime: true });
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url, init = {}) => {
      if (hubDown) throw new TypeError('Failed to fetch');
      if (init.method === 'POST') posts.push({ url, body: init.body && JSON.parse(init.body) });
      if (url === '/api/machines') {
        return jsonResponse({ self: { name: 'mini' }, machines: [pirc, laptop] });
      }
      if (url === '/api/machines/versions') return jsonResponse({ machines: versions });
      if (url === '/api/machines/update') {
        return init.method === 'POST' ? answer() : jsonResponse({ update: run });
      }
      throw new Error(`unexpected ${url}`);
    }),
  );
});

afterEach(() => {
  cleanup();
  settleConfirm(false);
  resetMachines();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const runOf = (...machines) => ({ startedAt: new Date().toISOString(), machines });
const finished = (...machines) => ({
  ...runOf(...machines.map((machine) => ({ state: 'done', to: release.latest, ...machine }))),
  finishedAt: new Date().toISOString(),
});

async function open() {
  render(MachinesSettings, { onSaved: () => {}, reload });
  await waitFor(() => expect(row('pirc')).not.toBeNull());
  await waitFor(() => expect(row('').textContent).toMatch(/beta|dev/));
}

const nextPoll = () => vi.advanceTimersByTimeAsync(1600);

describe('versions', () => {
  it('shows every machine, this one first, and only offers what can be updated', async () => {
    versions = [
      { ...release, id: '', name: 'mini', current: 'v0.0.1-beta.99', hasUpdate: false },
      { ...release, id: 'pirc', name: 'Pi RC' },
      { id: 'laptop', name: 'Laptop', runningSessions: [], error: 'offline' },
    ];
    await open();
    expect(
      [...document.querySelectorAll('[data-machine-row]')].map((el) => el.dataset.machineRow),
    ).toEqual(['', 'pirc', 'laptop']);
    expect(row('').textContent).toContain('v0.0.1-beta.99');
    expect(row('').textContent).toContain('Up to date');
    expect(updateButton('')).toBeNull();
    expect(row('pirc').textContent).toContain('v0.0.1-beta.44');
    expect(row('pirc').textContent).toContain('Update available: v0.0.1-beta.99');
    expect(updateButton('pirc').disabled).toBe(false);
    expect(row('laptop').textContent).toContain('Offline');
    expect(updateButton('laptop')).toBeNull();
    expect(q('[data-machines-update-all]')).toBeNull();
  });

  it('never offers to update a development build', async () => {
    versions[0] = { ...versions[0], current: 'dev', isDev: true };
    await open();
    expect(row('').textContent).toContain('Development build');
    expect(updateButton('')).toBeNull();
  });

  it('asks every machine to look for a release', async () => {
    await open();
    await fireEvent.click(q('[data-machines-check-updates]'));
    await waitFor(() =>
      expect(posts).toEqual([{ url: '/api/machines/versions', body: undefined }]),
    );
  });
});

describe('confirming', () => {
  it('warns about the sessions running now, and sends exactly those', async () => {
    await open();
    versions[1] = { ...versions[1], runningSessions: ['a.jsonl', 'b.jsonl'] };
    await fireEvent.click(updateButton('pirc'));
    await waitFor(() => expect(message()).toContain('will be stopped on Pi RC: 2'));
    expect(confirmRequest.current.danger).toBe(true);
    // beta.44 cannot say whether a service runs it.
    expect(message()).toContain('by hand on Pi RC, it stays off');
    expect(posts).toEqual([]);
    settleConfirm(true);
    await waitFor(() => expect(posts).toHaveLength(1));
    expect(posts[0]).toEqual({
      url: '/api/machines/update',
      body: { machines: [{ id: 'pirc', stopSessions: ['a.jsonl', 'b.jsonl'] }] },
    });
  });

  it('names the open terminals, and sends exactly those', async () => {
    versions[1] = { ...versions[1], openTerminals: ['T1', 'T2'], backgroundJobs: 3 };
    await open();
    await fireEvent.click(updateButton('pirc'));
    await waitFor(() =>
      expect(message()).toContain('Open terminals that will be ended on Pi RC: 2.'),
    );
    expect(message()).toContain('Background jobs that may end on Pi RC: 3.');
    expect(message()).not.toContain('Running sessions');
    expect(message()).toContain('Programs that pi started in the background may end too.');
    expect(confirmRequest.current.danger).toBeTruthy();
    settleConfirm(true);
    await waitFor(() => expect(posts).toHaveLength(1));
    expect(posts[0].body.machines).toEqual([
      { id: 'pirc', stopSessions: [], endTerminals: ['T1', 'T2'] },
    ]);
  });

  it.each([
    ['has none', []],
    ['has a version that does not report them', undefined],
  ])('says nothing about terminals when the machine %s', async (_, openTerminals) => {
    versions[1] = { ...versions[1], openTerminals };
    await open();
    await fireEvent.click(updateButton('pirc'));
    await waitFor(() => expect(message()).toContain('pi-web restarts'));
    expect(message()).not.toMatch(/terminal/i);
  });

  it('does nothing when cancelled, or when the machine is up to date by now', async () => {
    await open();
    await fireEvent.click(updateButton('pirc'));
    await waitFor(() => expect(confirmRequest.current).not.toBeNull());
    settleConfirm(false);
    await waitFor(() => expect(updateButton('pirc').disabled).toBe(false));
    versions[1] = { ...versions[1], hasUpdate: false };
    await fireEvent.click(updateButton('pirc'));
    await waitFor(() => expect(updateButton('pirc')).toBeNull());
    expect(confirmRequest.current).toBeNull();
    expect(posts).toEqual([]);
  });

  it('says so when no service would start pi-web again', async () => {
    versions[1] = {
      ...versions[1],
      canRestart: false,
      runningSessions: ['a.jsonl'],
      openTerminals: ['T1'],
    };
    await open();
    await fireEvent.click(updateButton('pirc'));
    await waitFor(() => expect(message()).toContain('restart pi-web there yourself'));
    expect(message()).not.toMatch(/will be (stopped|ended)/);
    settleConfirm(true);
    await waitFor(() => expect(posts).toHaveLength(1));
    expect(posts[0].body.machines).toEqual([{ id: 'pirc', stopSessions: [], endTerminals: [] }]);
  });

  it('lists the order of "Update all" and what it leaves out', async () => {
    versions.push(
      { id: 'laptop', name: 'Laptop', runningSessions: [], error: 'offline' },
      { ...release, id: 'work', name: 'Work', isDev: true, hasUpdate: false },
      { ...release, id: 'new', name: 'New', hasUpdate: false },
    );
    await open();
    await fireEvent.click(q('[data-machines-update-all]'));
    await waitFor(() => expect(message()).toContain('In this order: Pi RC, mini.'));
    expect(message()).toContain('Not updated: Laptop (Offline).');
    expect(message()).toContain('Not updated: Work (Development build).');
    expect(message()).not.toContain('New');
    settleConfirm(true);
    await waitFor(() => expect(posts).toHaveLength(1));
    expect(posts[0].body.machines.map(({ id }) => id).sort()).toEqual(['', 'pirc']);
  });

  it('asks once for a double click', async () => {
    await open();
    updateButton('pirc').click();
    updateButton('pirc').click();
    await waitFor(() => expect(confirmRequest.current).not.toBeNull());
    settleConfirm(true);
    await waitFor(() => expect(posts).toHaveLength(1));
    await nextPoll();
    expect(confirmRequest.current).toBeNull();
    expect(posts).toHaveLength(1);
  });
});

describe('progress', () => {
  it('follows the update and loads the new version', async () => {
    await open();
    await fireEvent.click(updateButton('pirc'));
    await waitFor(() => expect(confirmRequest.current).not.toBeNull());
    settleConfirm(true);
    await waitFor(() => expect(resultOf('pirc').textContent).toBe('Installing v0.0.1-beta.99…'));
    expect(updateButton('pirc')).toBeNull();
    expect(updateButton('').disabled).toBe(true);
    run = finished({ id: 'pirc', result: 'updated' });
    versions[1] = { ...versions[1], current: 'v0.0.1-beta.99', hasUpdate: false };
    await nextPoll();
    await waitFor(() => expect(resultOf('pirc').textContent).toBe('Updated to v0.0.1-beta.99.'));
    await waitFor(() => expect(row('pirc').textContent).toContain('Up to date'));
    expect(reload).not.toHaveBeenCalled();
  });

  it("follows another tab's update instead of starting a second one", async () => {
    await open();
    answer = () => {
      run = runOf({ id: 'pirc', state: 'restarting', to: release.latest });
      return jsonResponse({ error: 'an update is already running', update: run }, 409);
    };
    await fireEvent.click(updateButton('pirc'));
    await waitFor(() => expect(confirmRequest.current).not.toBeNull());
    settleConfirm(true);
    await waitFor(() => expect(resultOf('pirc').textContent).toBe('Restarting…'));
    expect(q('[data-machine-error]')).toBeNull();
  });

  it('follows an update whose answer was lost, without asking again', async () => {
    await open();
    answer = () => {
      run = runOf({ id: 'pirc', state: 'installing', to: release.latest });
      throw new TypeError('Failed to fetch');
    };
    await fireEvent.click(updateButton('pirc'));
    await waitFor(() => expect(confirmRequest.current).not.toBeNull());
    settleConfirm(true);
    await waitFor(() => expect(resultOf('pirc').textContent).toContain('Installing'));
    expect(q('[data-machine-error]')).toBeNull();
    run = finished({ id: 'pirc', result: 'updated', version: 'v0.0.1-beta.100' });
    await nextPoll();
    await waitFor(() => expect(resultOf('pirc').textContent).toBe('Updated to v0.0.1-beta.100.'));
    expect(posts).toHaveLength(1);
  });

  it('reports an update that could not start', async () => {
    await open();
    answer = () => jsonResponse({ error: 'disk full' }, 500);
    await fireEvent.click(updateButton('pirc'));
    await waitFor(() => expect(confirmRequest.current).not.toBeNull());
    settleConfirm(true);
    await waitFor(() => expect(q('[data-machine-error]').textContent).toContain('disk full'));
  });

  it('waits for the hub to come back, then reloads the page once', async () => {
    run = runOf(
      { id: 'pirc', state: 'done', result: 'updated', to: release.latest },
      { id: '', state: 'restarting', to: release.latest },
    );
    await open();
    await waitFor(() => expect(resultOf('').textContent).toBe('Restarting…'));
    hubDown = true;
    await nextPoll();
    await nextPoll();
    expect(resultOf('pirc').textContent).toContain('Updated');
    expect(q('[data-machine-versions-error]')).toBeNull();
    hubDown = false;
    run = finished({ id: 'pirc', result: 'updated' }, { id: '', result: 'updated' });
    await nextPoll();
    await waitFor(() => expect(reload).toHaveBeenCalledOnce());
    await nextPoll();
    expect(reload).toHaveBeenCalledOnce();
  });

  it.each(['refuses', 'never answers'])('says so when the hub %s', async (how) => {
    run = runOf({ id: '', state: 'restarting', to: release.latest });
    await open();
    await waitFor(() => expect(resultOf('').textContent).toBe('Restarting…'));
    hubDown = true;
    if (how === 'never answers') {
      vi.spyOn(AbortSignal, 'timeout').mockImplementation((ms) => {
        const controller = new AbortController();
        setTimeout(() => controller.abort(), ms);
        return controller.signal;
      });
      fetch.mockImplementation(
        (_, { signal }) =>
          new Promise((_, reject) => {
            signal.addEventListener('abort', () => reject(signal.reason));
          }),
      );
    }
    await vi.advanceTimersByTimeAsync(210_000);
    expect(q('[data-machine-versions-error]').textContent).toContain('did not come back');
  });
});

describe('results after a reload', () => {
  it.each([
    [
      { result: 'install_failed', error: 'npm: no space' },
      'could not be installed.\nnpm: no space',
    ],
    [{ result: 'no_return' }, 'did not come back'],
    [{ result: 'rolled_back', version: 'v0.0.1-beta.44' }, 'v0.0.1-beta.99 did not start'],
    [{ result: 'old_version', version: 'v0.0.1-beta.44' }, 'still runs v0.0.1-beta.44'],
    [{ result: 'sessions_running' }, 'Not updated: a session started'],
    [{ result: 'sessions_running', installed: true }, 'v0.0.1-beta.99 is installed, but'],
    [{ result: 'terminal_opened' }, 'Not updated: a terminal was opened'],
    [{ result: 'terminal_opened', installed: true }, 'not restarted: a terminal was opened'],
    [{ result: 'not_started' }, 'earlier machine failed'],
  ])('shows %o', async (machine, text) => {
    run = finished({ id: 'pirc', ...machine });
    await open();
    await waitFor(() => expect(resultOf('pirc').textContent).toContain(text));
    expect(resultOf('pirc').classList.contains('is-error')).toBe(true);
    expect(updateButton('pirc').disabled).toBe(false);
    expect(reload).not.toHaveBeenCalled();
  });

  it('drops a failure once the machine runs the new version', async () => {
    run = finished({ id: 'pirc', result: 'no_return' });
    versions[1] = { ...versions[1], current: 'v0.0.1-beta.100', hasUpdate: false };
    await open();
    await waitFor(() => expect(row('pirc').textContent).toContain('Up to date'));
    expect(resultOf('pirc').textContent).toBe('');
  });

  it('drops a result from another day', async () => {
    run = { ...finished({ id: 'pirc', result: 'updated' }), finishedAt: '2026-01-01T00:00:00Z' };
    await open();
    expect(resultOf('pirc').textContent).toBe('');
  });

  it('has a text for every result the server knows', async () => {
    const { default: en } = await import('../../shared/locales/en.js');
    const fs = await import('node:fs');
    const path = await import('node:path');
    const source = fs.readFileSync(
      path.resolve(process.cwd(), '../internal/server/machine_update.go'),
      'utf8',
    );
    const results = [...source.matchAll(/\tresult\w+ += "(\w+)"/g)].map((match) => match[1]);
    expect(results.length).toBeGreaterThan(15);
    for (const result of results) expect(en).toHaveProperty([`machines.updateResult.${result}`]);
  });
});
