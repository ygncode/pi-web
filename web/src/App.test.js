import { describe, expect, it, beforeEach, afterEach, afterAll, vi } from 'vitest';
import { flushSync, unmount } from 'svelte';
import { mountApp } from './main.js';
import { confirmDialog, confirmRequest } from './shared/confirm-dialog.svelte.js';
import { machinesStore, refreshMachines } from './shared/machines-store.svelte.js';
import { openDraft } from './components/session/chat/draft-store.js';
import { showAllMachines } from './index/other-machines.svelte.js';
import { resetMachineSessionsForTests } from './index/machine-sessions.svelte.js';

// Mounting the app in jsdom is CPU-bound: the first session mount of the file
// takes about 0.4s on an idle machine and several seconds on a busy one. The
// defaults (1s per vi.waitFor, 5s per test) only fit the idle case.
vi.setConfig({ testTimeout: 60_000 });
const waitForWithDefaultTimeout = vi.waitFor;
vi.waitFor = (callback, options = { timeout: 20_000 }) =>
  waitForWithDefaultTimeout(callback, options);
afterAll(() => {
  vi.waitFor = waitForWithDefaultTimeout;
  vi.resetConfig();
});

let mounted;

// jsdom has no Element.scrollTo, which the page calls a frame after a message is sent.
beforeEach(() => {
  Element.prototype.scrollTo = vi.fn();
});
afterAll(() => {
  delete Element.prototype.scrollTo;
});

beforeEach(() => {
  document.body.innerHTML = '';
  mounted = null;
});

afterEach(() => {
  if (mounted) unmount(mounted);
  resetMachineSessionsForTests();
});

function sessionPayload(id) {
  return {
    name: `Session ${id}`,
    header: { type: 'session', id: `uuid-${id}`, cwd: '/tmp/project' },
    entries: [
      { type: 'session', id: `uuid-${id}`, cwd: '/tmp/project' },
      {
        type: 'message',
        id: `${id}-user`,
        parentId: null,
        message: { role: 'user', content: [{ type: 'text', text: `hello ${id}` }] },
      },
    ],
    total: 2,
    from: 0,
  };
}

