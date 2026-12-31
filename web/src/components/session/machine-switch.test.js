// The page of one machine while the address already names another one ("hold"),
// and its requests, timers and teardown after it is gone ("late"). Both machines
// have the same session id and the same project path, so a request that reaches
// the wrong one would succeed there.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/svelte';
import ChatComposer from './ChatComposer.svelte';
import AnnotationLayer from './AnnotationLayer.svelte';
import BtwPopup from './BtwPopup.svelte';
import LiveReload from './LiveReload.svelte';
import RightSidebar from './RightSidebar.svelte';
import { pirc, resetMachines, setMachines } from '../machines/machines.test-helpers.js';
import {
  resetSessionRuntimeContext,
  setSessionRuntime,
} from '../../session/session-runtime-context.js';
import { sessionTitle } from '../../session/session-title.svelte.js';

const q = (selector) => document.querySelector(selector);
const settle = async () => {
  for (let i = 0; i < 4; i += 1) await new Promise((resolve) => setTimeout(resolve, 0));
};
const reply = (body, status = 200) => new Response(JSON.stringify(body), { status });

const sources = [];
class FakeEventSource {
  constructor(url) {
    Object.assign(this, { url, listeners: {}, readyState: 1, closed: false });
    sources.push(this);
  }
  addEventListener(type, handler) {
    this.listeners[type] = handler;
  }
  emit(type, data) {
    this.listeners[type]?.({ data: JSON.stringify(data) });
  }
  close() {
    this.closed = true;
  }
}

let sessionId;
let count = 0;
let requests;
let answers;

const sent = (path, method = 'POST') =>
  requests.filter((r) => r.url.includes(path) && r.method === method);
const urls = (list) => list.map(({ url }) => url);
const moveToPirc = () =>
  window.history.pushState({}, '', `/m/pirc/session?id=${encodeURIComponent(sessionId)}`);
const moveToHub = () => window.history.pushState({}, '', `/session?id=${sessionId}`);

// Holds every request to `path` until its `release(body, status)` is called.
function hold(path) {
  let release;
  const held = new Promise((resolve) => {
    release = (body, status) => resolve([body, status]);
  });
  answers.unshift([path, () => held.then(([body, status]) => reply(body, status))]);
  return (...args) => release(...args);
}

beforeEach(() => {
  // Drafts live as long as the tab, so each test has its own session.
  sessionId = `same-${(count += 1)}.jsonl`;
  requests = [];
  answers = [];
  sources.length = 0;
  moveToHub();
  setMachines([pirc]);
  vi.stubGlobal('EventSource', FakeEventSource);
  window.fetch = vi.fn(async (input, init = {}) => {
    const url = String(input);
    requests.push({ url, method: init.method || 'GET', body: init.body });
    const answer = answers.find(([path]) => url.includes(path));
    if (answer) return answer[1](url);
    if (url.includes('/api/worker-status')) return reply({ state: 'idle' });
    if (url.includes('/api/chat/queue')) return reply({ items: [], paused: false });
    return reply({ ok: true });
  });
});

afterEach(() => {
  cleanup();
  resetMachines();
  resetSessionRuntimeContext();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
  document.body.innerHTML = '';
});

