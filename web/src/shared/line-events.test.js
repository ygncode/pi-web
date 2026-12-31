import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { JSDOM } from 'jsdom';
import { createLineEventSource, isServiceMode } from './line-events.js';
import { machinesStore } from './machines-store.svelte.js';

class FakeSocket {
  static all = [];
  constructor(url) {
    this.url = url;
    this.sent = [];
    this.readyState = 0;
    FakeSocket.all.push(this);
  }
  send(text) {
    this.sent.push(text);
  }
  frames() {
    return this.sent.filter((s) => s.startsWith('{"t"')).map((s) => JSON.parse(s));
  }
  open() {
    this.readyState = 1;
    this.onopen?.();
  }
  receive(value) {
    this.onmessage?.({ data: JSON.stringify(value) });
  }
  close() {
    this.readyState = 3;
    this.onclose?.({ code: 1000 });
  }
}

function setup() {
  const dom = new JSDOM('<body></body>', { url: 'https://app.test/m/abc/session?id=s1' });
  let visibility = 'visible';
  Object.defineProperty(dom.window.document, 'visibilityState', {
    configurable: true,
    get: () => visibility,
  });
  const LineEventSource = createLineEventSource({
    windowImpl: dom.window,
    documentImpl: dom.window.document,
    WebSocketImpl: FakeSocket,
  });
  return {
    dom,
    LineEventSource,
    hide() {
      visibility = 'hidden';
      dom.window.document.dispatchEvent(new dom.window.Event('visibilitychange'));
    },
    show() {
      visibility = 'visible';
      dom.window.document.dispatchEvent(new dom.window.Event('visibilitychange'));
    },
  };
}

