import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { loadMachineList, prepareMachine } from './machine-entries.js';
import { resetMachineSessionsForTests } from '../../index/machine-sessions.svelte.js';
import { row } from '../../index/session-index.test-helpers.js';
import { resetSessionPrefetch } from '../../routes/session-prefetch.js';
import { setPageMachine } from '../../shared/view-machine.svelte.js';

const pirc = { id: 'pirc', status: 'ready', current: false };
let answerList;
let requested;

beforeEach(() => {
  requested = [];
  vi.stubGlobal('fetch', (url) => {
    requested.push(url);
    return new Promise((resolve) => {
      if (url.endsWith('/api/session-index')) answerList = resolve;
    });
  });
  setPageMachine('');
});

afterEach(() => {
  setPageMachine(null);
  resetMachineSessionsForTests();
  resetSessionPrefetch();
  vi.unstubAllGlobals();
});

const list = () =>
  Response.json({
    epoch: 'e',
    seq: 1,
    sessions: [row('s')],
    projects: [{ path: '/repo/a', enabled: true }],
  });

it('opening the menu and pointing at a machine loads its list once, then its session', async () => {
  void loadMachineList(pirc);
  const prepared = prepareMachine(pirc);
  answerList(list());
  await prepared;
  expect(requested).toEqual([
    '/m/pirc/api/session-index',
    '/m/pirc/api/session?id=s&paginate=1&outline=later&images=later',
  ]);
});

it('leaves the session to the page once the user has gone there', async () => {
  const prepared = prepareMachine(pirc);
  setPageMachine('pirc');
  answerList(list());
  await prepared;
  expect(requested).toEqual(['/m/pirc/api/session-index']);
});