describe('composer', () => {
  const open = async () => {
    const view = render(ChatComposer, { sessionId, cwd: '/repo' });
    await settle();
    return view;
  };
  const type = (text) => {
    q('#pi-chat-message').value = text;
    q('#pi-chat-message').dispatchEvent(new Event('input', { bubbles: true }));
  };
  const submit = () =>
    q('#pi-chat-composer').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  const attachImage = (name = 'a.png') => {
    const paste = new Event('paste', { bubbles: true, cancelable: true });
    paste.clipboardData = { files: [new File(['x'], name, { type: 'image/png' })], items: [] };
    q('#pi-chat-message').dispatchEvent(paste);
  };
  const queued = (item) => {
    answers.push([
      '/api/chat/queue?',
      () => reply({ items: [{ position: 3, message: 'queued', ...item }], paused: true }),
    ]);
  };

  it('sends, stops and compacts on its own machine during the hold', async () => {
    await open();
    moveToPirc();
    type('for the hub');
    submit();
    await settle();
    q('#pi-chat-cancel').click();
    await settle();
    type('/compact');
    submit();
    await settle();
    expect(urls(sent('/api/chat?'))).toEqual([`/api/chat?id=${sessionId}`]);
    expect(urls(sent('/api/chat/cancel'))).toEqual([
      `/api/chat/cancel?id=${sessionId}&takeSteers=1`,
    ]);
    expect(urls(sent('/api/compact'))).toEqual([`/api/compact?id=${sessionId}`]);
  });

  it('polls, and loads commands and models, from its own machine', async () => {
    await open();
    moveToPirc();
    requests.length = 0;
    type('/');
    q('#pi-chat-model-refresh').click();
    window.dispatchEvent(new Event('pi-run-event'));
    await settle();
    expect(urls(requests)).toEqual(
      expect.arrayContaining([
        `/api/commands?id=${sessionId}&load=1`,
        '/api/models?refresh=1',
        `/api/worker-status?id=${sessionId}`,
      ]),
    );
    expect(urls(requests).filter((url) => url.startsWith('/m/'))).toEqual([]);
  });

  it('sets a queued second thinking level on its own machine after leaving', async () => {
    const release = hold('/api/set-thinking-level');
    const { unmount } = await open();
    const cycle = () =>
      q('#pi-chat-message').dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true }),
      );
    // The first request is on its way when the second press waits behind it.
    cycle();
    await settle();
    cycle();
    moveToPirc();
    unmount();
    release({ ok: true });
    await settle();
    expect(urls(sent('/api/set-thinking-level'))).toEqual([
      `/api/set-thinking-level?id=${sessionId}`,
      `/api/set-thinking-level?id=${sessionId}`,
    ]);
  });

  it('sets the model on its own machine during the hold', async () => {
    answers.push([
      '/api/models',
      () => reply({ models: [{ id: 'm1', provider: 'p', name: 'M1' }] }),
    ]);
    await open();
    q('#pi-chat-model-label').click();
    moveToPirc();
    q('.model-item').click();
    await settle();
    expect(urls(sent('/api/set-model'))).toEqual([`/api/set-model?id=${sessionId}`]);
  });

  it('"send now" takes the row and sends it on one machine, also after leaving', async () => {
    queued();
    const release = hold('/api/chat/queue/take');
    const { unmount } = await open();
    moveToPirc();
    q('.pi-queue-item-send').click();
    await settle();
    unmount();
    release({ message: 'queued', displayText: 'queued', images: [] });
    await settle();
    expect(urls(sent('/queue/take'))).toEqual([`/api/chat/queue/take?id=${sessionId}&position=3`]);
    expect(urls(sent('/api/chat?'))).toEqual([`/api/chat?id=${sessionId}`]);
  });

  it('keeps a "send now" message that fails after leaving', async () => {
    queued();
    answers.unshift([
      '/api/chat/queue/take',
      () => reply({ message: 'queued', displayText: 'queued', images: [] }),
    ]);
    const release = hold('/api/chat?');
    const { unmount } = await open();
    q('.pi-queue-item-send').click();
    await settle();
    moveToPirc();
    unmount();
    release({ error: 'gone' }, 500);
    await settle();
    moveToHub();
    await open();
    expect(q('#pi-chat-message').value).toBe('queued');
  });

  it('queues on its own machine and keeps the draft when that fails after leaving', async () => {
    answers.push(['/api/worker-status', () => reply({ state: 'running' })]);
    const { unmount } = await open();
    const release = hold('/api/chat/queue?');
    moveToPirc();
    type('queue me');
    attachImage();
    submit();
    await settle();
    unmount();
    release({ error: 'too large' }, 413);
    await settle();
    expect(urls(sent('/api/chat/queue?'))).toEqual([`/api/chat/queue?id=${sessionId}`]);

    answers.length = 0;
    moveToHub();
    await open();
    expect(q('#pi-chat-message').value).toBe('queue me');
    expect(document.querySelectorAll('.pi-chat-attachment')).toHaveLength(1);
  });

  it('dismisses extension status lines on its own machine', async () => {
    answers.push([
      '/api/worker-status',
      () => reply({ state: 'idle', extensionStatuses: [{ key: 'k', text: 'bg 1' }] }),
    ]);
    await open();
    moveToPirc();
    q('.pi-ext-status-chip').click();
    await settle();
    q('.pi-ext-status-clear-all').click();
    await settle();
    expect(urls(sent('/api/extension-status/dismiss'))).toEqual([
      `/api/extension-status/dismiss?id=${sessionId}`,
    ]);
  });

  describe('drafts', () => {
    it('stay with the session it was opened for when its prop changes on the way out', async () => {
      const release = hold('/api/chat?');
      const first = await open();
      type('failed');
      submit();
      await settle();
      type('unsent');
      void first.rerender({ sessionId: `next-${sessionId}` });
      first.unmount();
      release({ error: 'boom' }, 500);
      await settle();

      const next = render(ChatComposer, { sessionId: `next-${sessionId}`, cwd: '/repo' });
      await settle();
      expect(q('#pi-chat-message').value).toBe('');
      next.unmount();
      await open();
      expect(q('#pi-chat-message').value).toBe('failed\n\nunsent');
    });

    it('come back with text, image and quote, and never on the other machine', async () => {
      const first = await open();
      type('unsent');
      attachImage();
      window.dispatchEvent(
        new CustomEvent('pi-chat-attach-text', { detail: { original: 'quoted' } }),
      );
      moveToPirc();
      first.unmount();

      const other = await open();
      expect(q('#pi-chat-message').value).toBe('');
      expect(document.querySelectorAll('.pi-chat-attachment')).toHaveLength(0);
      moveToHub();
      other.unmount();

      await open();
      expect(q('#pi-chat-message').value).toBe('unsent');
      expect(document.querySelectorAll('.pi-chat-attachment')).toHaveLength(2);
      expect(q('#pi-chat-send').disabled).toBe(false);
    });

    it('are gone once sent', async () => {
      const first = await open();
      type('sent');
      submit();
      first.unmount();
      await settle();
      await open();
      expect(q('#pi-chat-message').value).toBe('');
    });

    it('take back a send that fails after leaving', async () => {
      const release = hold('/api/chat?');
      const first = await open();
      type('important');
      attachImage();
      submit();
      await settle();
      moveToPirc();
      first.unmount();
      const other = await open();
      release({ error: 'boom' }, 500);
      await settle();
      expect(q('#pi-chat-message').value).toBe('');
      moveToHub();
      other.unmount();

      await open();
      expect(q('#pi-chat-message').value).toBe('important');
      expect(document.querySelectorAll('.pi-chat-attachment')).toHaveLength(1);
    });

    it('add a failed send to the composer the user has come back to', async () => {
      const release = hold('/api/chat?');
      const first = await open();
      type('failed');
      submit();
      await settle();
      first.unmount();
      await open();
      type('typing now');
      release({ error: 'boom' }, 500);
      await settle();
      expect(q('#pi-chat-message').value).toBe('failed\n\ntyping now');
    });

    it('get a queued message whose edit returns after leaving, with images and quote', async () => {
      queued();
      const release = hold('/api/chat/queue/take');
      const first = await open();
      q('.pi-queue-item').click();
      await settle();
      q('.pi-queue-panel').dispatchEvent(new KeyboardEvent('keydown', { key: 'e', bubbles: true }));
      await settle();
      moveToPirc();
      first.unmount();
      release({
        message: '> quoted\n\nedit me',
        displayText: 'edit me',
        images: [{ data: btoa('PNG'), mimeType: 'image/png' }],
      });
      await settle();
      expect(sent('/api/chat?')).toEqual([]);

      const other = await open();
      expect(q('#pi-chat-message').value).toBe('');
      moveToHub();
      other.unmount();
      await open();
      expect(q('#pi-chat-message').value).toBe('> quoted\n\nedit me');
      expect(document.querySelectorAll('.pi-chat-attachment')).toHaveLength(1);
    });
  });

  it('says nothing on the window or as a toast after it is gone', async () => {
    answers.push(['/api/worker-status', () => reply({ state: 'running' })]);
    const { unmount } = await open();
    const status = hold('/api/worker-status');
    const chat = hold('/api/chat?');
    window.dispatchEvent(new Event('pi-run-event'));
    type('steer');
    q('#pi-chat-message').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, bubbles: true }),
    );
    await settle();
    const heard = vi.fn();
    window.addEventListener('pi-worker-done', heard);
    window.addEventListener('pi-chat-message-queued', heard);
    moveToPirc();
    unmount();
    requests.length = 0;
    status({ state: 'idle' });
    chat({ ok: true, external: true });
    await settle();
    window.removeEventListener('pi-worker-done', heard);
    window.removeEventListener('pi-chat-message-queued', heard);
    expect(heard).not.toHaveBeenCalled();
    expect(q('.toast-notice.visible')).toBeNull();
    expect(requests).toEqual([]);
  });

  it('names its machine and session when a run ends during the hold', async () => {
    let state = 'running';
    answers.push(['/api/worker-status', () => reply({ state })]);
    await open();
    const done = vi.fn();
    window.addEventListener('pi-worker-done', done);
    moveToPirc();
    state = 'idle';
    window.dispatchEvent(new Event('pi-run-event'));
    await settle();
    window.removeEventListener('pi-worker-done', done);
    expect(done).toHaveBeenCalledOnce();
    expect(done.mock.calls[0][0].detail).toEqual({
      machineId: '',
      sessionId,
      noResponse: false,
    });
  });

  it('does not draw its context usage on the next page', async () => {
    const release = hold('/api/models');
    setSessionRuntime({
      navigateTo: () => {},
      model: {
        entries: [
          { type: 'message', message: { role: 'assistant', usage: { input: 9000, output: 1 } } },
        ],
      },
    });
    const { unmount } = await open();
    unmount();
    document.body.innerHTML =
      '<div id="pi-chat-context-usage"><span class="pi-context-text">B</span></div>';
    release({ models: [] });
    await settle();
    expect(q('.pi-context-text').textContent).toBe('B');
  });

  it('leaves no document or window listeners behind', async () => {
    const live = new Set();
    for (const host of [document, window]) {
      const { addEventListener, removeEventListener } = host;
      const keyOf = (type, handler) => `${host === window}:${type}:${handler}`;
      vi.spyOn(host, 'addEventListener').mockImplementation(function (type, handler, options) {
        live.add(keyOf(type, handler));
        return addEventListener.call(host, type, handler, options);
      });
      vi.spyOn(host, 'removeEventListener').mockImplementation(function (type, handler, options) {
        live.delete(keyOf(type, handler));
        return removeEventListener.call(host, type, handler, options);
      });
    }
    const { unmount } = await open();
    expect(live.size).toBeGreaterThan(5);
    unmount();
    expect([...live]).toEqual([]);
  });

  it('names the machine of its view', async () => {
    await open();
    moveToPirc();
    setMachines([{ ...pirc }], { name: 'mini' });
    await settle();
    expect(q('[data-composer-machine]').textContent).toBe('Running on mini');
    cleanup();
    await open();
    expect(q('[data-composer-machine]').textContent).toBe('Running on Pi RC');
  });
});