describe('line events', () => {
  beforeEach(() => {
    FakeSocket.all = [];
    vi.useFakeTimers();
  });
  afterEach(() => vi.useRealTimers());

  it('knows service mode from the shell', () => {
    const dom = new JSDOM('<head><meta name="pi-web-service" content="1"></head>');
    expect(isServiceMode(dom.window.document)).toBe(true);
    expect(isServiceMode(new JSDOM('').window.document)).toBe(false);
  });

  it('shares one socket per machine, and subscribes each topic', () => {
    const { LineEventSource } = setup();
    const a = new LineEventSource('/m/abc/events?id=s1');
    const b = new LineEventSource('/m/abc/events?id=__all__');
    expect(FakeSocket.all).toHaveLength(1);
    expect(FakeSocket.all[0].url).toBe('wss://app.test/m/abc/live');
    FakeSocket.all[0].open();
    expect(FakeSocket.all[0].frames()).toEqual([
      { t: 'sub', topic: 's1' },
      { t: 'sub', topic: '__all__' },
    ]);
    a.close();
    b.close();
  });

  it('opens when the machine is online, and passes events on', () => {
    const { LineEventSource } = setup();
    const source = new LineEventSource('/m/abc/events?id=s1');
    const opened = vi.fn();
    const reloads = [];
    source.onopen = opened;
    source.addEventListener('message', (e) => reloads.push(e.data));
    const socket = FakeSocket.all[0];
    socket.open();
    socket.receive({ t: 'line', online: true });
    expect(opened).toHaveBeenCalledTimes(1);
    expect(source.readyState).toBe(1);
    socket.receive({ t: 'ev', topic: 's1', name: '', data: 'reload' });
    socket.receive({ t: 'ev', topic: 'other', name: '', data: 'not for us' });
    expect(reloads).toEqual(['reload']);
    source.close();
  });

  it('says once that the account changed, also after the connection was gone', () => {
    const { dom, LineEventSource } = setup();
    const changed = vi.fn();
    dom.window.addEventListener('pi:account-changed', changed);
    const a = new LineEventSource('/m/abc/events?id=s1');
    const b = new LineEventSource('/m/def/events?id=__all__');
    for (const socket of FakeSocket.all) socket.open();
    vi.advanceTimersByTime(1000);
    expect(changed).not.toHaveBeenCalled(); // The page has just loaded.
    for (const socket of FakeSocket.all) socket.receive({ t: 'account' });
    vi.advanceTimersByTime(1000);
    expect(changed).toHaveBeenCalledTimes(1);
    FakeSocket.all[0].onclose({ code: 1006 });
    vi.advanceTimersByTime(2000);
    FakeSocket.all[2].open();
    vi.advanceTimersByTime(1000);
    expect(changed).toHaveBeenCalledTimes(2);
    a.close();
    b.close();
  });

  it('puts live text together and hands on whole previews', () => {
    const { LineEventSource } = setup();
    const source = new LineEventSource('/m/abc/events?id=s1');
    const previews = [];
    source.addEventListener('chat-preview', (e) => previews.push(JSON.parse(e.data)));
    const socket = FakeSocket.all[0];
    socket.open();
    socket.receive([
      { t: 'text', topic: 's1', n: 0, full: 'Hello' },
      { t: 'text', topic: 's1', n: 1, add: ' wor' },
      { t: 'text', topic: 's1', n: 2, add: 'ld', done: true },
    ]);
    expect(previews).toEqual([
      { content: 'Hello', done: false },
      { content: 'Hello wor', done: false },
      { content: 'Hello world', done: true },
    ]);
    source.close();
  });

  it('asks for everything again after a missed piece of text', () => {
    const { LineEventSource } = setup();
    const source = new LineEventSource('/m/abc/events?id=s1');
    const previews = [];
    source.addEventListener('chat-preview', (e) => previews.push(JSON.parse(e.data)));
    const socket = FakeSocket.all[0];
    socket.open();
    socket.receive({ t: 'text', topic: 's1', n: 0, full: 'Hel' });
    socket.receive({ t: 'text', topic: 's1', n: 2, add: 'lo' });
    expect(previews).toEqual([{ content: 'Hel', done: false }]);
    expect(socket.frames().filter((f) => f.t === 'sub')).toHaveLength(2);
    source.close();
  });

  it('confirms an ask with seen', () => {
    const { LineEventSource } = setup();
    const source = new LineEventSource('/m/abc/events?id=s1');
    const socket = FakeSocket.all[0];
    socket.open();
    socket.receive({ t: 'ev', topic: 's1', name: 'run', data: '{}', ask: true });
    expect(socket.frames()).toContainEqual({ t: 'seen', topic: 's1' });
    source.close();
  });

  it('lets go of the last page of a topic with unsub, and of the socket with the last topic', () => {
    const { LineEventSource } = setup();
    const a = new LineEventSource('/m/abc/events?id=s1');
    const b = new LineEventSource('/m/abc/events?id=s1');
    const socket = FakeSocket.all[0];
    socket.open();
    a.close();
    expect(socket.frames().filter((f) => f.t === 'unsub')).toHaveLength(0);
    b.close();
    expect(socket.frames()).toContainEqual({ t: 'unsub', topic: 's1' });
    expect(socket.readyState).toBe(3);
  });

  it('unsubscribes a hidden page after a minute and closes after five, and catches up on return', () => {
    const { LineEventSource, hide, show } = setup();
    const session = new LineEventSource('/m/abc/events?id=s1');
    const list = new LineEventSource('/m/abc/events?id=__all__');
    const opened = vi.fn();
    session.onopen = opened;
    let socket = FakeSocket.all[0];
    socket.open();
    socket.receive({ t: 'line', online: true });
    expect(opened).toHaveBeenCalledTimes(1);

    hide();
    vi.advanceTimersByTime(59_000);
    expect(socket.frames().filter((f) => f.t === 'unsub')).toHaveLength(0);
    vi.advanceTimersByTime(2000);
    expect(socket.frames()).toContainEqual({ t: 'unsub', topic: 's1' });
    expect(socket.frames()).not.toContainEqual({ t: 'unsub', topic: '__all__' });

    show();
    expect(socket.frames().filter((f) => f.t === 'sub' && f.topic === 's1')).toHaveLength(2);
    expect(opened).toHaveBeenCalledTimes(2);

    hide();
    vi.advanceTimersByTime(5 * 60_000 + 1000);
    expect(socket.readyState).toBe(3);
    vi.advanceTimersByTime(60 * 60_000);
    expect(FakeSocket.all).toHaveLength(1);

    show();
    expect(FakeSocket.all).toHaveLength(2);
    socket = FakeSocket.all[1];
    socket.open();
    socket.receive({ t: 'line', online: true });
    expect(socket.frames().map((f) => f.topic)).toEqual(['s1', '__all__']);
    expect(opened).toHaveBeenCalledTimes(3);
    session.close();
    list.close();
  });

  it('reports a lost machine as an error, and opens again when it is back', () => {
    const { LineEventSource } = setup();
    const source = new LineEventSource('/m/abc/events?id=s1');
    const errors = vi.fn();
    const opened = vi.fn();
    source.onerror = errors;
    source.onopen = opened;
    const socket = FakeSocket.all[0];
    socket.open();
    socket.receive({ t: 'line', online: true });
    socket.receive({ t: 'line', online: false });
    expect(errors).toHaveBeenCalledTimes(1);
    expect(source.readyState).toBe(0);
    socket.receive({ t: 'line', online: true });
    expect(opened).toHaveBeenCalledTimes(2);
    source.close();
  });

  it('reconnects a socket that broke, after a pause', () => {
    const { LineEventSource } = setup();
    const source = new LineEventSource('/m/abc/events?id=s1');
    FakeSocket.all[0].open();
    FakeSocket.all[0].onclose({ code: 1006 });
    expect(FakeSocket.all).toHaveLength(1);
    vi.advanceTimersByTime(2000);
    expect(FakeSocket.all).toHaveLength(2);
    source.close();
  });

  it('refuses a stream that is not a machine topic', async () => {
    const { LineEventSource } = setup();
    const source = new LineEventSource('/events?id=__all__');
    const errors = vi.fn();
    source.onerror = errors;
    await Promise.resolve();
    expect(errors).toHaveBeenCalled();
    expect(source.readyState).toBe(2);
    expect(FakeSocket.all).toHaveLength(0);
  });
});

