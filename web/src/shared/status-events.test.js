import { describe, expect, it, vi, beforeEach } from 'vitest';
import { createStatusEvents } from './status-events.js';
import { createAppEvents } from './app-events.js';

class FakeEventSource {
  constructor(url) {
    this.url = url;
    this.listeners = {};
    this.close = vi.fn();
    FakeEventSource.instances.push(this);
  }
  addEventListener(name, fn) {
    (this.listeners[name] ||= []).push(fn);
  }
  emit(name, data) {
    const event = { data };
    for (const fn of this.listeners[name] || []) fn(event);
  }
}
FakeEventSource.instances = [];

describe('createStatusEvents', () => {
  beforeEach(() => {
    FakeEventSource.instances = [];
  });

  it('subscribes to all-session status events and exposes parsed callbacks', () => {
    const onSnapshot = vi.fn();
    const onDelta = vi.fn();
    const onMessage = vi.fn();

    const sub = createStatusEvents({
      EventSourceImpl: FakeEventSource,
      onSnapshot,
      onDelta,
      onMessage,
    });
    sub.connect();

    const es = FakeEventSource.instances[0];
    expect(es.url).toBe('/events?id=__all__');

    es.emit(
      'status-snapshot',
      JSON.stringify({
        running: ['a.jsonl'],
        statuses: { 'a.jsonl': { model: 'm', modelProvider: 'p', project: '/repo' } },
      }),
    );
    es.emit(
      'status-delta',
      JSON.stringify({
        id: 'a.jsonl',
        running: false,
        model: 'm',
        modelProvider: 'p',
        project: '/repo',
      }),
    );
    es.emit('message', 'new-session');

    expect(onSnapshot).toHaveBeenCalledWith({
      ids: ['a.jsonl'],
      statuses: { 'a.jsonl': { model: 'm', modelProvider: 'p', project: '/repo' } },
    });
    expect(onDelta).toHaveBeenCalledWith({
      id: 'a.jsonl',
      running: false,
      model: 'm',
      modelName: '',
      modelProvider: 'p',
      project: '/repo',
    });
    expect(onMessage).toHaveBeenCalledWith('new-session');
    sub.cleanup();
  });

  it('ignores malformed payloads and invalid delta shapes', () => {
    const onSnapshot = vi.fn();
    const onDelta = vi.fn();
    const sub = createStatusEvents({ EventSourceImpl: FakeEventSource, onSnapshot, onDelta });
    sub.connect();
    const es = FakeEventSource.instances[0];

    es.emit('status-snapshot', '{bad');
    es.emit('status-snapshot', JSON.stringify({ running: 'a.jsonl' }));
    es.emit('status-delta', JSON.stringify({ running: true }));

    expect(onSnapshot).not.toHaveBeenCalled();
    expect(onDelta).not.toHaveBeenCalled();
    sub.cleanup();
  });

  it('shares the machine stream and asks for a fresh snapshot when joining an open stream', () => {
    window.history.replaceState({}, '', '/m/pirc/');
    const schedules = createAppEvents({ event: 'schedules', EventSourceImpl: FakeEventSource });
    const onSnapshot = vi.fn();
    const status = createStatusEvents({ EventSourceImpl: FakeEventSource, onSnapshot });
    try {
      schedules.connect();
      const [first] = FakeEventSource.instances;
      first.readyState = 1;
      status.connect();
      expect(first.close).toHaveBeenCalledOnce();
      expect(FakeEventSource.instances.map((es) => es.url)).toEqual([
        '/m/pirc/events?id=__all__',
        '/m/pirc/events?id=__all__',
      ]);
      const [, reopened] = FakeEventSource.instances;
      reopened.emit('status-snapshot', '{"running":["remote-session"]}');
      expect(onSnapshot).toHaveBeenCalledExactlyOnceWith({ ids: ['remote-session'], statuses: {} });
      status.cleanup();
      expect(reopened.close).not.toHaveBeenCalled();
    } finally {
      status.cleanup();
      schedules.cleanup();
      window.history.replaceState({}, '', '/');
    }
  });

  it('passes session index changes on', () => {
    const onSessionIndex = vi.fn();
    const sub = createStatusEvents({ EventSourceImpl: FakeEventSource, onSessionIndex });
    sub.connect();
    const es = FakeEventSource.instances[0];
    es.emit('session-index', '{bad');
    es.emit('session-index', JSON.stringify({ type: 'removed', id: 'a.jsonl', seq: 2 }));
    expect(onSessionIndex).toHaveBeenCalledExactlyOnceWith({
      type: 'removed',
      id: 'a.jsonl',
      seq: 2,
    });
    sub.cleanup();
  });

  it('reconnects a stream that went silent, but not one that is still talking', () => {
    vi.useFakeTimers();
    try {
      const sub = createStatusEvents({ EventSourceImpl: FakeEventSource });
      sub.connect();
      vi.advanceTimersByTime(50000);
      FakeEventSource.instances[0].emit('session-index', JSON.stringify({ type: 'hello' }));
      vi.advanceTimersByTime(50000);
      expect(FakeEventSource.instances).toHaveLength(1);

      vi.advanceTimersByTime(30000);
      expect(FakeEventSource.instances).toHaveLength(2);
      expect(FakeEventSource.instances[0].close).toHaveBeenCalled();

      sub.cleanup();
      vi.advanceTimersByTime(300000);
      expect(FakeEventSource.instances).toHaveLength(2);
    } finally {
      vi.useRealTimers();
    }
  });

  it('closes an existing stream before reconnecting and removes pagehide listener on cleanup', () => {
    const removeEventListener = vi.fn();
    const addEventListener = vi.fn();
    const sub = createStatusEvents({
      EventSourceImpl: FakeEventSource,
      windowImpl: { addEventListener, removeEventListener },
    });

    sub.connect();
    const first = FakeEventSource.instances[0];
    sub.connect();

    expect(first.close).toHaveBeenCalledTimes(1);
    expect(addEventListener).toHaveBeenCalledWith('pagehide', expect.any(Function));
    expect(addEventListener).toHaveBeenCalledWith('pageshow', expect.any(Function));

    sub.cleanup();
    expect(FakeEventSource.instances[1].close).toHaveBeenCalledTimes(1);
    expect(removeEventListener).toHaveBeenCalledWith('pagehide', expect.any(Function));
    expect(removeEventListener).toHaveBeenCalledWith('pageshow', expect.any(Function));
  });
});