describe('scratchpad', () => {
  const open = (props = {}) =>
    render(RightSidebar, { projectPath: '/repo', scratchpad: 'saved', ...props });
  const type = (text) => {
    q('#scratchpad-textarea').value = text;
    q('#scratchpad-textarea').dispatchEvent(new Event('input'));
  };
  beforeEach(() => vi.stubGlobal('fetch', window.fetch));

  it('saves notes on their own machine when the timer fires during the hold', async () => {
    vi.useFakeTimers();
    open();
    type('hub notes');
    moveToPirc();
    await vi.advanceTimersByTimeAsync(1000);
    expect(urls(sent('/api/scratchpad'))).toEqual(['/api/scratchpad']);
  });

  it('saves unsaved notes at once on leaving, to their own machine', async () => {
    const { unmount } = open();
    type('last words');
    moveToPirc();
    unmount();
    await settle();
    const saves = sent('/api/scratchpad');
    expect(urls(saves)).toEqual(['/api/scratchpad']);
    expect(JSON.parse(saves[0].body)).toEqual({ project: '/repo', content: 'last words' });
  });

  it('writes nothing on leaving when nothing changed or the notes never loaded', async () => {
    open().unmount();
    hold('/api/scratchpad');
    // A project of its own: this load never ends, and later pages wait for it.
    const { unmount } = open({ scratchpad: '', projectPath: '/never-loaded' });
    type('typed before the notes arrived');
    unmount();
    await settle();
    expect(sent('/api/scratchpad')).toEqual([]);
  });

  it('the next session of the project loads only after that save', async () => {
    const release = hold('/api/scratchpad');
    const { unmount } = open();
    type('last words');
    unmount();
    open({ scratchpad: '' });
    await settle();
    // Only the first page's own look before it saves.
    expect(sent('/api/scratchpad', 'GET')).toHaveLength(1);
    release({ content: 'last words' });
    await settle();
    expect(sent('/api/scratchpad', 'GET')).toHaveLength(2);
  });

  // Svelte props are live: during a keyed teardown they already hold the next
  // session's values.
  it('saves to the project it was opened for when its prop changes on the way out', async () => {
    const view = open();
    type('last words');
    void view.rerender({ projectPath: '/other' });
    view.unmount();
    await settle();
    expect(sent('/api/scratchpad').map(({ body }) => JSON.parse(body).project)).toEqual(['/repo']);
  });
});

