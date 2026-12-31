import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushSync } from 'svelte';
import { render } from '@testing-library/svelte';
import SessionLayout from './SessionLayout.svelte';
import { machineSessions, resetMachineSessionsForTests } from '../index/machine-sessions.svelte.js';
import { rememberLastSession } from './last-session.js';

vi.mock('./last-session.js', () => ({ rememberLastSession: vi.fn() }));

const HOLD_MS = 300;
const PLACEHOLDER_DELAY_MS = 200;
const SIDEBAR_WAIT_MS = 1000;
let release;
let held;
let missing;

const startTest = () => {
  // A simulated clock: building a whole session page takes jsdom long on a busy computer,
  // and no limit or delay here may depend on that.
  vi.useFakeTimers({
    toFake: [
      'setTimeout',
      'clearTimeout',
      'setInterval',
      'clearInterval',
      'Date',
      'requestAnimationFrame',
      'cancelAnimationFrame',
    ],
  });
  release = {};
  held = new Set();
  missing = new Set();
  window.scrollTo = vi.fn();
  vi.stubGlobal(
    'EventSource',
    class {
      addEventListener() {}
      close() {}
    },
  );
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input) => {
      const id = String(input).match(/\/api\/session\?id=(\w+)/)?.[1];
      if (!id) return Response.json({});
      if (missing.has(id)) return Response.json({ error: 'not found' }, { status: 404 });
      if (held.has(id)) await new Promise((resolve) => (release[id] = resolve));
      const message = { role: 'user', content: `hello ${id}` };
      return Response.json({
        name: id,
        header: { cwd: '/repo' },
        entries: [{ type: 'message', id: `${id}-user`, parentId: null, message }],
        total: 1,
        from: 0,
      });
    }),
  );
};
beforeEach(startTest);

const endTest = () => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  resetMachineSessionsForTests();
  window.history.replaceState({}, '', '/');
};
afterEach(endTest);

const messages = () => document.getElementById('messages')?.textContent || '';
const indicator = () => document.querySelector('.session-loading');
const wait = (ms) => vi.advanceTimersByTimeAsync(ms);
/** Lets answers arrive, a simulated millisecond at a time, until `check` passes. */
async function until(check, limitMs = 100) {
  for (let ms = 0; ms < limitMs; ms++) {
    try {
      return check();
    } catch {
      await wait(1);
    }
  }
  return check();
}
const shows = (id) => until(() => expect(messages()).toContain(`hello ${id}`));

// The first page built in a file costs several times the later ones: jsdom and Svelte
// code runs for the first time. That is no part of what the first test checks.
beforeAll(async () => {
  startTest();
  const { unmount } = render(SessionLayout, { props: { sessionId: 'a' } });
  await shows('a');
  unmount();
  endTest();
});

it('shows one loading state from the lookup of "/" until the messages', async () => {
  held.add('a');
  const { rerender } = render(SessionLayout, { props: { machineId: 'pirc', waiting: true } });
  await wait(PLACEHOLDER_DELAY_MS - 1);
  expect(indicator()).toBeNull();
  await wait(1);
  const shown = indicator();
  expect(shown).not.toBeNull();

  await rerender({ machineId: 'pirc', sessionId: 'a', waiting: false });
  await wait(HOLD_MS + 50);
  expect(indicator()).toBe(shown);
  await wait(PLACEHOLDER_DELAY_MS + 50);
  expect(document.querySelectorAll('.session-loading')).toHaveLength(1);
  expect(indicator()).toBe(shown);

  release.a();
  await shows('a');
  expect(indicator()).toBeNull();
});

// The terminal is only on this pi-web's own computer.
it.each([
  ['another machine', 'pirc', 3],
  ['this machine', '', 4],
])('keeps the header controls in place while a session loads: %s', async (_, machineId, count) => {
  held.add('a');
  render(SessionLayout, { props: { machineId, sessionId: 'a' } });
  const controls = () => [...document.querySelector('.session-header-right').children];
  const looks = () =>
    controls().map(({ id, className, textContent }) => [id, className, textContent]);
  const buttons = () => controls().filter(({ tagName }) => tagName === 'BUTTON');
  const loading = looks();
  expect(buttons()).toHaveLength(count);
  expect(buttons().every(({ disabled }) => disabled)).toBe(true);

  await until(() => expect(release.a).toBeTypeOf('function'));
  release.a();
  await shows('a');
  expect(looks()).toEqual(loading);
  expect(buttons().some(({ disabled }) => disabled)).toBe(false);
});

it('shows why a session cannot be shown, and no loading state beside it', async () => {
  missing.add('a');
  render(SessionLayout, { props: { sessionId: 'a' } });
  await until(() => expect(document.querySelector('.session-loading--error')).not.toBeNull());
  await wait(PLACEHOLDER_DELAY_MS + 50);
  expect(document.querySelectorAll('.session-loading')).toHaveLength(1);
  expect(document.querySelectorAll('.session-header-bar')).toHaveLength(1);
  // The way to other sessions and machines.
  expect(document.getElementById('sidebar')).not.toBeNull();
});

it('shows the sidebar when the first session takes long', async () => {
  held.add('a');
  render(SessionLayout, { props: { sessionId: 'a' } });
  await wait(SIDEBAR_WAIT_MS - 1);
  expect(document.getElementById('sidebar')).toBeNull();
  await wait(1);
  expect(document.getElementById('sidebar')).not.toBeNull();
  release.a();
  await shows('a');
});