// Serves /api/session for any id and stubs EventSource (jsdom has none) so the
// live session view loads fully.
function stubSessionApi() {
  const origFetch = window.fetch;
  window.fetch = vi.fn(async (url) => {
    const match = String(url).match(/\/api\/session\?id=([^&]+)/);
    const body = match ? sessionPayload(decodeURIComponent(match[1])) : {};
    return new Response(JSON.stringify(body), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  });
  vi.stubGlobal(
    'EventSource',
    class {
      addEventListener() {}
      close() {}
    },
  );
  return () => {
    window.fetch = origFetch;
    vi.unstubAllGlobals();
  };
}

async function openSession(id) {
  window.history.pushState({}, '', `/session?id=${id}`);
  flushSync();
  await vi.waitFor(() =>
    expect(document.getElementById('messages')?.textContent).toContain(`hello ${id}`),
  );
}

describe('App', () => {
  it('does not mount when no #app target exists', () => {
    expect(mountApp()).toBeNull();
  });

  it('routes / (served only when there is no session yet) to the session onboarding', () => {
    document.body.innerHTML = '<div id="app"></div>';

    mounted = mountApp({ props: { path: '/' } });
    flushSync();

    expect(document.documentElement.classList.contains('pi-session-page')).toBe(true);
    expect(document.querySelector('[data-session-onboarding]')).toBeTruthy();
    expect(document.getElementById('sidebar')).toBeTruthy();
  });

  it('routes /session to the Svelte session page', () => {
    document.body.innerHTML = '<div id="app"></div>';

    mounted = mountApp({ props: { path: '/session' } });
    // SessionPage marks the document on mount; the loading indicator itself is
    // delayed (no flash) so the class is the reliable "mounted" signal.
    flushSync();

    expect(document.documentElement.classList.contains('pi-session-page')).toBe(true);
  });

  it('routes /settings to the Svelte settings page', () => {
    document.body.innerHTML = '<div id="app"></div>';

    mounted = mountApp({ props: { path: '/settings' } });

    expect(document.querySelector('.session-header-title')?.textContent).toBe('Settings');
    expect(document.querySelector('[data-setting="pi-web-theme"]')).toBeTruthy();
  });

  it('renders the 404 page for unknown routes', () => {
    document.body.innerHTML = '<div id="app"></div>';

    mounted = mountApp({ props: { path: '/future-route' } });

    expect(document.querySelector('[data-not-found]')).toBeTruthy();
    expect(document.querySelector('.not-found-code')?.textContent).toBe('404');
    expect(document.querySelector('.not-found-home')?.getAttribute('href')).toBe('/');
  });

  it('swaps views on pushState navigation', () => {
    document.body.innerHTML = '<div id="app"></div>';
    mounted = mountApp({ props: { path: '/' } });
    flushSync(); // let onMount attach the history listeners
    expect(document.querySelector('[data-session-onboarding]')).toBeTruthy();

    window.history.pushState({}, '', '/settings');
    flushSync();

    expect(document.querySelector('.session-header-title')?.textContent).toBe('Settings');
  });

  it('swaps views on browser back/forward (popstate)', async () => {
    document.body.innerHTML = '<div id="app"></div>';
    window.history.pushState({}, '', '/');
    mounted = mountApp({ props: { path: '/' } });
    flushSync(); // let onMount attach the history listeners

    window.history.pushState({}, '', '/settings');
    flushSync();
    expect(document.querySelector('.settings-page')).toBeTruthy();

    const popped = new Promise((resolve) =>
      window.addEventListener('popstate', resolve, { once: true }),
    );
    window.history.back();
    await popped;
    flushSync();

    await vi.waitFor(() =>
      expect(document.querySelector('[data-session-onboarding]')).toBeTruthy(),
    );
  });

  it('does not swap when pushState keeps the same pathname', () => {
    document.body.innerHTML = '<div id="app"></div>';
    window.history.pushState({}, '', '/settings');
    mounted = mountApp({ props: { path: '/settings' } });
    flushSync(); // let onMount attach the history listeners
    expect(document.querySelector('.settings-page')).toBeTruthy();

    // Mirrors FullScreenSheet's mobile back-button trap: a pushState that keeps
    // the pathname must not tear down and remount the current page.
    window.history.pushState({}, '', '/settings?sheet=1');
    flushSync();

    expect(document.querySelector('.settings-page')).toBeTruthy();
  });

  // SessionPage fetches /api/session?id=<id> as it mounts, so a fetch for the new
  // id is a reliable "it remounted and loaded the new session" signal.
  it('remounts SessionPage on session→session navigation (?id change)', () => {
    const fetchSpy = vi.fn(() => Promise.reject(new Error('stub')));
    const origFetch = window.fetch;
    window.fetch = fetchSpy;
    try {
      document.body.innerHTML = '<div id="app"></div>';
      window.history.pushState({}, '', '/session?id=A');
      mounted = mountApp({ props: { path: '/session', search: '?id=A' } });
      flushSync();
      expect(fetchSpy.mock.calls.some(([url]) => String(url).includes('id=A'))).toBe(true);

      fetchSpy.mockClear();
      window.history.pushState({}, '', '/session?id=B');
      flushSync();
      expect(fetchSpy.mock.calls.some(([url]) => String(url).includes('id=B'))).toBe(true);
    } finally {
      window.fetch = origFetch;
    }
  });

  // The sidebar lives in the persistent session-route layout, so a ?id= change
  // must keep the very same #sidebar node while the per-session content (here
  // the #content-container column) is rebuilt for the new session.
  it('keeps the sidebar mounted across session→session navigation', async () => {
    const restore = stubSessionApi();
    try {
      document.body.innerHTML = '<div id="app"></div>';
      window.history.pushState({}, '', '/session?id=A');
      mounted = mountApp({ props: { path: '/session', search: '?id=A' } });
      await vi.waitFor(() =>
        expect(document.getElementById('messages')?.textContent).toContain('hello A'),
      );
      const sidebar = document.getElementById('sidebar');
      const contentA = document.getElementById('content-container');
      sidebar.dataset.testMarker = 'kept';

      await openSession('B');

      expect(document.getElementById('sidebar')).toBe(sidebar);
      expect(sidebar.dataset.testMarker).toBe('kept');
      expect(document.getElementById('content-container')).not.toBe(contentA);
      expect(document.querySelectorAll('#sidebar')).toHaveLength(1);
    } finally {
      restore();
    }
  });

  // A switch must not blank the page: the open session stays until the next
  // one's payload has arrived, then the two swap in one step.
  it('keeps the open session on screen while the next one loads', async () => {
    const restore = stubSessionApi();
    const respond = window.fetch;
    let releaseB;
    window.fetch = vi.fn(async (url) => {
      if (String(url).includes('id=B')) await new Promise((resolve) => (releaseB = resolve));
      return respond(url);
    });
    try {
      document.body.innerHTML = '<div id="app"></div>';
      window.history.pushState({}, '', '/session?id=A');
      mounted = mountApp({ props: { path: '/session', search: '?id=A' } });
      await vi.waitFor(() =>
        expect(document.getElementById('messages')?.textContent).toContain('hello A'),
      );

      window.history.pushState({}, '', '/session?id=B');
      flushSync();
      await vi.waitFor(() => expect(releaseB).toBeTypeOf('function'));
      expect(document.getElementById('messages')?.textContent).toContain('hello A');

      releaseB();
      await vi.waitFor(() =>
        expect(document.getElementById('messages')?.textContent).toContain('hello B'),
      );
    } finally {
      restore();
    }
  });

  // While the next session loads, the URL already names it but the previous
  // session is still the one on screen, so that is where a message must go.
  it('sends a message typed during a switch to the session still on screen', async () => {
    const restore = stubSessionApi();
    const respond = window.fetch;
    const chatUrls = [];
    let releaseB;
    window.fetch = vi.fn(async (url) => {
      if (String(url).startsWith('/api/chat?')) {
        chatUrls.push(String(url));
        return new Response(JSON.stringify({ status: 'queued' }), { status: 200 });
      }
      if (String(url).includes('/api/session?id=B')) {
        await new Promise((resolve) => (releaseB = resolve));
      }
      return respond(url);
    });
    try {
      document.body.innerHTML = '<div id="app"></div>';
      window.history.pushState({}, '', '/session?id=A');
      mounted = mountApp({ props: { path: '/session', search: '?id=A' } });
      await vi.waitFor(() =>
        expect(document.getElementById('messages')?.textContent).toContain('hello A'),
      );

      window.history.pushState({}, '', '/session?id=B');
      flushSync();
      await vi.waitFor(() => expect(releaseB).toBeTypeOf('function'));
      expect(window.location.search).toBe('?id=B');

      const form = document.getElementById('pi-chat-composer');
      form.querySelector('textarea[name="message"]').value = 'for the session I can see';
      form.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
      await vi.waitFor(() => expect(chatUrls).toHaveLength(1));
      expect(chatUrls[0]).toBe('/api/chat?id=A');
      releaseB();
    } finally {
      restore();
    }
  });

  // A slow session can finish loading after the URL has moved on to the next
  // one. It must still wire itself to its own id, not the URL's.
  it('wires a late-loading session to its own id, not the one in the URL', async () => {
    const restore = stubSessionApi();
    const respond = window.fetch;
    const release = {};
    window.fetch = vi.fn(async (url) => {
      const held = String(url).match(/\/api\/session\?id=([BC])&paginate/);
      if (held) await new Promise((resolve) => (release[held[1]] = resolve));
      return respond(url);
    });
    const sessionStreams = [];
    vi.stubGlobal(
      'EventSource',
      class {
        constructor(url) {
          const topic = new URL(url, 'http://localhost').searchParams.get('id');
          if (['A', 'B', 'C'].includes(topic)) sessionStreams.push(topic);
        }
        addEventListener() {}
        close() {}
      },
    );
    try {
      document.body.innerHTML = '<div id="app"></div>';
      window.history.pushState({}, '', '/session?id=A');
      mounted = mountApp({ props: { path: '/session', search: '?id=A' } });
      await vi.waitFor(() =>
        expect(document.getElementById('messages')?.textContent).toContain('hello A'),
      );

      // B is slow: the hold runs out and its page mounts still loading.
      window.history.pushState({}, '', '/session?id=B');
      flushSync();
      await vi.waitFor(() => expect(document.getElementById('messages')).toBeNull());

      // The user moves on to C; B's payload lands while C is being held.
      window.history.pushState({}, '', '/session?id=C');
      flushSync();
      await vi.waitFor(() => expect(release.C).toBeTypeOf('function'));
      release.B();
      await vi.waitFor(() =>
        expect(document.getElementById('messages')?.textContent).toContain('hello B'),
      );
      expect(window.location.search).toBe('?id=C');
      expect(sessionStreams).toEqual(['A', 'B']);
      release.C();
    } finally {
      restore();
    }
  });

  // Listeners on the long-lived sidebar must be attached once per route visit,
  // not once per session, or they pile up with every switch.
  it('wires the persistent sidebar exactly once across session switches', async () => {
    const restore = stubSessionApi();
    const collapsedKey = 'pi-share:v1:sidebar-collapsed';
    localStorage.removeItem(collapsedKey);
    try {
      document.body.innerHTML = '<div id="app"></div>';
      window.history.pushState({}, '', '/session?id=A');
      mounted = mountApp({ props: { path: '/session', search: '?id=A' } });
      await vi.waitFor(() =>
        expect(document.getElementById('messages')?.textContent).toContain('hello A'),
      );
      const sidebar = document.getElementById('sidebar');
      for (const id of ['B', 'C', 'A', 'B']) await openSession(id);
      expect(document.getElementById('sidebar')).toBe(sidebar);

      const setItem = vi.spyOn(Storage.prototype, 'setItem');
      const getItem = vi.spyOn(Storage.prototype, 'getItem');
      const collapsedWrites = () => setItem.mock.calls.filter(([key]) => key === collapsedKey);

      document.getElementById('hide-sidebar').click();
      expect(collapsedWrites()).toEqual([[collapsedKey, 'true']]);
      expect(document.body.classList.contains('sidebar-collapsed')).toBe(true);

      // #tree-toggle is per-session: one click flips the state exactly once.
      setItem.mockClear();
      const treeToggle = document.getElementById('tree-toggle');
      expect(treeToggle.getAttribute('aria-pressed')).toBe('false');
      treeToggle.click();
      expect(collapsedWrites()).toEqual([[collapsedKey, 'false']]);
      expect(treeToggle.getAttribute('aria-pressed')).toBe('true');

      getItem.mockClear();
      window.dispatchEvent(new Event('resize'));
      expect(getItem.mock.calls.filter(([key]) => key === collapsedKey)).toHaveLength(1);
    } finally {
      vi.restoreAllMocks();
      restore();
      localStorage.removeItem(collapsedKey);
    }
  });

  it('tears the session layout down when leaving /session', async () => {
    const restore = stubSessionApi();
    const collapsedKey = 'pi-share:v1:sidebar-collapsed';
    try {
      document.body.innerHTML = '<div id="app"></div>';
      window.history.pushState({}, '', '/session?id=A');
      mounted = mountApp({ props: { path: '/session', search: '?id=A' } });
      await vi.waitFor(() => expect(document.getElementById('sidebar')).toBeTruthy());

      window.history.pushState({}, '', '/settings');
      flushSync();
      expect(document.getElementById('sidebar')).toBeNull();
      expect(document.documentElement.classList.contains('pi-session-page')).toBe(false);

      const getItem = vi.spyOn(Storage.prototype, 'getItem');
      window.dispatchEvent(new Event('resize'));
      expect(getItem.mock.calls.filter(([key]) => key === collapsedKey)).toHaveLength(0);
    } finally {
      vi.restoreAllMocks();
      restore();
    }
  });

  describe('remote routes', () => {
    const streams = [];
    let machineCode;
    let sessions;
    let fetchImpl;

    beforeEach(() => {
      streams.length = 0;
      machineCode = '';
      sessions = [{ id: 'pirc-one' }];
      fetchImpl = vi.fn(async (url) => {
        if (url === '/api/machines') {
          return Response.json({
            self: { name: 'mini' },
            machines: [{ id: 'pirc', name: 'Pi RC' }],
          });
        }
        if (url === '/m/pirc/api/machine-info') {
          return machineCode
            ? Response.json(
                { code: machineCode },
                { status: machineCode === 'machine_unknown' ? 404 : 502 },
              )
            : Response.json({ apiVersion: 1, piReady: true });
        }
        if (url === '/m/pirc/api/sessions?limit=1') return Response.json({ sessions });
        const id = url.match(/^\/m\/pirc\/api\/session\?id=([^&]+)/)?.[1];
        if (id) return Response.json(sessionPayload(decodeURIComponent(id)));
        return Response.json({});
      });
      vi.stubGlobal('fetch', fetchImpl);
      vi.stubGlobal(
        'EventSource',
        class {
          constructor(url) {
            this.url = url;
            this.events = new EventTarget();
            streams.push(this);
          }
          addEventListener(...args) {
            this.events.addEventListener(...args);
          }
          close() {}
        },
      );
    });

    afterEach(() => {
      // Destroy the app before changing machines, as a real navigation does.
      if (mounted) unmount(mounted);
      mounted = null;
      showAllMachines(true);
      vi.unstubAllGlobals();
      window.history.replaceState({}, '', '/');
    });

    // The page's open __all__ stream: its own, or the one of all machines.
    const allStream = () =>
      streams.findLast(({ url }) => /^\/m\/pirc\/events\?id=__all__$|^\/api\/machines\//.test(url));

    function mountRemote(path = '/m/pirc/') {
      window.history.replaceState({}, '', path);
      document.body.innerHTML = '<div id="spa-root"></div>';
      mounted = mountApp();
      flushSync();
    }

    it('opens the remote latest session and uses remote session APIs and streams', async () => {
      showAllMachines(false); // the view of every machine also loads the hub's list
      mountRemote();
      await vi.waitFor(() => {
        expect(window.location.pathname + window.location.search).toBe(
          '/m/pirc/session?id=pirc-one',
        );
        expect(document.getElementById('messages')?.textContent).toContain('hello pirc-one');
      });
      const requests = fetchImpl.mock.calls.map(([url]) => url);
      expect(requests).toContain(
        '/m/pirc/api/session?id=pirc-one&paginate=1&outline=later&images=later',
      );
      expect(requests).toContain('/m/pirc/api/session-index');
      expect(requests).toContain('/api/machines');
      expect(requests).toContain('/api/settings');
      expect(requests).not.toContain('/api/session-index');
      // No stream to the hub: browsers allow six connections per host.
      expect(new Set(streams.map(({ url }) => url))).toEqual(
        new Set(['/m/pirc/events?id=__all__', '/m/pirc/events?id=pirc-one']),
      );
    });

    it('keeps display overrides for identical remote and hub session IDs separate', async () => {
      const stateKey = 'pi.sessionDetail.toggleState';
      const previous = localStorage.getItem(stateKey);
      const remoteKey = JSON.stringify(['pirc', 'pirc-one']);
      const hubState = { activityView: false, thinkingExpanded: false };
      localStorage.setItem(
        stateKey,
        JSON.stringify({ 'pirc-one': hubState, [remoteKey]: { activityView: false } }),
      );
      try {
        mountRemote('/m/pirc/session?id=pirc-one');
        const toggle = await vi.waitFor(() => {
          const button = document.querySelector('[data-action="toggle-thinking"]');
          expect(button?.getAttribute('aria-pressed')).toBe('true');
          return button;
        });
        toggle.click();
        const saved = JSON.parse(localStorage.getItem(stateKey));
        expect(saved['pirc-one']).toEqual(hubState);
        expect(saved[remoteKey].thinkingExpanded).toBe(false);
      } finally {
        if (previous == null) localStorage.removeItem(stateKey);
        else localStorage.setItem(stateKey, previous);
      }
    });

    it('shows and leaves the offline screen on the connection events of the merged stream', async () => {
      mountRemote('/m/pirc/session?id=pirc-one');
      await vi.waitFor(() => expect(document.getElementById('pi-chat-message')).toBeTruthy());
      const report = (machine, online) =>
        allStream().events.dispatchEvent(
          new MessageEvent('machine-event', {
            data: JSON.stringify({ machine, event: 'connection', data: { online } }),
          }),
        );
      const probes = () =>
        fetchImpl.mock.calls.filter(([url]) => url === '/m/pirc/api/machine-info').length;
      const before = probes();
      report('work', false);
      report('pirc', true);
      expect(probes()).toBe(before);

      machineCode = 'machine_offline';
      report('pirc', false);
      const screen = () => document.querySelector('[data-machine-unavailable]');
      await vi.waitFor(() => expect(screen()).toBeTruthy());
      machineCode = '';
      report('pirc', true);
      await vi.waitFor(() => expect(screen()).toBeNull());
    });

    it('ignores a check from before the machine came back', async () => {
      mountRemote('/m/pirc/session?id=pirc-one');
      await vi.waitFor(() => expect(document.getElementById('pi-chat-message')).toBeTruthy());
      const report = (online) =>
        allStream().events.dispatchEvent(
          new MessageEvent('machine-event', {
            data: JSON.stringify({ machine: 'pirc', event: 'connection', data: { online } }),
          }),
        );
      let answerOldCheck;
      fetchImpl.mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            answerOldCheck = () =>
              resolve(Response.json({ code: 'machine_offline' }, { status: 502 }));
          }),
      );
      report(false);
      expect(answerOldCheck).toBeTruthy();
      report(true);
      answerOldCheck();
      await new Promise((resolve) => setTimeout(resolve, 50));
      expect(document.querySelector('[data-machine-unavailable]')).toBeNull();
      expect(document.title).toBe('Session pirc-one');
    });

    it('ignores a late success of a check from before the machine went away again', async () => {
      mountRemote('/m/pirc/session?id=pirc-one');
      await vi.waitFor(() => expect(document.getElementById('pi-chat-message')).toBeTruthy());
      const report = (online) =>
        allStream().events.dispatchEvent(
          new MessageEvent('machine-event', {
            data: JSON.stringify({ machine: 'pirc', event: 'connection', data: { online } }),
          }),
        );
      const answers = [];
      const answer = fetchImpl.getMockImplementation();
      fetchImpl.mockImplementation((url) =>
        url === '/m/pirc/api/machine-info'
          ? new Promise((resolve) => answers.push(resolve))
          : answer(url),
      );
      const notice = () => document.querySelector('[data-machine-unavailable]');
      report(false);
      report(true);
      report(false);
      const [first, ...later] = answers;
      expect(later.length).toBeGreaterThan(0);
      for (const resolve of later)
        resolve(Response.json({ code: 'machine_offline' }, { status: 502 }));
      await vi.waitFor(() => expect(notice()).toBeTruthy());
      first(Response.json({ apiVersion: 1, piReady: true }));
      await new Promise((resolve) => setTimeout(resolve, 50));
      expect(notice()).toBeTruthy();
    });

    it('checks again when the machine comes back during a check', async () => {
      mountRemote('/m/pirc/session?id=pirc-one');
      await vi.waitFor(() => expect(document.getElementById('pi-chat-message')).toBeTruthy());
      const checks = () =>
        fetchImpl.mock.calls.filter(([url]) => url === '/m/pirc/api/machine-info').length;
      const before = checks();
      fetchImpl.mockImplementationOnce(() => new Promise(() => {}));
      for (const online of [false, true]) {
        allStream().events.dispatchEvent(
          new MessageEvent('machine-event', {
            data: JSON.stringify({ machine: 'pirc', event: 'connection', data: { online } }),
          }),
        );
      }
      expect(checks()).toBe(before + 2);
    });

    it('opens onboarding on an empty remote', async () => {
      sessions = [];
      mountRemote();
      await vi.waitFor(() =>
        expect(document.querySelector('[data-session-onboarding]')).toBeTruthy(),
      );
      expect(window.location.pathname).toBe('/m/pirc/');
    });

    it.each(['machine_offline', 'machine_unauthorized', 'machine_unknown'])(
      'shows the %s proxy error on a direct load',
      async (code) => {
        machineCode = code;
        mountRemote('/m/pirc/session?id=pirc-one');
        await vi.waitFor(() =>
          expect(document.querySelector(`[data-machine-unavailable="${code}"]`)).toBeTruthy(),
        );
        expect(fetchImpl.mock.calls.some(([url]) => url.startsWith('/m/pirc/api/session?'))).toBe(
          false,
        );
      },
    );

    it('probes on a stream error and preserves the open session through recovery', async () => {
      mountRemote('/m/pirc/session?id=pirc-one');
      const textarea = await vi.waitFor(() => {
        const input = document.getElementById('pi-chat-message');
        expect(input).toBeTruthy();
        return input;
      });
      textarea.value = 'unsent draft';
      machineCode = 'machine_offline';
      allStream().events.dispatchEvent(new Event('error'));
      const unavailable = await vi.waitFor(() => {
        const screen = document.querySelector('[data-machine-unavailable="machine_offline"]');
        expect(screen).toBeTruthy();
        return screen;
      });

      machineCode = '';
      (unavailable.querySelector('[data-machine-retry]') || unavailable).click();
      await vi.waitFor(() =>
        expect(document.querySelector('[data-machine-unavailable]')).toBeNull(),
      );
      expect(document.getElementById('pi-chat-message')).toBe(textarea);
      expect(textarea.value).toBe('unsent draft');
    });
  });

  // Both machines hold a session with the same id in the same project.
  describe('moving between machines', () => {
    let open;
    let mostStreams;
    let held;
    let restoreFetch;
    let pircUrl;
    let gone;
    let infoCode;
    let empty;
    let machines;

    beforeEach(() => {
      machines = null;
      open = new Set();
      mostStreams = 0;
      held = {};
      pircUrl = 'https://pirc';
      gone = new Set();
      infoCode = '';
      empty = false;
      restoreFetch = window.fetch;
      window.fetch = vi.fn(async (input) => {
        const url = String(input);
        if (held[url]) await held[url].promise;
        const machine = url.match(/^\/m\/([a-z]+)\//)?.[1] || 'hub';
        if (url === '/api/machines') {
          return Response.json({
            self: { name: 'mini' },
            machines: machines || [{ id: 'pirc', name: 'Pi RC', url: pircUrl, status: 'ready' }],
          });
        }
        if (url.endsWith('/api/session-index')) {
          return Response.json({
            epoch: machine,
            seq: 1,
            sessions: [{ id: 'same', name: `${machine} same`, project: '/tmp/project' }],
            projects: [{ path: '/tmp/project', enabled: true }],
          });
        }
        if (url.endsWith('/api/machine-info')) {
          return infoCode
            ? Response.json({ code: infoCode }, { status: 502 })
            : Response.json({ apiVersion: 1 });
        }
        if (url.includes('/api/sessions?limit=1')) {
          if (infoCode) return Response.json({ code: infoCode }, { status: 502 });
          return Response.json({ sessions: empty ? [] : [{ id: 'same' }] });
        }
        if (url.endsWith('/api/new-session')) return Response.json({ ok: true, id: 'first' });
        const id = url.match(/\/api\/session\?id=([^&]+)/)?.[1];
        if (!id) return Response.json({});
        if (gone.has(url.split('&')[0])) return Response.json({ error: 'no' }, { status: 404 });
        const payload = sessionPayload(id);
        payload.name = `${machine} ${id}`;
        payload.entries[1].message.content[0].text = `hello from ${machine} ${id}`;
        return Response.json(payload);
      });
      vi.stubGlobal(
        'EventSource',
        class {
          constructor(url) {
            this.url = url;
            open.add(this);
            mostStreams = Math.max(mostStreams, open.size);
          }
          addEventListener() {}
          close() {
            this.closed = true;
            open.delete(this);
          }
        },
      );
    });

    afterEach(() => {
      if (mounted) unmount(mounted);
      mounted = null;
      window.fetch = restoreFetch;
      vi.unstubAllGlobals();
      window.history.replaceState({}, '', '/');
    });

    const hold = (url) => {
      let release;
      held[url] = { promise: new Promise((resolve) => (release = resolve)) };
      return () => {
        delete held[url];
        release();
      };
    };
    const go = (url) => {
      window.history.pushState({}, '', url);
      flushSync();
    };
    const messages = () => document.getElementById('messages')?.textContent || '';
    const shows = (text) => vi.waitFor(() => expect(messages()).toContain(text));

    async function start(url) {
      document.body.innerHTML = '<div id="spa-root"></div>';
      window.history.replaceState({}, '', url);
      mounted = mountApp();
      flushSync();
    }

    it('keeps the shell and never shows one machine as the other', async () => {
      await start('/session?id=same');
      await shows('hello from hub same');
      const sidebar = document.getElementById('sidebar');
      const composer = () => document.getElementById('pi-chat-composer');
      composer().querySelector('textarea').value = 'for the hub';

      for (const [url, machine, name] of [
        ['/m/pirc/session?id=same', 'pirc', 'Pi RC'],
        ['/session?id=same', 'hub', 'mini'],
        ['/m/pirc/session?id=same', 'pirc', 'Pi RC'],
      ]) {
        go(url);
        await shows(`hello from ${machine} same`);
        expect(document.getElementById('sidebar')).toBe(sidebar);
        expect(document.getElementById('session-header-title').textContent).toBe(`${machine} same`);
        expect(document.querySelector('[data-composer-machine]').textContent).toContain(name);
        expect(composer().querySelector('textarea').value).toBe(
          machine === 'hub' ? 'for the hub' : '',
        );
        await vi.waitFor(() =>
          expect([...open].map((stream) => stream.url).sort()).toEqual([
            `/api/machines/events?page=${machine === 'hub' ? '' : 'pirc'}`,
            `${machine === 'hub' ? '' : '/m/pirc'}/events?id=same`,
          ]),
        );
      }
      expect(mostStreams).toBeLessThanOrEqual(2);
    });

    it('drops the drafts of a machine that is not in the list, also at the start', async () => {
      const draftOn = (machineId) => {
        const receive = vi.fn();
        const owner = { machineId, sessionId: 'left behind' };
        openDraft(owner, { read: () => ({ text: 'x' }), receive }).close();
        return receive.mock.calls.length;
      };
      expect([draftOn('pirc'), draftOn('old')]).toEqual([0, 0]);
      await start('/session?id=same');
      await shows('hello from hub same');
      await vi.waitFor(() => expect(machinesStore.loaded).toBe(true));
      flushSync();
      expect([draftOn('pirc'), draftOn('old')]).toEqual([1, 0]);

      machines = [];
      await refreshMachines();
      flushSync();
      expect(draftOn('pirc')).toBe(0);
    });

    it('ignores a session that arrives after the user has moved on', async () => {
      await start('/session?id=same');
      await shows('hello from hub same');
      const release = hold('/m/pirc/api/session?id=slow&paginate=1&outline=later&images=later');
      go('/m/pirc/session?id=slow');
      // The hold runs out: the header stays, without the old session under it.
      await vi.waitFor(() => expect(messages()).toBe(''));
      expect(document.getElementById('tree-toggle')).toBeTruthy();
      go('/session?id=same');
      await shows('hello from hub same');
      release();
      await new Promise((resolve) => setTimeout(resolve, 50));
      expect(messages()).toContain('hello from hub same');
      expect(document.title).toBe('hub same');
    });

    it('looks up the newest session of a machine on that machine', async () => {
      await start('/session?id=same');
      await shows('hello from hub same');
      const release = hold('/m/pirc/api/sessions?limit=1');
      go('/m/pirc/');
      await vi.waitFor(() =>
        expect(window.fetch.mock.calls.map(([url]) => url)).toContain(
          '/m/pirc/api/sessions?limit=1',
        ),
      );
      go('/session?id=same');
      release();
      await new Promise((resolve) => setTimeout(resolve, 50));
      expect(window.location.pathname + window.location.search).toBe('/session?id=same');
    });

    it('shows nothing of the old computer when a machine gets a new address', async () => {
      await start('/m/pirc/session?id=same');
      await shows('hello from pirc same');
      await vi.waitFor(() => expect(machinesStore.loaded).toBe(true));
      const sessionLoads = () =>
        window.fetch.mock.calls.filter(([url]) =>
          String(url).startsWith('/m/pirc/api/session?id=same&paginate'),
        ).length;
      const before = sessionLoads();
      const oldPage = document.getElementById('content-container');
      pircUrl = 'https://another-computer';
      await refreshMachines();
      flushSync();
      await vi.waitFor(() => expect(sessionLoads()).toBe(before + 1));
      await shows('hello from pirc same');
      expect(document.getElementById('content-container')).not.toBe(oldPage);
    });

    it('says so when a remembered session was deleted meanwhile', async () => {
      await start('/session?id=same');
      await shows('hello from hub same');
      go('/session?id=other');
      await shows('hello from hub other');
      gone.add('/api/session?id=same');
      go('/session?id=same');
      await shows('hello from hub same');
      const stream = [...open].find(({ url }) => url === '/events?id=same');
      stream.onopen({});
      await vi.waitFor(() =>
        expect(document.querySelector('.session-loading--error')).toBeTruthy(),
      );
      expect(messages()).toBe('');
      expect(document.getElementById('tree-container').textContent).toBe('');
      // And it is not remembered.
      go('/session?id=other');
      await shows('hello from hub other');
      go('/session?id=same');
      await vi.waitFor(() =>
        expect(document.querySelector('.session-loading--error')).toBeTruthy(),
      );
    });

    it('a first session that is ready late does not pull the user back', async () => {
      empty = true;
      await start('/m/pirc/');
      const form = await vi.waitFor(() => {
        const found = document.querySelector('.session-onboarding-form');
        expect(found).toBeTruthy();
        return found;
      });
      const input = document.getElementById('onboardingPath');
      input.value = '/tmp/project';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      const create = hold('/m/pirc/api/new-session');
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      const load = hold('/api/session?id=other&paginate=1&outline=later&images=later');
      go('/session?id=other');
      // The form is still on screen while the next page loads.
      expect(document.querySelector('.session-onboarding-form')).toBe(form);
      create();
      await new Promise((resolve) => setTimeout(resolve, 20));
      expect(window.location.pathname + window.location.search).toBe('/session?id=other');
      load();
      await shows('hello from hub other');
    });

    it('opens the latest session once a machine that was away answers', async () => {
      infoCode = 'machine_offline';
      await start('/session?id=same');
      await shows('hello from hub same');
      await vi.waitFor(() => expect(machinesStore.loaded).toBe(true));
      // The lookup fails before the check says why.
      const check = hold('/m/pirc/api/machine-info');
      go('/m/pirc/');
      await vi.waitFor(() =>
        expect(document.querySelector('[data-session-onboarding]')).toBeTruthy(),
      );
      check();
      await vi.waitFor(() =>
        expect(document.querySelector('[data-machine-unavailable]')).toBeTruthy(),
      );
      infoCode = '';
      document.querySelector('[data-machine-retry]').click();
      await shows('hello from pirc same');
      expect(window.location.pathname).toBe('/m/pirc/session');
    });

    it('looks for a session again on the next machine after finding none on this one', async () => {
      empty = true;
      await start('/m/pirc/');
      await vi.waitFor(() =>
        expect(document.querySelector('[data-session-onboarding]')).toBeTruthy(),
      );
      empty = false;
      go('/');
      await shows('hello from hub same');
      expect(window.location.pathname).toBe('/session');
    });

    it('loads a session again that could not load while its machine was away', async () => {
      await start('/session?id=same');
      await shows('hello from hub same');
      gone.add('/m/pirc/api/session?id=same');
      infoCode = 'machine_offline';
      go('/m/pirc/session?id=same');
      await vi.waitFor(() =>
        expect(document.querySelector('[data-machine-unavailable]')).toBeTruthy(),
      );
      await vi.waitFor(() =>
        expect(document.querySelector('.session-loading--error')).toBeTruthy(),
      );
      gone.clear();
      infoCode = '';
      document.querySelector('[data-machine-retry]').click();
      await shows('hello from pirc same');
    });

    it('answers an open question with no', async () => {
      await start('/session?id=same');
      await shows('hello from hub same');
      const answer = confirmDialog({ title: 'Delete?' });
      go('/m/pirc/session?id=same');
      await expect(answer).resolves.toBe(false);
    });

    it('answers an open question with no when another session opens', async () => {
      await start('/session?id=same');
      await shows('hello from hub same');
      const answer = confirmDialog({ title: 'Rename session', save: () => {} });
      go('/session?id=same&leafId=e1');
      expect(confirmRequest.current).not.toBeNull();
      go('/session?id=other');
      await expect(answer).resolves.toBe(false);
    });

    it('builds Settings again for another machine', async () => {
      await start('/settings?section=machineOptions');
      const page = () => document.querySelector('.settings-page');
      const hubPage = page();
      expect(hubPage).toBeTruthy();
      go('/m/pirc/settings?section=machineOptions');
      await vi.waitFor(() => expect(page()).toBeTruthy());
      expect(page()).not.toBe(hubPage);
    });
  });

  it('does not remount SessionPage when the id is unchanged', () => {
    const fetchSpy = vi.fn(() => Promise.reject(new Error('stub')));
    const origFetch = window.fetch;
    window.fetch = fetchSpy;
    try {
      document.body.innerHTML = '<div id="app"></div>';
      window.history.pushState({}, '', '/session?id=A');
      mounted = mountApp({ props: { path: '/session', search: '?id=A' } });
      flushSync();

      // A within-session URL change (non-id query param) must not tear down and
      // reload the live session view.
      fetchSpy.mockClear();
      window.history.pushState({}, '', '/session?id=A&panel=tree');
      flushSync();
      expect(fetchSpy).not.toHaveBeenCalled();
    } finally {
      window.fetch = origFetch;
    }
  });

  describe('opening "/"', () => {
    // /api/sessions lists `latest` first; /api/session serves any id.
    function stubHomeApi({ sessions = ['latest.jsonl', 'other.jsonl'] } = {}) {
      const origFetch = window.fetch;
      window.fetch = vi.fn(async (url) => {
        const u = String(url);
        let body = {};
        if (u.startsWith('/api/sessions')) {
          body = { sessions: sessions.map((id) => ({ id, name: id })), total: sessions.length };
        } else {
          const match = u.match(/\/api\/session\?id=([^&]+)/);
          if (match) body = sessionPayload(decodeURIComponent(match[1]));
        }
        return new Response(JSON.stringify(body), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      });
      vi.stubGlobal(
        'EventSource',
        class {
          addEventListener() {}
          close() {}
        },
      );
      return () => {
        window.fetch = origFetch;
        vi.unstubAllGlobals();
      };
    }

    function mountAt(url) {
      window.history.replaceState({}, '', url);
      document.body.innerHTML = '<div id="app"></div>';
      const { pathname, search } = window.location;
      mounted = mountApp({ props: { path: pathname, search } });
      // Run onMount, which hooks pushState/replaceState for in-app navigation.
      flushSync();
    }

    const here = () => window.location.pathname + window.location.search;
    const onboardingShown = () => !!document.querySelector('[data-session-onboarding]');

    it('goes to the latest session, and Back skips "/"', async () => {
      const restore = stubHomeApi();
      try {
        mountAt('/session?id=other.jsonl');
        window.history.pushState({}, '', '/');
        flushSync();
        expect(onboardingShown()).toBe(false);

        await vi.waitFor(() => expect(here()).toBe('/session?id=latest.jsonl'));
        expect(onboardingShown()).toBe(false);

        window.history.back();
        await vi.waitFor(() => expect(here()).toBe('/session?id=other.jsonl'));
        expect(onboardingShown()).toBe(false);
      } finally {
        restore();
      }
    });

    it('steps back instead of stacking the latest session when already on it', async () => {
      const restore = stubHomeApi();
      const back = vi.spyOn(window.history, 'back');
      try {
        mountAt('/session?id=latest.jsonl');
        window.history.pushState({}, '', '/');
        flushSync();

        await vi.waitFor(() => expect(back).toHaveBeenCalled());
        await vi.waitFor(() => expect(here()).toBe('/session?id=latest.jsonl'));
        expect(onboardingShown()).toBe(false);
      } finally {
        back.mockRestore();
        restore();
      }
    });

    it('shows the onboarding when there is no session to open yet', async () => {
      const restore = stubHomeApi({ sessions: [] });
      try {
        mountAt('/settings');
        window.history.pushState({}, '', '/');
        await vi.waitFor(() => expect(onboardingShown()).toBe(true));
        expect(here()).toBe('/');
      } finally {
        restore();
      }
    });

    it('shows the onboarding on a full page load of "/"', () => {
      const restore = stubHomeApi();
      try {
        // openStartSession() leaves "/" only when there is no session.
        mountAt('/');
        expect(onboardingShown()).toBe(true);
      } finally {
        restore();
      }
    });
  });

  describe('navigation layer', () => {
    let restoreScroll;
    let scrollTo;

    function stubWindowScroll() {
      let y = 0;
      const original = Object.getOwnPropertyDescriptor(window, 'scrollY');
      Object.defineProperty(window, 'scrollY', { configurable: true, get: () => y });
      scrollTo = vi.fn((_x, nextY) => {
        y = nextY;
      });
      const originalScrollTo = window.scrollTo;
      window.scrollTo = scrollTo;
      return {
        setY: (next) => {
          y = next;
        },
        restore: () => {
          window.scrollTo = originalScrollTo;
          if (original) Object.defineProperty(window, 'scrollY', original);
          else delete window.scrollY;
        },
      };
    }

    function stubViewTransition() {
      const start = vi.fn((update) => {
        const done = Promise.resolve(update());
        return { finished: done, updateCallbackDone: done, ready: done };
      });
      document.startViewTransition = start;
      return start;
    }

    function stubReducedMotion(reduce) {
      window.matchMedia = vi.fn((query) => ({
        matches: reduce && query.includes('reduce'),
        media: query,
        addEventListener() {},
        removeEventListener() {},
      }));
    }

    function mountAtPath(url) {
      window.history.replaceState({}, '', url);
      document.body.innerHTML = '<div id="app"></div>';
      const { pathname, search } = window.location;
      mounted = mountApp({ props: { path: pathname, search } });
      flushSync();
    }

    let scroll;
    beforeEach(() => {
      scroll = stubWindowScroll();
      restoreScroll = scroll.restore;
    });

    afterEach(() => {
      restoreScroll();
      delete document.startViewTransition;
      delete window.matchMedia;
      delete document.documentElement.dataset.piNav;
    });

    it('animates a pathname change with startViewTransition when available', async () => {
      const start = stubViewTransition();
      mountAtPath('/');
      window.history.pushState({}, '', '/settings');
      expect(start).toHaveBeenCalledTimes(1);
      expect(document.documentElement.dataset.piNav).toBe('route');
      await vi.waitFor(() => expect(document.querySelector('.settings-page')).toBeTruthy());
      await vi.waitFor(() => expect(document.documentElement.dataset.piNav).toBeUndefined());
    });

    it('shows the new page without the animation when the browser draws no frame', () => {
      vi.useFakeTimers();
      try {
        const skipTransition = vi.fn();
        document.startViewTransition = vi.fn((update) => {
          skipTransition.mockImplementation(update);
          return { finished: new Promise(() => {}), skipTransition };
        });
        mountAtPath('/');
        window.history.pushState({}, '', '/settings');
        vi.advanceTimersByTime(299);
        expect(skipTransition).not.toHaveBeenCalled();
        vi.advanceTimersByTime(1);
        flushSync();
        expect(document.querySelector('.settings-page')).toBeTruthy();
      } finally {
        vi.useRealTimers();
      }
    });

    it('does not cut short an animation that has started', async () => {
      vi.useFakeTimers();
      try {
        const skipTransition = vi.fn();
        document.startViewTransition = vi.fn((update) => {
          Promise.resolve().then(update);
          return { finished: new Promise(() => {}), skipTransition };
        });
        mountAtPath('/');
        window.history.pushState({}, '', '/settings');
        await vi.advanceTimersByTimeAsync(1000);
        expect(skipTransition).not.toHaveBeenCalled();
      } finally {
        vi.useRealTimers();
      }
    });

    it('switches session→session in place, without a view transition', async () => {
      const restoreApi = stubSessionApi();
      try {
        const start = stubViewTransition();
        mountAtPath('/session?id=A');
        await openSession('B');
        expect(start).not.toHaveBeenCalled();
        expect(document.documentElement.dataset.piNav).toBeUndefined();
      } finally {
        restoreApi();
      }
    });

    it('updates directly when startViewTransition is absent', () => {
      mountAtPath('/');
      window.history.pushState({}, '', '/settings');
      flushSync();
      expect(document.querySelector('.settings-page')).toBeTruthy();
    });

    it('does not animate under prefers-reduced-motion', () => {
      const start = stubViewTransition();
      stubReducedMotion(true);
      mountAtPath('/');
      window.history.pushState({}, '', '/settings');
      flushSync();
      expect(start).not.toHaveBeenCalled();
      expect(document.querySelector('.settings-page')).toBeTruthy();
    });

    it('does not animate same-route query replaces or same-URL pushes', () => {
      const start = stubViewTransition();
      mountAtPath('/settings');
      window.history.replaceState(window.history.state, '', '/settings?section=fonts');
      window.history.pushState(window.history.state, '', window.location.href);
      flushSync();
      expect(start).not.toHaveBeenCalled();
      expect(window.location.search).toBe('?section=fonts');
    });

    it('does not animate a ?leafId= update within a session', () => {
      const fetchSpy = vi.fn(() => Promise.reject(new Error('stub')));
      const origFetch = window.fetch;
      window.fetch = fetchSpy;
      try {
        const start = stubViewTransition();
        mountAtPath('/session?id=A');
        window.history.replaceState({}, '', '/session?id=A&leafId=x');
        flushSync();
        expect(start).not.toHaveBeenCalled();
      } finally {
        window.fetch = origFetch;
      }
    });

    it('keeps existing history state fields when tagging entries', () => {
      mountAtPath('/');
      window.history.pushState({ back: '/' }, '', '/schedules');
      expect(window.history.state.back).toBe('/');
      expect(typeof window.history.state.__piNavKey).toBe('string');
    });

    it('routes a plain <a href="/settings"> click through the SPA', () => {
      mountAtPath('/');
      const push = vi.spyOn(window.history, 'pushState');
      const link = document.createElement('a');
      link.href = '/settings';
      document.body.append(link);
      const event = new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 });
      link.dispatchEvent(event);
      flushSync();
      expect(event.defaultPrevented).toBe(true);
      expect(push).toHaveBeenCalledWith({}, '', '/settings');
      expect(document.querySelector('.settings-page')).toBeTruthy();
      push.mockRestore();
    });

    it.each([
      ['modified click', { href: '/settings' }, { metaKey: true }],
      ['target=_blank', { href: '/settings', target: '_blank' }, {}],
      ['cross-origin', { href: 'https://example.com/settings' }, {}],
      ['/metrics', { href: '/metrics/abc' }, {}],
      ['/metrics', { href: '/metrics' }, {}],
      ['/api', { href: '/api/sessions' }, {}],
    ])('leaves %s links to the browser', (_label, attrs, init) => {
      mountAtPath('/');
      const push = vi.spyOn(window.history, 'pushState');
      const link = document.createElement('a');
      for (const [name, value] of Object.entries(attrs)) link.setAttribute(name, value);
      document.body.append(link);
      const event = new MouseEvent('click', { bubbles: true, cancelable: true, ...init });
      // Stop jsdom from attempting the real navigation once our handler passes.
      document.addEventListener('click', (e) => e.preventDefault(), { once: true });
      link.dispatchEvent(event);
      expect(push).not.toHaveBeenCalled();
      push.mockRestore();
    });

    it('removes the delegated click listener on unmount', () => {
      mountAtPath('/');
      unmount(mounted);
      mounted = null;
      const link = document.createElement('a');
      link.href = '/settings';
      document.body.append(link);
      const event = new MouseEvent('click', { bubbles: true, cancelable: true });
      document.addEventListener('click', (e) => e.preventDefault(), { once: true });
      const push = vi.spyOn(window.history, 'pushState');
      link.dispatchEvent(event);
      expect(push).not.toHaveBeenCalled();
      push.mockRestore();
    });

    it('scrolls to top on push and restores the saved scroll on back', async () => {
      mountAtPath('/');
      expect(window.history.scrollRestoration).toBe('manual');
      scroll.setY(640);
      window.history.pushState({}, '', '/settings');
      flushSync();
      await vi.waitFor(() => expect(scrollTo).toHaveBeenLastCalledWith(0, 0));

      scroll.setY(120);
      const popped = new Promise((resolve) =>
        window.addEventListener('popstate', resolve, { once: true }),
      );
      window.history.back();
      await popped;
      await vi.waitFor(() => expect(window.scrollY).toBe(640));
      await vi.waitFor(() =>
        expect(document.querySelector('[data-session-onboarding]')).toBeTruthy(),
      );

      const forward = new Promise((resolve) =>
        window.addEventListener('popstate', resolve, { once: true }),
      );
      window.history.forward();
      await forward;
      await vi.waitFor(() => expect(window.scrollY).toBe(120));
    });
  });
});