describe('btw', () => {
  const open = async () => {
    q('#pi-btw-button')?.remove();
    document.body.insertAdjacentHTML('beforeend', '<button id="pi-btw-button"></button>');
    const view = render(BtwPopup, { cwd: '/repo', parentId: sessionId });
    if (q('.pi-btw-window').hidden) q('#pi-btw-button').click();
    await settle();
    return view;
  };
  const send = async (text) => {
    q('#pi-btw-input').value = text;
    q('#pi-btw-form').dispatchEvent(new Event('submit', { cancelable: true }));
    await settle();
  };
  beforeEach(() => localStorage.clear());

  it('creates the chat and sends to it on one machine, and leaves nothing running', async () => {
    const release = hold('/api/btw/new');
    const { unmount } = await open();
    await send('hello');
    moveToPirc();
    unmount();
    const setInterval = vi.spyOn(window, 'setInterval');
    release({ id: 'btw.jsonl' });
    await settle();
    expect(urls(sent('/api/'))).toEqual(['/api/btw/new', '/api/chat?id=btw.jsonl']);
    expect(sources.filter(({ closed }) => !closed)).toEqual([]);
    expect(setInterval).not.toHaveBeenCalled();
  });

  it('opens no stream when its first load returns after leaving', async () => {
    const release = hold('/api/btw?');
    const { unmount } = await open();
    moveToPirc();
    unmount();
    release({ sessionId: 'btw.jsonl' });
    await settle();
    expect(sources.filter(({ closed }) => !closed)).toEqual([]);
  });

  it('stops the run on its own machine', async () => {
    answers.push(['/api/btw?', () => reply({ sessionId: 'btw.jsonl' })]);
    await open();
    await send('go');
    moveToPirc();
    q('#pi-btw-send').click();
    await settle();
    expect(urls(sent('/api/chat/cancel'))).toEqual(['/api/chat/cancel?id=btw.jsonl&takeSteers=1']);
  });

  it('keeps a message that fails after leaving for that machine', async () => {
    answers.push(['/api/btw?', () => reply({ sessionId: 'btw.jsonl' })]);
    const release = hold('/api/chat?');
    const first = await open();
    await send('do not lose me');
    moveToPirc();
    first.unmount();
    release({ error: 'boom' }, 500);
    await settle();
    const other = await open();
    expect(q('#pi-btw-input').value).toBe('');
    moveToHub();
    other.unmount();
    await open();
    expect(q('#pi-btw-input').value).toBe('do not lose me');
  });

  it('keeps that message for its own session when the prop changes on the way out', async () => {
    answers.push(['/api/btw?', () => reply({ sessionId: 'btw.jsonl' })]);
    const release = hold('/api/chat?');
    const first = await open();
    await send('mine');
    void first.rerender({ parentId: `next-${sessionId}` });
    first.unmount();
    release({ error: 'boom' }, 500);
    await settle();
    await open();
    expect(q('#pi-btw-input').value).toBe('mine');
  });
});

