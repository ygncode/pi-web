import { UPDATE_BY_HAND_URL } from '../../shared/links.js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/svelte';
import ConfirmDialog from '../shared/ConfirmDialog.svelte';
import { jsonResponse, resetMachines } from './machines.test-helpers.js';
import ServiceMachines from './ServiceMachines.svelte';

const status = (more = {}) => ({
  version: 'v1.0.0',
  latest: '1.1.0',
  hasUpdate: true,
  runningSessions: [],
  openTerminals: [],
  ...more,
});
const job = (state, more = {}) => ({
  state,
  to: '1.1.0',
  startedAt: new Date().toISOString(),
  ...more,
});
const done = (result, more = {}) =>
  job('done', { result, finishedAt: new Date().toISOString(), ...more });
const updated = () =>
  status({ version: 'v1.1.0', hasUpdate: false, job: done('updated', { version: 'v1.1.0' }) });

let machines;
let statuses; // by machine id: an answer, or a function (method, body) that gives one
let requests;

const fetchImpl = vi.fn(async (url, init = {}) => {
  const id = /^\/m\/([^/]+)\/api\/self-update$/.exec(url)?.[1];
  if (!id) throw new Error(`unexpected request ${url}`);
  const body = init.body ? JSON.parse(init.body) : undefined;
  requests.push({ id, method: init.method, ...(body && { body }) });
  const answer = statuses[id];
  const given = typeof answer === 'function' ? answer(init.method, body) : answer;
  if (given instanceof Error) throw given;
  return given instanceof Response ? given : jsonResponse(given);
});

const q = (selector, id) =>
  document.querySelector(id ? `[data-machine-row="${id}"] ${selector}` : selector);
const posts = () => requests.filter(({ method }) => method === 'POST');
const machine = (id, more = {}) => ({ id, name: id, status: 'ready', update: 1, ...more });

function open() {
  render(ConfirmDialog);
  render(ServiceMachines, { fetchImpl, openPage: vi.fn() });
}
const isLoaded = (id) =>
  waitFor(() => expect(q('[data-machine-update-available]', id)).not.toBeNull());
const confirm = () => fireEvent.click(document.querySelector('.confirm-dialog-btn.confirm'));

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  localStorage.setItem('pi-web:v1:service:updates-told', '1');
  machines = [machine('a')];
  statuses = { a: status(), b: status(), c: status() };
  requests = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => jsonResponse({ self: null, machines })),
  );
});

