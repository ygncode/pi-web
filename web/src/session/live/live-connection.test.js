import { describe, expect, it, vi } from 'vitest';
import { JSDOM } from 'jsdom';
import { reconnectDelay, setupSessionLiveConnection } from './live-connection.js';
import { wireSessionEvents } from './live-events.js';

function setupDom() {
  const dom = new JSDOM('<body></body>', { url: 'http://localhost/session?id=s1' });
  Object.defineProperty(dom.window.document, 'hidden', {
    configurable: true,
    value: false,
  });
  return dom;
}

describe('live connection', () => {
  it('computes capped reconnect delays with jitter', () => {
    expect(reconnectDelay(0, { randomImpl: () => 0 })).toBe(1000);
    expect(reconnectDelay(1, { randomImpl: () => 0.25 })).toBe(2125);
    expect(reconnectDelay(10, { randomImpl: () => 0.998 })).toBe(30499);
  });

  it('connects, wires events, and closes the previous EventSource on reconnect', () => {
    const dom = setupDom();
    const first = { close: vi.fn(), readyState: 1 };
    const second = { close: vi.fn(), readyState: 1 };
    const createEventSource = vi.fn().mockReturnValueOnce(first).mockReturnValueOnce(second);
    const wireEvents = vi.fn();

    const connection = setupSessionLiveConnection({
      documentImpl: dom.window.document,
      windowImpl: dom.window,
      sessionId: 's1',
      machineId: '',
      createEventSource,
      wireEvents,
    });

    expect(connection.connect()).toBe(first);
    expect(connection.connect()).toBe(second);
    expect(first.close).toHaveBeenCalled();
    expect(createEventSource).toHaveBeenCalledWith('s1', {
      machineId: '',
      EventSourceImpl: dom.window.EventSource,
    });
    expect(wireEvents).toHaveBeenCalledTimes(2);

    connection.dispose();
    expect(second.close).toHaveBeenCalled();
  });

  it('schedules manual reconnect only when EventSource is closed', () => {
    const dom = setupDom();
    const timers = [];
    const eventSource = { close: vi.fn(), readyState: 2 };
    const replacement = { close: vi.fn(), readyState: 1 };
    const createEventSource = vi
      .fn()
      .mockReturnValueOnce(eventSource)
      .mockReturnValueOnce(replacement);
    const onReload = vi.fn();
    const wireEvents = vi.fn(({ onError }) => {
      eventSource.onError = onError;
    });

    const connection = setupSessionLiveConnection({
      documentImpl: dom.window.document,
      windowImpl: dom.window,
      sessionId: 's1',
      machineId: '',
      createEventSource,
      wireEvents,
      onReload,
      setTimeoutImpl: (cb, delay) => {
        timers.push({ cb, delay });
        return timers.length;
      },
      clearTimeoutImpl: vi.fn(),
      randomImpl: () => 0,
    });
    connection.connect();
    eventSource.onError(new Error('closed'));

    expect(timers).toHaveLength(1);
    expect(timers[0].delay).toBe(1000);
    timers[0].cb();

    expect(createEventSource).toHaveBeenCalledTimes(2);
    // The replacement source catches up through its own 'open' reload.
    expect(onReload).not.toHaveBeenCalled();
    connection.dispose();
  });

  it('reloads on visibilitychange and reconnects when the source is closed', () => {
    const dom = setupDom();
    const active = { close: vi.fn(), readyState: 1 };
    const closed = { close: vi.fn(), readyState: 2 };
    const replacement = { close: vi.fn(), readyState: 1 };
    const createEventSource = vi
      .fn()
      .mockReturnValueOnce(active)
      .mockReturnValueOnce(closed)
      .mockReturnValueOnce(replacement);
    const onReload = vi.fn();

    const connection = setupSessionLiveConnection({
      documentImpl: dom.window.document,
      windowImpl: dom.window,
      sessionId: 's1',
      machineId: '',
      createEventSource,
      wireEvents: vi.fn(),
      onReload,
    });
    connection.connect();
    dom.window.document.dispatchEvent(new dom.window.Event('visibilitychange'));
    expect(onReload).toHaveBeenCalledTimes(1);
    expect(createEventSource).toHaveBeenCalledTimes(1);

    connection.connect();
    dom.window.document.dispatchEvent(new dom.window.Event('visibilitychange'));
    expect(onReload).toHaveBeenCalledTimes(1);
    expect(createEventSource).toHaveBeenCalledTimes(3);
    expect(closed.close).toHaveBeenCalled();

    connection.dispose();
  });

  it('reconnects and reloads when the browser comes online', () => {
    const dom = setupDom();
    const first = { close: vi.fn(), readyState: 1 };
    const second = { close: vi.fn(), readyState: 1 };
    const createEventSource = vi.fn().mockReturnValueOnce(first).mockReturnValueOnce(second);
    const onReload = vi.fn();

    const connection = setupSessionLiveConnection({
      documentImpl: dom.window.document,
      windowImpl: dom.window,
      sessionId: 's1',
      machineId: '',
      createEventSource,
      wireEvents: vi.fn(),
      onReload,
    });
    connection.connect();
    dom.window.dispatchEvent(new dom.window.Event('online'));

    expect(createEventSource).toHaveBeenCalledTimes(2);
    expect(first.close).toHaveBeenCalled();
    expect(onReload).not.toHaveBeenCalled();
    connection.dispose();
  });

  // An entry written after the page's initial /api/session load but before the
  // stream connected used to stay missing until a refresh: the server only
  // sends ':ok' on connect, and no 'reload' follows for writes it never saw.
  it('catches up with one reload each time a source opens, including reconnects', () => {
    const dom = setupDom();
    const sources = [];
    const createEventSource = vi.fn(() => {
      const source = { close: vi.fn(), readyState: 0, addEventListener: vi.fn() };
      sources.push(source);
      return source;
    });
    const onReload = vi.fn();
    const timers = [];

    const connection = setupSessionLiveConnection({
      documentImpl: dom.window.document,
      windowImpl: dom.window,
      sessionId: 's1',
      machineId: '',
      createEventSource,
      wireEvents: wireSessionEvents,
      onReload,
      setTimeoutImpl: (cb) => timers.push(cb),
      clearTimeoutImpl: vi.fn(),
      randomImpl: () => 0,
    });
    connection.connect();
    expect(onReload).not.toHaveBeenCalled();

    sources[0].readyState = 1;
    sources[0].onopen({ type: 'open' });
    expect(onReload).toHaveBeenCalledTimes(1);

    // The browser's own retry after a dropped stream opens the same source again.
    sources[0].onopen({ type: 'open' });
    expect(onReload).toHaveBeenCalledTimes(2);

    // A manual reconnect builds a new source; it reloads once it opens, not before.
    sources[0].readyState = 2;
    sources[0].onerror(new Error('closed'));
    timers.shift()();
    expect(sources).toHaveLength(2);
    expect(onReload).toHaveBeenCalledTimes(2);
    sources[1].onopen({ type: 'open' });
    expect(onReload).toHaveBeenCalledTimes(3);

    connection.dispose();
  });
});