describe('annotations', () => {
  it('a delete that returns after leaving does not load the next session', async () => {
    document.body.innerHTML = '<div id="messages"></div>';
    const scopes = [q('#messages')];
    let deleted;
    const api = {
      list: vi.fn(async () => [{ id: 'a1', anchorId: 'x', text: 'note' }]),
      remove: vi.fn(() => new Promise((resolve) => (deleted = resolve))),
    };
    const nextApi = { list: vi.fn(async () => []) };
    const view = render(AnnotationLayer, { api, scopes });
    await settle();
    q('[data-action="delete"]').click();
    void view.rerender({ api: nextApi, scopes });
    view.unmount();
    nextApi.list.mockClear();
    deleted();
    await settle();
    expect(api.remove).toHaveBeenCalledWith('a1');
    expect(nextApi.list).not.toHaveBeenCalled();
  });
});

describe('live updates', () => {
  const entry = { type: 'message', id: 'a', message: { role: 'user', content: 'hi' } };
  let reconcileEntries;
  const open = () => {
    reconcileEntries = vi.fn();
    document.body.insertAdjacentHTML('beforeend', '<div id="messages"></div>');
    setSessionRuntime({
      model: { entries: [entry], from: 0, total: 1, hash: 'h', outline: null },
      reconcileEntries,
    });
    return render(LiveReload, { sessionId });
  };

  it('catches up, reloads and reconnects on its own machine during the hold', async () => {
    answers.push([
      '/api/session',
      (url) =>
        reply(url.includes('since=') ? { reset: true } : { entries: [entry], total: 9, hash: 'x' }),
    ]);
    open();
    moveToPirc();
    sources[0].onopen({});
    await settle();
    expect(urls(sent('/api/session', 'GET'))).toEqual([
      `/api/session?id=${sessionId}&from=1&count=0`,
      `/api/session?id=${sessionId}&since=1&hash=h&images=later`,
      `/api/session?id=${sessionId}&images=later`,
    ]);
    window.dispatchEvent(new Event('online'));
    expect(urls(sources)).toEqual([`/events?id=${sessionId}`, `/events?id=${sessionId}`]);
  });

  it('a reload that finishes after leaving does not touch the next page', async () => {
    const release = hold('/api/session');
    const { unmount } = open();
    sources[0].onmessage({ data: 'reload' });
    await settle();
    moveToPirc();
    unmount();
    document.body.innerHTML =
      '<span id="pi-chat-status" class="running"></span><div id="messages"></div>';
    Object.assign(sessionTitle, { id: sessionId, name: 'Title on pirc' });
    const reloaded = vi.fn();
    window.addEventListener('pi-session-reload', reloaded);
    release({ entries: [entry], from: 1, total: 1, hash: 'h', name: 'Title on the hub' });
    await settle();
    window.removeEventListener('pi-session-reload', reloaded);
    expect(sessionTitle.name).toBe('Title on pirc');
    expect(q('#messages').children).toHaveLength(0);
    expect(reconcileEntries).not.toHaveBeenCalled();
    expect(reloaded).not.toHaveBeenCalled();
    expect(sent('/api/session', 'GET')).toHaveLength(1);
  });

  it('stops the "Working…" animation when leaving during a run', () => {
    const started = vi.spyOn(globalThis, 'setInterval');
    const stopped = vi.spyOn(globalThis, 'clearInterval');
    const { unmount } = open();
    window.dispatchEvent(new Event('pi-worker-running'));
    const spinner = started.mock.calls.findIndex(([, delay]) => delay === 100);
    const timer = started.mock.results[spinner].value;
    unmount();
    expect(stopped).toHaveBeenCalledWith(timer);
  });
});
