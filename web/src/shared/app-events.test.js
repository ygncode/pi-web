import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { createAppEvents } from './app-events.js';
import { applyRemoteSettings } from './settings-live.js';
import { readStoredSettings } from './settings-store.js';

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
    for (const fn of this.listeners[name] || []) fn({ data });
  }
}
FakeEventSource.instances = [];

function fakeWindow() {
  const handlers = {};
  return {
    handlers,
    addEventListener: (name, fn) => (handlers[name] ||= []).push(fn),
    removeEventListener: (name, fn) => {
      handlers[name] = (handlers[name] || []).filter((h) => h !== fn);
    },
    fire: (name) => {
      for (const fn of handlers[name] || []) fn();
    },
  };
}

function subscribe(event, onEvent, windowImpl = fakeWindow()) {
  const sub = createAppEvents({ event, onEvent, EventSourceImpl: FakeEventSource, windowImpl });
  sub.connect();
  return sub;
}

describe('createAppEvents', () => {
  beforeEach(() => {
    FakeEventSource.instances = [];
  });

  afterEach(() => {
    window.history.replaceState({}, '', '/');
    window.localStorage.clear();
  });

  it('separates hub and machine streams and never applies the other owner’s settings', () => {
    window.history.replaceState({}, '', '/m/pirc/session?id=s');
    const win = fakeWindow();
    const settings = subscribe('settings', (payload) => applyRemoteSettings(payload), win);
    const onThemes = vi.fn();
    const onScratchpad = vi.fn();
    const onSessionIndex = vi.fn();
    const themes = subscribe('themes', onThemes, win);
    const scratchpad = subscribe('scratchpad', onScratchpad, win);
    const sessionIndex = subscribe('session-index', onSessionIndex, win);
    const [hub, remote] = FakeEventSource.instances;
    expect(FakeEventSource.instances.map((es) => es.url)).toEqual([
      '/events?id=__all__',
      '/m/pirc/events?id=__all__',
    ]);
    const autoTitle = 'pi-web:v1:auto-title:enabled';
    const artifacts = 'pi-web:v1:artifacts:enabled';
    hub.emit(
      'settings',
      JSON.stringify({
        settings: { 'pi-web-theme': 'light', [autoTitle]: 'hub', [artifacts]: 'true' },
      }),
    );
    remote.emit(
      'settings',
      JSON.stringify({
        settings: { 'pi-web-theme': 'dark', [autoTitle]: 'remote', [artifacts]: 'false' },
      }),
    );
    expect(readStoredSettings()).toEqual({
      'pi-web-theme': 'light',
      [autoTitle]: 'remote',
      [artifacts]: 'true',
    });

    remote.emit('themes', '{}');
    hub.emit('scratchpad', '{}');
    hub.emit('session-index', '{}');
    expect(onThemes).not.toHaveBeenCalled();
    expect(onScratchpad).not.toHaveBeenCalled();
    expect(onSessionIndex).not.toHaveBeenCalled();
    hub.emit('themes', '{"themes":[]}');
    remote.emit('scratchpad', '{"project":"/repo"}');
    remote.emit('session-index', '{"type":"reset"}');
    expect(onThemes).toHaveBeenCalledWith({ themes: [] });
    expect(onScratchpad).toHaveBeenCalledWith({ project: '/repo' });
    expect(onSessionIndex).toHaveBeenCalledWith({ type: 'reset' });

    for (const sub of [settings, themes, scratchpad, sessionIndex]) sub.cleanup();
    expect(hub.close).toHaveBeenCalledOnce();
    expect(remote.close).toHaveBeenCalledOnce();
  });

  it('subscribes to __all__ and forwards parsed payloads', () => {
    const onEvent = vi.fn();
    const sub = subscribe('schedules', onEvent);

    const es = FakeEventSource.instances[0];
    expect(es.url).toBe('/events?id=__all__');

    es.emit('schedules', JSON.stringify({ action: 'created', id: 'abc' }));
    expect(onEvent).toHaveBeenCalledWith({ action: 'created', id: 'abc' });

    es.emit('schedules', 'not-json');
    expect(onEvent).toHaveBeenLastCalledWith(null);

    sub.cleanup();
    expect(es.close).toHaveBeenCalled();
  });

  it('shares one stream across events and closes it with the last listener', () => {
    const onSettings = vi.fn();
    const onScratchpad = vi.fn();
    const windowImpl = fakeWindow();
    const settings = subscribe('settings', onSettings, windowImpl);
    const scratchpad = subscribe('scratchpad', onScratchpad, windowImpl);

    expect(FakeEventSource.instances).toHaveLength(1);
    const es = FakeEventSource.instances[0];
    es.emit('settings', JSON.stringify({ settings: { 'pi-web-theme': 'nord' } }));
    es.emit('scratchpad', JSON.stringify({ project: '/p', content: 'hi' }));
    expect(onSettings).toHaveBeenCalledWith({ settings: { 'pi-web-theme': 'nord' } });
    expect(onScratchpad).toHaveBeenCalledWith({ project: '/p', content: 'hi' });

    settings.cleanup();
    expect(es.close).not.toHaveBeenCalled();
    es.emit('scratchpad', JSON.stringify({ project: '/p', content: 'still live' }));
    expect(onScratchpad).toHaveBeenLastCalledWith({ project: '/p', content: 'still live' });

    scratchpad.cleanup();
    expect(es.close).toHaveBeenCalled();
  });

  it('reopens a remote stream closed by a proxy error, even without native retry', () => {
    vi.useFakeTimers();
    window.history.replaceState({}, '', '/m/pirc/');
    const sub = subscribe('schedules', vi.fn());
    try {
      const [stream] = FakeEventSource.instances;
      stream.readyState = 0;
      stream.emit('error');
      vi.advanceTimersByTime(5000);
      expect(FakeEventSource.instances).toHaveLength(1);

      stream.readyState = 2;
      stream.emit('error');
      stream.emit('error');
      vi.advanceTimersByTime(5000);
      expect(FakeEventSource.instances.map((es) => es.url)).toEqual([
        '/m/pirc/events?id=__all__',
        '/m/pirc/events?id=__all__',
      ]);
      expect(stream.close).toHaveBeenCalledOnce();
    } finally {
      sub.cleanup();
      vi.useRealTimers();
    }
  });

  it('drops the stream on pagehide and reconnects on pageshow', () => {
    const onEvent = vi.fn();
    const windowImpl = fakeWindow();
    const sub = subscribe('settings', onEvent, windowImpl);

    windowImpl.fire('pagehide');
    expect(FakeEventSource.instances[0].close).toHaveBeenCalled();

    windowImpl.fire('pageshow');
    expect(FakeEventSource.instances).toHaveLength(2);
    FakeEventSource.instances[1].emit('settings', JSON.stringify({ settings: {} }));
    expect(onEvent).toHaveBeenCalledWith({ settings: {} });

    sub.cleanup();
  });
});
