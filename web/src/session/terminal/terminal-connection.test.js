import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { connectTerminal } from './terminal-connection.js';

let sockets;
class FakeSocket {
  constructor(url) {
    Object.assign(this, { url: new URL(url), readyState: 0, sent: [], closed: false });
    sockets.push(this);
  }
  send(data) {
    this.sent.push(data);
  }
  close() {
    this.closed = true;
    this.readyState = 3;
  }
  open() {
    this.readyState = 1;
    this.onopen();
  }
  drop() {
    this.readyState = 3;
    this.onclose();
  }
}

let calls;
let runs;
let connection;
const latest = () => sockets.at(-1);
const messagesOf = (socket) =>
  socket.sent.filter((data) => typeof data === 'string').map((data) => JSON.parse(data));

beforeEach(() => {
  vi.useFakeTimers();
  sockets = [];
  runs = async () => true;
  calls = { output: [], messages: [], states: [], gone: 0 };
  connection = connectTerminal({
    id: 'T1',
    size: () => ({ cols: 90, rows: 20 }),
    onOutput: (bytes, shown) => calls.output.push([new TextDecoder().decode(bytes), shown]),
    onMessage: (message) => calls.messages.push(message),
    onState: (state) => calls.states.push(state),
    onGone: () => calls.gone++,
    stillRuns: () => runs(),
    WebSocketImpl: FakeSocket,
  });
});
afterEach(() => {
  connection.dispose();
  vi.useRealTimers();
});

describe('terminal connection', () => {
  it('confirms output only once it is on screen', () => {
    latest().open();
    latest().onmessage({ data: new TextEncoder().encode('hello').buffer });
    const [[text, shown]] = calls.output;
    expect(text).toBe('hello');
    expect(latest().sent).toEqual([]);
    shown();
    expect(messagesOf(latest())).toEqual([{ type: 'ack', bytes: 5 }]);
  });

  it('comes back as the same page after a lost connection', async () => {
    latest().open();
    latest().drop();
    await vi.advanceTimersByTimeAsync(600);
    expect(sockets).toHaveLength(2);
    expect(sockets[1].url.search).toBe(sockets[0].url.search);
    expect(calls.states).toEqual(['open', 'lost']);
  });

  it('drops what is typed while the connection is lost', async () => {
    latest().open();
    latest().drop();
    connection.send('rm -rf build\r');
    await vi.advanceTimersByTimeAsync(600);
    latest().open();
    expect(latest().sent).toEqual([]);
  });

  it('stops when the terminal has ended meanwhile', async () => {
    latest().open();
    runs = async () => false;
    latest().drop();
    await vi.advanceTimersByTimeAsync(60_000);
    expect(calls.gone).toBe(1);
    expect(sockets).toHaveLength(1);
  });

  it('keeps trying while the server cannot be reached', async () => {
    latest().open();
    runs = async () => {
      throw new Error('offline');
    };
    latest().drop();
    await vi.advanceTimersByTimeAsync(60_000);
    expect(calls.gone).toBe(0);
    runs = async () => true;
    await vi.advanceTimersByTimeAsync(6000);
    expect(sockets).toHaveLength(2);
  });

  it('replaces a silent connection when the page comes back', async () => {
    latest().open();
    document.dispatchEvent(new Event('visibilitychange'));
    expect(messagesOf(latest())).toEqual([{ type: 'ping' }]);
    await vi.advanceTimersByTimeAsync(5000);
    expect(sockets[0].closed).toBe(true);
    expect(sockets).toHaveLength(2);
  });

  it('keeps a connection that answers', async () => {
    latest().open();
    document.dispatchEvent(new Event('visibilitychange'));
    latest().onmessage({ data: '{"type":"pong"}' });
    await vi.advanceTimersByTimeAsync(5000);
    expect(sockets).toHaveLength(1);
    expect(calls.messages).toEqual([]);
  });

  it('splits a long paste into messages the server accepts', () => {
    latest().open();
    connection.send('x'.repeat(300_000));
    expect(latest().sent.map((bytes) => bytes.length)).toEqual([131072, 131072, 37856]);
  });
});

describe('on the website', () => {
  let visibility;
  beforeEach(() => {
    connection.dispose();
    sockets = [];
    calls.states = [];
    visibility = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
    connection = connectTerminal({
      id: 'T1',
      machineId: 'box',
      website: true,
      size: () => ({ cols: 90, rows: 20 }),
      onOutput: () => {},
      onMessage: () => {},
      onState: (state) => calls.states.push(state),
      onGone: () => calls.gone++,
      stillRuns: () => runs(),
      WebSocketImpl: FakeSocket,
    });
  });
  afterEach(() => visibility.mockRestore());

  const look = (state) => {
    visibility.mockReturnValue(state);
    document.dispatchEvent(new Event('visibilitychange'));
  };

  it('uses the machine on screen, and sends keys that follow each other together', async () => {
    expect(latest().url.pathname).toBe('/m/box/api/terminals/socket');
    latest().open();
    for (const key of 'ls\r') connection.send(key);
    expect(latest().sent).toHaveLength(0);
    await vi.advanceTimersByTimeAsync(20);
    expect(latest().sent.map((data) => new TextDecoder().decode(data))).toEqual(['ls\r']);
    connection.send('x'.repeat(100_000));
    await vi.advanceTimersByTimeAsync(20);
    expect(
      latest()
        .sent.slice(1)
        .map((data) => data.length),
    ).toEqual([65536, 34464]);
  });

  it('closes a minute after nobody looks, and comes back with the page', async () => {
    const socket = latest();
    socket.open();
    socket.send = () => queueMicrotask(() => socket.onmessage({ data: '{"type":"pong"}' }));
    look('hidden');
    await vi.advanceTimersByTimeAsync(59_000);
    expect(latest().closed).toBe(false);
    await vi.advanceTimersByTimeAsync(2_000);
    expect(latest().closed).toBe(true);
    await vi.advanceTimersByTimeAsync(600_000);
    expect(sockets).toHaveLength(1);
    look('visible');
    await vi.advanceTimersByTimeAsync(0);
    expect(sockets).toHaveLength(2);
  });

  it('does not try again after signing out', async () => {
    latest().open();
    latest().onclose({ code: 4012 });
    await vi.advanceTimersByTimeAsync(600_000);
    expect(sockets).toHaveLength(1);
  });
});
