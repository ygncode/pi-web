import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { createAppEvents, streamAllMachines, streamMachine } from './app-events.js';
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

  describe('on a page of another machine', () => {
    const autoTitle = 'pi-web:v1:auto-title:enabled';
    const artifacts = 'pi-web:v1:artifacts:enabled';
    let win;
    let subs;
    let hubReplies;

    beforeEach(() => {
      window.history.replaceState({}, '', '/m/pirc/session?id=s');
      win = Object.assign(fakeWindow(), {
        document: Object.assign(fakeWindow(), { visibilityState: 'visible' }),
      });
      subs = [];
      hubReplies = {
        '/api/settings': {
          settings: { 'pi-web-theme': 'light', [autoTitle]: 'hub', [artifacts]: 'true' },
        },
        '/api/themes': { themes: ['sea'], active: 'light' },
      };
      vi.stubGlobal(
        'fetch',
        vi.fn(async (url) =>
          hubReplies[url]
            ? Response.json(hubReplies[url])
            : Response.json({ error: 'down' }, { status: 500 }),
        ),
      );
    });

    afterEach(() => {
      for (const sub of subs) sub.cleanup();
      vi.unstubAllGlobals();
    });

    const listen = (event, onEvent) => subs.push(subscribe(event, onEvent, win));
    const show = (visibilityState = 'visible') => {
      win.document.visibilityState = visibilityState;
      win.document.fire('visibilitychange');
    };

    it('loads again when the website says that the account changed', async () => {
      win.document.documentElement = { dataset: { theme: 'sea' } };
      const onThemes = vi.fn();
      const onSettings = vi.fn();
      listen('themes', onThemes);
      listen('settings', onSettings);
      win.fire('pi:account-changed');
      // The colors of the theme in use may be other ones.
      await vi.waitFor(() =>
        expect(onThemes).toHaveBeenCalledWith(expect.objectContaining({ changed: 'sea' })),
      );
      await vi.waitFor(() => expect(onSettings).toHaveBeenCalledTimes(1));
      show();
      await vi.waitFor(() => expect(onThemes).toHaveBeenCalledTimes(2));
      expect(onThemes.mock.calls[1][0].changed).toBeUndefined();
    });

    it('opens one stream, to the machine, and never to the hub', () => {
      const onScratchpad = vi.fn();
      listen('settings', (payload) => applyRemoteSettings(payload));
      listen('themes', vi.fn());
      listen('scratchpad', onScratchpad);
      expect(FakeEventSource.instances.map((es) => es.url)).toEqual(['/m/pirc/events?id=__all__']);
      FakeEventSource.instances[0].emit('scratchpad', '{"project":"/repo"}');
      expect(onScratchpad).toHaveBeenCalledWith({ project: '/repo' });
      expect(fetch).not.toHaveBeenCalled();
    });

    it('takes each setting only from its owner, the hub’s when the page is shown again', async () => {
      listen('settings', (payload) => applyRemoteSettings(payload));
      FakeEventSource.instances[0].emit(
        'settings',
        JSON.stringify({
          settings: { 'pi-web-theme': 'dark', [autoTitle]: 'remote', [artifacts]: 'false' },
        }),
      );
      expect(readStoredSettings()).toEqual({ [autoTitle]: 'remote' });

      show('hidden');
      expect(fetch).not.toHaveBeenCalled();
      show();
      await vi.waitFor(() =>
        expect(readStoredSettings()).toEqual({
          'pi-web-theme': 'light',
          [autoTitle]: 'remote',
          [artifacts]: 'true',
        }),
      );
      expect(fetch.mock.calls.map(([url]) => url)).toEqual(['/api/settings']);
    });

    it('takes themes from the hub only, when the page is shown again', async () => {
      const onThemes = vi.fn();
      listen('themes', onThemes);
      expect(FakeEventSource.instances).toEqual([]);
      show();
      await vi.waitFor(() => expect(onThemes).toHaveBeenCalledWith(hubReplies['/api/themes']));
    });

    it('changes nothing when the hub cannot be reached, or after cleanup', async () => {
      const onEvent = vi.fn();
      listen('settings', onEvent);
      listen('themes', onEvent);
      hubReplies = {};
      show();
      await vi.waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));
      await new Promise((resolve) => setTimeout(resolve));
      expect(onEvent).not.toHaveBeenCalled();

      for (const sub of subs) sub.cleanup();
      show();
      expect(fetch).toHaveBeenCalledTimes(2);
    });
  });

  describe('moving to another machine', () => {
    const open = () =>
      FakeEventSource.instances.filter((es) => !es.close.mock.calls.length).map((es) => es.url);
    const on = (machineId) => {
      const sub = createAppEvents({
        event: 'scratchpad',
        machineId,
        EventSourceImpl: FakeEventSource,
        windowImpl: fakeWindow(),
      });
      sub.connect();
      return sub;
    };

    afterEach(() => {
      streamAllMachines(false);
      streamMachine(null);
    });

    it('never holds the streams of two machines', () => {
      streamMachine('');
      const leaving = on('');
      expect(open()).toEqual(['/events?id=__all__']);

      streamMachine('pirc');
      expect(open()).toEqual([]);
      const arriving = on('pirc');
      expect(open()).toEqual(['/m/pirc/events?id=__all__']);

      // The page on its way out neither reopens its stream nor closes the new one.
      leaving.reconnect();
      streamAllMachines(true);
      expect(open()).toEqual(['/api/machines/events?page=pirc']);
      leaving.cleanup();
      expect(open()).toEqual(['/api/machines/events?page=pirc']);

      // Back before the new page was gone.
      const back = on('');
      expect(open()).toEqual(['/api/machines/events?page=pirc']);
      streamMachine('');
      expect(open()).toEqual(['/api/machines/events?page=']);
      arriving.cleanup();
      back.cleanup();
      expect(open()).toEqual([]);
    });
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