afterEach(() => {
  cleanup();
  resetMachines();
  localStorage.clear();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('before the first update', () => {
  it('has no button until the notice was confirmed, once per browser', async () => {
    localStorage.clear();
    machines = [machine('a'), machine('b')];
    open();
    await isLoaded('a');
    expect(q('[data-updates-notice]').textContent).toMatch(
      /cannot choose a version.*responses that are running and open terminals/,
    );
    expect(q('[data-machine-update]')).toBeNull();
    expect(q('[data-machines-update-all]')).toBeNull();
    await fireEvent.click(q('[data-updates-told]'));
    expect(q('[data-updates-notice]')).toBeNull();
    expect(q('[data-machine-update]', 'a')).not.toBeNull();
    expect(q('[data-machines-update-all]')).not.toBeNull();
    cleanup();
    open();
    await isLoaded('a');
    expect(q('[data-updates-notice]')).toBeNull();
  });

  it('asks only connected machines that know the request, once', async () => {
    machines = [
      machine('a'),
      machine('old', { update: 0 }),
      machine('off', { status: 'offline' }),
      { ...machine('website-before'), update: undefined },
    ];
    open();
    await isLoaded('a');
    await vi.advanceTimersByTimeAsync(60_000);
    expect(requests).toEqual([{ id: 'a', method: 'GET' }]);
    expect(q('[data-machine-update-by-hand]', 'old').textContent).toMatch(
      /own terminal or over ssh, not in a terminal of pi-web or of this website/,
    );
    expect(q('[data-machine-update-by-hand] a', 'old').href).toBe(UPDATE_BY_HAND_URL);
    expect(q('[data-machine-update-by-hand]', 'off')).toBeNull();
    expect(q('[data-machine-update-by-hand]', 'website-before')).toBeNull();
  });

  it('says why a machine takes no update, and has no button for it', async () => {
    machines = [machine('a'), machine('b')];
    statuses.a = status({ refused: 'pinned' });
    statuses.b = status({ refused: 'something_new' });
    open();
    await isLoaded('a');
    await isLoaded('b');
    expect(q('[data-machine-update-refused]', 'a').textContent).toContain('keep pi-web at one');
    expect(q('[data-machine-update-refused]', 'b').textContent).toContain('cannot be updated');
    expect(q('[data-machine-update-refused] a')).toBeNull();
    expect(q('[data-machine-update]')).toBeNull();
  });

  it('does not send people to a command that does not help there', async () => {
    statuses.a = status({ refused: 'installed_elsewhere' });
    open();
    await isLoaded('a');
    expect(q('[data-machine-update-refused]', 'a').textContent).toMatch(
      /the way it was set up, not in a terminal of pi-web/,
    );
    expect(q('[data-machine-update-refused] a', 'a').href).toBe(UPDATE_BY_HAND_URL);
  });
});

describe('one machine', () => {
  it('updates at once when nothing runs, and follows it over the restart', async () => {
    open();
    await isLoaded('a');
    await fireEvent.click(q('[data-machine-update]', 'a'));
    const dialog = await screen.findByRole('alertdialog');
    expect(dialog.querySelector('input[type=radio]')).toBeNull();
    expect(dialog.textContent).toContain('Programs that pi started in the background may end too.');
    statuses.a = status({ job: job('installing') });
    await confirm();
    await waitFor(() =>
      expect(q('[data-machine-update-result]', 'a').textContent).toContain('Installing v1.1.0'),
    );
    expect(posts()).toEqual([
      { id: 'a', method: 'POST', body: { when: 'now', stopSessions: [], endTerminals: [] } },
    ]);
    // The website says that the machine is away.
    statuses.a = () => jsonResponse({ code: 'machine_offline', error: 'x' }, 502);
    await vi.advanceTimersByTimeAsync(10_000);
    expect(q('[data-machine-update-result]', 'a').textContent).toContain('Installing');
    statuses.a = updated();
    await vi.advanceTimersByTimeAsync(3100);
    await waitFor(() =>
      expect(q('[data-machine-update-result]', 'a').textContent).toContain('Updated to v1.1.0'),
    );
    expect(q('[data-machine-update]', 'a')).toBeNull();
    const asked = requests.length;
    await vi.advanceTimersByTimeAsync(60_000);
    expect(requests.length).toBe(asked);
  });

  const running = {
    runningSessions: [{ id: 's1', name: 'Fix login' }, { id: 's2' }],
    openTerminals: ['hash'],
  };

  it('waits until nothing runs unless told otherwise', async () => {
    statuses.a = status(running);
    open();
    await isLoaded('a');
    await fireEvent.click(q('[data-machine-update]', 'a'));
    const dialog = await screen.findByRole('alertdialog');
    expect(dialog.textContent).toMatch(/Fix login, unnamed session.*Open terminals: 1/s);
    expect(dialog.querySelector('input:checked').value).toBe('idle');
    statuses.a = status({ ...running, job: job('waiting', { to: undefined }) });
    await confirm();
    await waitFor(() => expect(q('[data-machine-cancel-wait]', 'a')).not.toBeNull());
    expect(posts()[0].body).toEqual({ when: 'idle', stopSessions: [], endTerminals: [] });
    expect(q('[data-machine-update-result]', 'a').textContent).toContain('Fix login');

    statuses.a = status(running);
    await fireEvent.click(q('[data-machine-cancel-wait]', 'a'));
    await waitFor(() => expect(q('[data-machine-update]', 'a')).not.toBeNull());
    expect(requests.at(-1).method).toBe('DELETE');
  });

  it('offers to wait for background jobs, and says that it does', async () => {
    statuses.a = status({ backgroundJobs: 2 });
    open();
    await isLoaded('a');
    await fireEvent.click(q('[data-machine-update]', 'a'));
    const dialog = await screen.findByRole('alertdialog');
    expect(dialog.textContent).toContain('Background jobs: 2');
    expect(dialog.querySelector('input:checked').value).toBe('idle');
    statuses.a = status({ backgroundJobs: 1, job: job('waiting', { to: undefined }) });
    await confirm();
    await waitFor(() =>
      expect(q('[data-machine-update-result]', 'a').textContent).toContain('Background jobs: 1'),
    );
    expect(posts()[0].body).toEqual({ when: 'idle', stopSessions: [], endTerminals: [] });
  });

  it('stops only what the dialog named', async () => {
    open();
    await isLoaded('a');
    statuses.a = status(running); // started since the page was opened
    await fireEvent.click(q('[data-machine-update]', 'a'));
    const dialog = await screen.findByRole('alertdialog');
    await fireEvent.click(dialog.querySelector('input[value=now]'));
    statuses.a = () =>
      jsonResponse({ ...status(), code: 'sessions_running', error: 'not started' }, 409);
    await confirm();
    await waitFor(() =>
      expect(q('[data-machine-update-result]', 'a').textContent).toContain('a session started'),
    );
    expect(posts()).toHaveLength(1);
    expect(posts()[0].body).toEqual({
      when: 'now',
      stopSessions: ['s1', 's2'],
      endTerminals: ['hash'],
    });
  });

  it('never asks twice when the answer is lost', async () => {
    open();
    await isLoaded('a');
    await fireEvent.click(q('[data-machine-update]', 'a'));
    await screen.findByRole('alertdialog');
    statuses.a = () => new Error('network');
    await confirm();
    await waitFor(() =>
      expect(q('[data-machine-update-result]', 'a').textContent).toContain('No answer'),
    );
    expect(posts()).toHaveLength(1);
  });

  it.each([
    ['rolled_back', 'did not start, so the version from before is back'],
    ['not_idle', 'something ran there for 24 hours'],
    ['blocked', 'an earlier update there is not finished'],
    ['not_saved', 'could not save the record'],
    ['too_slow', 'took longer than 5 minutes'],
    ['a_new_code', 'cannot be updated from here'],
  ])('says how it ended: %s', async (result, text) => {
    statuses.a = status({ job: done(result) });
    open();
    await waitFor(() => expect(q('[data-machine-update-result]', 'a').textContent).toContain(text));
  });

  it('shows the new version in the row without a reload', async () => {
    machines = [machine('a', { version: 'v1.0.0' })];
    statuses.a = status({ job: job('restarting') });
    open();
    await waitFor(() => expect(q('[data-machine-update-result]', 'a')).not.toBeNull());
    expect(q('.machine-status', 'a').textContent).toContain('v1.0.0');
    machines = [machine('a', { version: 'v1.1.0' })];
    statuses.a = updated();
    await vi.advanceTimersByTimeAsync(3100);
    await waitFor(() => expect(q('.machine-status', 'a').textContent).toContain('v1.1.0'));
  });

  it('gives up on a machine that does not come back', async () => {
    statuses.a = status({ job: job('restarting') });
    open();
    await waitFor(() => expect(q('[data-machine-update-result]', 'a')).not.toBeNull());
    statuses.a = () => jsonResponse({ error: 'offline' }, 502);
    await vi.advanceTimersByTimeAsync(6 * 60_000);
    await waitFor(() =>
      expect(q('[data-machine-update-result]', 'a').textContent).toContain('did not come back'),
    );
  });
});

describe('update all', () => {
  const answers = (id, after) => (method) => {
    if (method === 'POST') statuses[id] = after;
    return method === 'POST' ? status({ job: job('installing') }) : status();
  };

  beforeEach(() => {
    machines = [machine('a'), machine('b'), machine('c')];
  });

  async function start() {
    open();
    for (const id of ['a', 'b', 'c']) await isLoaded(id);
    await fireEvent.click(q('[data-machines-update-all]'));
    await screen.findByRole('alertdialog');
    await confirm();
  }

  it('updates one after the other', async () => {
    let finishA;
    const waitsForA = (method) => {
      if (method === 'POST') return status({ job: job('installing') });
      return finishA ? updated() : status({ job: job('installing') });
    };
    open();
    for (const id of ['a', 'b', 'c']) await isLoaded(id);
    statuses.b = answers('b', updated());
    statuses.c = answers('c', updated());
    await fireEvent.click(q('[data-machines-update-all]'));
    await screen.findByRole('alertdialog');
    statuses.a = waitsForA;
    await confirm();
    await vi.advanceTimersByTimeAsync(20_000);
    expect(posts().map(({ id }) => id)).toEqual(['a']);
    expect(q('[data-machine-update-result]', 'b').textContent).toBe('Waiting to update');
    finishA = true;
    await vi.advanceTimersByTimeAsync(20_000);
    expect(posts().map(({ id }) => id)).toEqual(['a', 'b', 'c']);
  });

  it('stops at a failure and says which were not started', async () => {
    statuses.a = answers('a', status({ job: done('rolled_back') }));
    await start();
    await vi.advanceTimersByTimeAsync(20_000);
    expect(posts().map(({ id }) => id)).toEqual(['a']);
    for (const id of ['b', 'c']) {
      expect(q('[data-machine-update-result]', id).textContent).toContain('earlier machine failed');
    }
  });

  it('starts no more after the page was left', async () => {
    statuses.a = answers('a', updated());
    await start();
    cleanup();
    await vi.advanceTimersByTimeAsync(20_000);
    expect(posts().map(({ id }) => id)).toEqual(['a']);
  });

  it('begins where nothing runs', async () => {
    statuses.a = status({ runningSessions: [{ id: 's1', name: 'x' }] });
    statuses.b = answers('b', status({ job: done('install_failed') }));
    await start();
    await vi.advanceTimersByTimeAsync(10_000);
    expect(posts()[0]).toMatchObject({ id: 'b', body: { when: 'idle' } });
  });
});