describe('all machines in one stream (/api/machines/events)', () => {
  beforeEach(() => {
    FakeSocket.all = [];
  });

  function merged(machines) {
    const dom = new JSDOM('<body></body>', { url: 'https://app.test/' });
    const fetchImpl = vi.fn(async () => ({
      ok: true,
      json: async () => ({ machines: machines.map((id) => ({ id })) }),
    }));
    const LineEventSource = createLineEventSource({
      windowImpl: dom.window,
      documentImpl: dom.window.document,
      WebSocketImpl: FakeSocket,
      fetchImpl,
    });
    return { LineEventSource, fetchImpl };
  }
  const flush = async () => {
    for (let i = 0; i < 5; i++) await Promise.resolve();
  };

  it("serves the page's machine under its own names and the others as machine-event, asking for the list once", async () => {
    const { LineEventSource, fetchImpl } = merged(['abc', 'def']);
    const source = new LineEventSource('/api/machines/events?page=abc');
    await flush();
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(FakeSocket.all.map((s) => s.url).sort()).toEqual([
      'wss://app.test/m/abc/live',
      'wss://app.test/m/def/live',
    ]);
    const own = vi.fn();
    const others = [];
    source.addEventListener('session-index', own);
    source.addEventListener('machine-event', (e) => others.push(JSON.parse(e.data)));
    for (const socket of FakeSocket.all) {
      socket.open();
      socket.receive({ t: 'line', online: true });
    }
    await flush();
    const [abc, def] = ['abc', 'def'].map((id) =>
      FakeSocket.all.find((s) => s.url.includes(`/m/${id}/`)),
    );
    expect(abc.frames()).toEqual([{ t: 'sub', topic: '__all__' }]);
    expect(def.frames()).toEqual([{ t: 'sub', topic: '__all__' }]);
    abc.receive({ t: 'ev', topic: '__all__', name: 'session-index', data: '{"n":1}' });
    def.receive({ t: 'ev', topic: '__all__', name: 'session-index', data: '{"n":2}' });
    def.receive({ t: 'ev', topic: '__all__', name: 'settings', data: '{}' });
    expect(own).toHaveBeenCalledTimes(1);
    expect(others).toContainEqual({ machine: 'def', event: 'session-index', data: { n: 2 } });
    expect(others).toContainEqual({ machine: 'def', event: 'connection', data: { online: true } });
    expect(others.filter((o) => o.event === 'settings')).toHaveLength(0);
    expect(source.readyState).toBe(1);
    source.close();
    expect(FakeSocket.all.every((s) => s.readyState === 3)).toBe(true);
  });

  it('drops machine-event from a machine itself', async () => {
    const { LineEventSource } = merged(['abc']);
    const source = new LineEventSource('/api/machines/events?page=abc');
    await flush();
    const got = [];
    source.addEventListener('machine-event', (e) => got.push(JSON.parse(e.data)));
    const socket = FakeSocket.all[0];
    socket.open();
    socket.receive({
      t: 'ev',
      topic: '__all__',
      name: 'machine-event',
      data: '{"machine":"zzz","event":"connection","data":{"online":false}}',
    });
    expect(got.filter((g) => g.machine === 'zzz')).toHaveLength(0);
    source.close();
  });

  it('a machine socket tells its __all__ source when the machine comes and goes', async () => {
    const { LineEventSource } = merged([]);
    const source = new LineEventSource('/m/abc/events?id=__all__');
    const got = [];
    source.addEventListener('machine-event', (e) => got.push(JSON.parse(e.data)));
    FakeSocket.all[0].open();
    FakeSocket.all[0].receive({ t: 'line', online: true });
    FakeSocket.all[0].receive({ t: 'line', online: false });
    await flush();
    expect(got).toEqual([
      { machine: 'abc', event: 'connection', data: { online: true } },
      { machine: 'abc', event: 'connection', data: { online: false } },
    ]);
    source.close();
  });
});