describe('a move to a session that is already loaded', () => {
  let frames;
  let rerender;
  const runFrames = () => {
    const callbacks = [...frames.values()];
    frames.clear();
    callbacks.forEach((callback) => callback());
  };
  const paint = async () => {
    runFrames();
    await wait(5);
    flushSync();
  };

  beforeEach(async () => {
    ({ rerender } = render(SessionLayout, { props: { sessionId: 'a' } }));
    await shows('a');
    for (const id of ['b', 'c']) {
      await rerender({ sessionId: id });
      await shows(id);
    }
    frames = new Map();
    let lastId = 0;
    vi.stubGlobal('requestAnimationFrame', (callback) => {
      frames.set(++lastId, callback);
      return lastId;
    });
    vi.stubGlobal('cancelAnimationFrame', (id) => frames.delete(id));
  });

  it('waits for the answer to the tap to be painted', async () => {
    await rerender({ sessionId: 'a' });
    await wait(50);
    expect(messages()).toContain('hello c');
    await paint();
    expect(messages()).toContain('hello a');
  });

  it('shows it without animation frames, as in a hidden tab', async () => {
    await rerender({ sessionId: 'a' });
    await wait(HOLD_MS - 1);
    expect(messages()).toContain('hello c');
    await wait(1);
    expect(messages()).toContain('hello a');
  });

  it('waits for the paint also at the end of several quick moves', async () => {
    await rerender({ sessionId: 'a' });
    vi.advanceTimersByTime(HOLD_MS - 5);
    await rerender({ sessionId: 'b' });
    // The hold that began with the first move is over.
    vi.advanceTimersByTime(20);
    flushSync();
    expect(messages()).toContain('hello c');
    runFrames();
    vi.advanceTimersByTime(0);
    await shows('b');
  });

  it('does not show a session the user has already moved on from', async () => {
    const seen = new Set();
    const observer = new MutationObserver(() => seen.add(messages()));
    observer.observe(document.body, { childList: true, subtree: true });
    await rerender({ sessionId: 'a' });
    runFrames(); // painted, and about to be shown
    await rerender({ sessionId: 'b' });
    await wait(5);
    expect(messages()).toContain('hello c');
    await paint();
    await shows('b');
    observer.disconnect();
    expect([...seen].join()).not.toContain('hello a');
  });
});

it('joins the list load that opening the machine menu started', async () => {
  const lists = () => fetch.mock.calls.filter(([url]) => url === '/m/pirc/api/session-index');
  let answer;
  const respond = fetch.getMockImplementation();
  fetch.mockImplementation(async (url) => {
    if (url === '/m/pirc/api/session-index') await new Promise((resolve) => (answer = resolve));
    return respond(url);
  });
  const { index } = machineSessions('pirc');
  const underWay = index.refresh();
  render(SessionLayout, { props: { machineId: 'pirc', waiting: true } });
  flushSync();
  answer();
  await wait(20);
  expect(lists()).toHaveLength(1);
  await underWay;
});

it('remembers the session the user came to last, not one in a hidden window', async () => {
  rememberLastSession.mockClear();
  const visibility = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
  render(SessionLayout, { props: { machineId: 'pirc', sessionId: 'a' } });
  await shows('a');
  expect(rememberLastSession).not.toHaveBeenCalled();
  visibility.mockRestore();
  document.dispatchEvent(new Event('visibilitychange'));
  window.dispatchEvent(new Event('focus'));
  expect(rememberLastSession.mock.calls).toEqual([
    ['pirc', 'a'],
    ['pirc', 'a'],
  ]);
});

it('does not remember a session that cannot be shown', async () => {
  rememberLastSession.mockClear();
  missing.add('a');
  render(SessionLayout, { props: { sessionId: 'a' } });
  await until(() => expect(document.querySelector('.session-loading--error')).not.toBeNull());
  window.dispatchEvent(new Event('focus'));
  expect(rememberLastSession).not.toHaveBeenCalled();
});

it('does not bring up a session that was still loading when the user went on to "/"', async () => {
  held.add('a');
  const { rerender } = render(SessionLayout, { props: { sessionId: 'a' } });
  await until(() => expect(release.a).toBeTypeOf('function'));
  await rerender({ sessionId: '', waiting: true });
  release.a();
  await wait(HOLD_MS / 2);
  expect(messages()).toBe('');
});

it('keeps a loaded chat readable while its machine is offline', async () => {
  const notice = () => document.querySelector('[data-machine-unavailable]');
  const isHidden = () => document.getElementById('app').classList.contains('machine-unavailable');
  const props = { machineId: 'pirc', sessionId: 'a' };
  const { rerender } = render(SessionLayout, { props });
  await shows('a');
  await rerender({ ...props, unavailable: 'machine_offline' });
  expect(messages()).toContain('hello a');
  expect(isHidden()).toBe(false);
  expect(notice().closest('#pi-chat-composer')).not.toBeNull();

  // Of another session of that machine there is nothing to read.
  missing.add('b');
  await rerender({ machineId: 'pirc', sessionId: 'b', unavailable: 'machine_offline' });
  await wait(HOLD_MS + 50);
  expect(isHidden()).toBe(true);
  expect(notice().matches('main')).toBe(true);
});

it.each(['machine_unauthorized', 'machine_unknown'])(
  'does not go on showing the chat of a machine with %s',
  async (unavailable) => {
    const props = { machineId: 'pirc', sessionId: 'a' };
    const { rerender } = render(SessionLayout, { props });
    await shows('a');
    await rerender({ ...props, unavailable });
    expect(document.getElementById('app').classList).toContain('machine-unavailable');
    expect(document.querySelector('main[data-machine-unavailable]')).not.toBeNull();
  },
);
