import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { openStartSession } from './start-session.js';
import { consumeSessionPrefetch, resetSessionPrefetch } from './session-prefetch.js';

const store = vi.hoisted(() => ({ last: null }));
vi.mock('./last-session.js', () => ({ readLastSession: async () => store.last }));

const here = () => window.location.pathname + window.location.search;

function serve(newest, status = 200) {
  const bootstrap = newest ? btoa(JSON.stringify({ id: newest })) : '';
  document.body.innerHTML = `<script id="pi-session-bootstrap" type="application/json">${bootstrap}</script>`;
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => Response.json({}, { status })),
  );
}

beforeEach(() => {
  store.last = { machineId: 'pirc', sessionId: 'old one.jsonl' };
  window.history.replaceState(null, '', '/');
});

afterEach(() => {
  resetSessionPrefetch();
  vi.unstubAllGlobals();
  document.body.innerHTML = '';
  window.history.replaceState(null, '', '/');
});

it('opens the last session on its machine, and loads no other', async () => {
  serve('new.jsonl');
  await openStartSession();
  expect(here()).toBe('/m/pirc/session?id=old%20one.jsonl');
  expect(fetch.mock.calls.map(([url]) => url)).toEqual([
    '/m/pirc/api/session?id=old%20one.jsonl&paginate=1&outline=later&images=later',
  ]);
  expect(consumeSessionPrefetch('pirc', 'old one.jsonl')).not.toBeNull();
});

it.each([
  ['nothing is remembered', () => (store.last = null)],
  ['the link asks for it', () => window.history.replaceState(null, '', '/?newest')],
  ['"/" is reloaded', () => window.history.replaceState({ __piNavKey: 'k' }, '', '/')],
])('opens the newest session when %s', async (_, prepare) => {
  serve('new.jsonl');
  prepare();
  await openStartSession();
  expect(here()).toBe('/session?id=new.jsonl');
});

it('stays on "/" when there is no session at all', async () => {
  serve('');
  store.last = null;
  await openStartSession();
  expect(here()).toBe('/');
  expect(fetch).not.toHaveBeenCalled();
});

it('goes on to "/" when the last session is gone', async () => {
  serve('new.jsonl', 404);
  await openStartSession();
  await vi.waitFor(() => expect(here()).toBe('/'));
});

it('stays when the machine does not answer', async () => {
  serve('new.jsonl', 502);
  await openStartSession();
  await consumeSessionPrefetch('pirc', 'old one.jsonl')?.catch(() => {});
  await new Promise((resolve) => setTimeout(resolve));
  expect(here()).toBe('/m/pirc/session?id=old%20one.jsonl');
});

it('leaves the user alone who went elsewhere before the answer', async () => {
  serve('new.jsonl', 404);
  await openStartSession();
  window.history.replaceState({}, '', '/settings');
  await new Promise((resolve) => setTimeout(resolve));
  expect(here()).toBe('/settings');
});