describe('too many pages', () => {
  beforeEach(() => {
    FakeSocket.all = [];
    vi.useFakeTimers();
  });
  afterEach(() => vi.useRealTimers());

  it('on pages-full says so and does not reconnect', () => {
    const { dom, LineEventSource } = setup();
    const source = new LineEventSource('/m/abc/events?id=s1');
    const socket = FakeSocket.all[0];
    socket.open();
    socket.receive({ t: 'pages-full' });
    socket.onclose({ code: 4011 });
    vi.advanceTimersByTime(60_000);
    expect(FakeSocket.all).toHaveLength(1);
    expect(dom.window.document.getElementById('service-pages-notice').textContent).toMatch(
      /too many/,
    );
    source.close();
  });
});

describe('the busy-time limit', () => {
  beforeEach(() => {
    FakeSocket.all = [];
  });

  it('is known while it lasts, and the list is asked for the numbers', async () => {
    const fetchMock = vi.fn(async () => Response.json({ self: null, machines: [] }));
    vi.stubGlobal('fetch', fetchMock);
    const { LineEventSource } = setup();
    const source = new LineEventSource('/m/abc/events?id=s1');
    const socket = FakeSocket.all[0];
    socket.open();
    socket.receive({ t: 'limit', over: true });
    await vi.waitFor(() => expect(machinesStore.loaded).toBe(true));
    expect(machinesStore.isOverLimit).toBe(true);
    socket.receive({ t: 'limit', over: false });
    expect(machinesStore.isOverLimit).toBe(false);
    source.close();
    vi.unstubAllGlobals();
  });

  describe('a pause', () => {
    const NOW = Date.UTC(2027, 0, 20);
    const until = Date.UTC(2027, 1, 1);
    let isPaused, asked;
    beforeEach(() => {
      vi.useFakeTimers({ now: NOW });
      isPaused = true;
      asked = 0;
      machinesStore.liveTime = null;
      vi.stubGlobal('fetch', async () => {
        asked++;
        const paused = isPaused ? { liveTime: { state: 'paused', until } } : {};
        return Response.json({ self: null, machines: [], ...paused });
      });
    });
    afterEach(() => {
      vi.useRealTimers();
      vi.unstubAllGlobals();
      machinesStore.liveTime = null;
    });
    /** A website that refuses while paused: the browser only says 1006. */
    const refuseNew = async (ms) => {
      const seen = new Set();
      for (let at = 0; at < ms; at += 1000) {
        await vi.advanceTimersByTimeAsync(1000);
        for (const socket of FakeSocket.all) {
          if (seen.has(socket)) continue;
          seen.add(socket);
          if (isPaused) socket.onclose({ code: 1006 });
        }
      }
    };

    it('a page opened meanwhile stops connecting, and asks once an hour', async () => {
      const { LineEventSource } = setup();
      const source = new LineEventSource('/m/abc/events?id=s1');
      await refuseNew(10 * 60_000);
      expect(FakeSocket.all).toHaveLength(1);
      expect(asked).toBe(1);
      const other = new LineEventSource('/m/abc/events?id=s2');
      await refuseNew(3 * 3600_000);
      expect(FakeSocket.all).toHaveLength(1);
      expect(asked).toBeLessThanOrEqual(5); // and once for the second source
      source.close();
      other.close();
    });

    it('a page that was open does the same, and goes on by itself when it is over', async () => {
      const { LineEventSource } = setup();
      const source = new LineEventSource('/m/abc/events?id=s1');
      FakeSocket.all[0].open();
      FakeSocket.all[0].onclose({ code: 4004 });
      await refuseNew(20 * 60_000);
      expect(FakeSocket.all).toHaveLength(1);
      isPaused = false;
      await vi.advanceTimersByTimeAsync(3600_000);
      expect(FakeSocket.all).toHaveLength(2);
      source.close();
    });

    it('asks again when the page is shown again', async () => {
      const { LineEventSource, hide, show } = setup();
      const source = new LineEventSource('/m/abc/events?id=s1');
      await refuseNew(60_000);
      for (const hiddenFor of [10_000, 10 * 60_000]) {
        const before = FakeSocket.all.length;
        hide();
        await vi.advanceTimersByTimeAsync(hiddenFor);
        isPaused = false;
        show();
        await vi.advanceTimersByTimeAsync(100);
        expect(FakeSocket.all).toHaveLength(before + 1);
        isPaused = true;
        FakeSocket.all.at(-1).onclose({ code: 1006 });
        await refuseNew(10 * 60_000); // it learns of the new pause meanwhile
      }
      source.close();
    });

    it('without an end it asks once an hour too', async () => {
      vi.stubGlobal('fetch', async () => {
        asked++;
        return Response.json({ self: null, machines: [], liveTime: { state: 'paused' } });
      });
      const { LineEventSource } = setup();
      const source = new LineEventSource('/m/abc/events?id=s1');
      await refuseNew(2.5 * 3600_000);
      expect(FakeSocket.all).toHaveLength(1);
      expect(asked).toBe(3);
      source.close();
    });

    it('a website that is only out of reach is tried as before, also when the list never answers', async () => {
      vi.stubGlobal('fetch', () => {
        asked++;
        return new Promise(() => {});
      });
      const { LineEventSource } = setup();
      const source = new LineEventSource('/m/abc/events?id=s1');
      await refuseNew(10 * 60_000);
      expect(FakeSocket.all.length).toBeGreaterThan(12);
      expect(asked).toBeLessThanOrEqual(3);
      source.close();
    });
  });
});
