// Service mode: the page runs on the piremotecontrol website, which has no
// pi-web of its own. Live events of a machine come over one WebSocket per
// machine (/m/<id>/live) instead of EventSource, because an endless request
// would keep the connection to that machine busy.
//
// LineEventSource has the interface of EventSource, so the rest of the app
// does not know the difference. The machine only sends a topic while a page
// holds it (sub/unsub), and stops when no page confirms it is still there
// (ask/seen). A page hidden for a while lets go of its session topics and,
// later, of the socket; coming back opens them again, and the 'open' event
// makes the session load what it missed.

import { t } from './i18n.js';
import { machinesStore, refreshMachines } from './machines-store.svelte.js';
import { setWebsiteTerminal } from '../session/terminal/terminal-panel.svelte.js';

const HIDDEN_UNSUB_MS = 60_000;
const HIDDEN_CLOSE_MS = 5 * 60_000;
const PING_MS = 25_000;
/** While the machines are paused: how often the page asks whether that is over. */
const PAUSE_ASK_MS = 60 * 60_000;
/** While no connection opens: how often the list is asked whether that is a pause. */
const WHY_ASK_MS = 5 * 60_000;
const MACHINE_PATH = /^\/m\/([a-z0-9-]+)\/events$/;
const ALL_MACHINES_PATH = '/api/machines/events';
/** What a hub passes on from machines other than the page's (machine_events.go). */
const MACHINE_EVENTS = new Set(['status-snapshot', 'status-delta', 'session-index']);

export function isServiceMode(documentImpl = globalThis.document) {
  return documentImpl?.querySelector?.('meta[name="pi-web-service"]')?.content === '1';
}

/** On the window: the website's settings, themes or their changes are to be read again. */
export const ACCOUNT_CHANGED = 'pi:account-changed';

let accountTimer = null;

// Every machine's socket says it; once is enough.
function accountChanged(windowImpl) {
  clearTimeout(accountTimer);
  accountTimer = setTimeout(() => windowImpl.dispatchEvent(new Event(ACCOUNT_CHANGED)), 200);
}

/** How long the website still refuses every connection to a machine; 0 when it does not. */
function pauseLeft(now = Date.now()) {
  const { state, until } = machinesStore.liveTime ?? {};
  return state === 'paused' ? Math.max(0, (until ?? Infinity) - now) : 0;
}

/** One socket per machine, shared by every LineEventSource of that machine. */
class MachineSocket {
  constructor(machineId, env) {
    this.machineId = machineId;
    this.env = env;
    this.sources = new Set();
    this.ws = null;
    this.online = false;
    this.retry = 0;
    this.retryTimer = null;
    this.pingTimer = null;
    this.hiddenTimers = [];
    this.wasOpen = false;
    this.parked = false; // closed because the page was hidden for long
    this.askedWhyAt = 0; // when the list was asked why no connection opens
    this.onVisibility = () => this.visibilityChanged();
    env.documentImpl?.addEventListener?.('visibilitychange', this.onVisibility);
  }

  topics() {
    const topics = new Set();
    for (const source of this.sources) if (source.subscribed) topics.add(source.topic);
    return topics;
  }

  add(source) {
    this.sources.add(source);
    if (this.parked) return;
    if (!this.ws) this.connect();
    else if (this.ws.readyState === 1) this.sub(source);
  }

  remove(source) {
    this.sources.delete(source);
    if (source.subscribed && !this.topics().has(source.topic))
      this.send({ t: 'unsub', topic: source.topic });
    source.subscribed = false;
    if (this.sources.size === 0) this.close();
  }

  sub(source) {
    source.subscribed = true;
    this.send({ t: 'sub', topic: source.topic });
  }

  send(frame) {
    if (this.ws?.readyState === 1) this.ws.send(JSON.stringify(frame));
  }

  connect() {
    const { windowImpl, WebSocketImpl } = this.env;
    clearTimeout(this.retryTimer);
    if (pauseLeft()) {
      // Not longer than an hour: the pause can be ended earlier.
      this.retryTimer = setTimeout(() => this.askAndConnect(), Math.min(pauseLeft(), PAUSE_ASK_MS));
      return;
    }
    const url = new URL(`/m/${this.machineId}/live`, windowImpl.location.href);
    url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = (this.ws = new WebSocketImpl(url.toString()));
    ws.onopen = () => {
      if (this.ws !== ws) return;
      this.retry = 0;
      this.askedWhyAt = 0;
      // It may have been said while there was no connection.
      if (this.wasOpen) accountChanged(windowImpl);
      this.wasOpen = true;
      for (const source of this.sources) {
        if (!this.hiddenLong || source.topic === '__all__') this.sub(source);
      }
      clearInterval(this.pingTimer);
      // The website answers it without asking the machine; it tells the page
      // that the connection still works.
      this.pingTimer = setInterval(
        () => ws.readyState === 1 && ws.send('{"type":"ping"}'),
        PING_MS,
      );
    };
    ws.onmessage = (event) => {
      if (this.ws !== ws || typeof event.data !== 'string') return;
      let value;
      try {
        value = JSON.parse(event.data);
      } catch {
        return;
      }
      for (const frame of Array.isArray(value) ? value : [value]) this.receive(frame);
    };
    ws.onclose = (event) => {
      if (this.ws !== ws) return;
      this.ws = null;
      clearInterval(this.pingTimer);
      for (const source of this.sources) source.subscribed = false;
      this.setOnline(false);
      for (const source of this.sources) source.lost();
      if (this.sources.size === 0 || this.parked) return;
      // Signed out: going on would only be refused again.
      if (event.code === 4012) return;
      const delay = Math.min(30_000, 1000 * 2 ** this.retry) * (0.5 + Math.random());
      this.retry += 1;
      // The browser does not say why a connection was refused, the list does: paused.
      // Beside the next try, which must not wait for an answer that never comes.
      if (Date.now() - this.askedWhyAt >= WHY_ASK_MS) {
        this.askedWhyAt = Date.now();
        refreshMachines();
      }
      this.retryTimer = setTimeout(() => this.connect(), delay);
    };
  }

  async askAndConnect() {
    clearTimeout(this.retryTimer);
    await refreshMachines();
    if (!this.ws && !this.parked && this.sources.size) this.connect();
  }

  receive(frame) {
    if (frame.type === 'pong') return;
    if (frame.t === 'account') {
      accountChanged(this.env.windowImpl);
      return;
    }
    if (frame.t === 'line') {
      this.setOnline(!!frame.online);
      // Kept while the machine is away: an open terminal connects again.
      if (frame.online) setWebsiteTerminal(this.machineId, !!frame.terminal);
      return;
    }
    if (frame.t === 'limit') {
      machinesStore.isOverLimit = !!frame.over;
      // Has the numbers, and how close a pause is.
      refreshMachines();
      return;
    }
    if (frame.t === 'pages-full') {
      // Opened in too many other places: this page lets go and says so, rather
      // than taking the place back from the newest one.
      this.parked = true;
      showNotice(this.env.documentImpl, 'service-pages-notice', t('service.pagesFull'));
      return;
    }
    if (typeof frame.topic !== 'string') return;
    for (const source of this.sources) {
      if (source.topic !== frame.topic || !source.subscribed) continue;
      source.receive(frame);
    }
    if (frame.ask) this.send({ t: 'seen', topic: frame.topic });
  }

  setOnline(online) {
    if (online === this.online) return;
    this.online = online;
    for (const source of this.sources) source.lineChanged(online);
  }

  visibilityChanged() {
    const hidden = this.env.documentImpl?.visibilityState === 'hidden';
    for (const timer of this.hiddenTimers) clearTimeout(timer);
    this.hiddenTimers = [];
    if (hidden) {
      this.hiddenTimers.push(
        setTimeout(() => {
          this.hiddenLong = true;
          for (const source of this.sources) {
            if (source.topic === '__all__' || !source.subscribed) continue;
            source.subscribed = false;
            if (!this.topics().has(source.topic)) this.send({ t: 'unsub', topic: source.topic });
          }
        }, HIDDEN_UNSUB_MS),
        setTimeout(() => {
          this.parked = true;
          this.closeSocket();
          for (const source of this.sources) source.lost();
        }, HIDDEN_CLOSE_MS),
      );
      return;
    }
    const wasHidden = this.hiddenLong || this.parked;
    this.hiddenLong = false;
    if (this.parked) {
      this.parked = false;
      if (pauseLeft()) this.askAndConnect();
      else if (this.sources.size) this.connect();
      return;
    }
    if (pauseLeft() && !this.ws && this.sources.size) return void this.askAndConnect();
    if (wasHidden && this.ws?.readyState === 1) {
      for (const source of this.sources) {
        if (source.subscribed) continue;
        this.sub(source);
        // What happened meanwhile is loaded by the session's own catch-up.
        source.reopened();
      }
    }
  }

  closeSocket() {
    clearTimeout(this.retryTimer);
    clearInterval(this.pingTimer);
    const ws = this.ws;
    this.ws = null;
    // A new socket starts unknown; its first `line` message says.
    this.online = false;
    for (const source of this.sources) source.subscribed = false;
    try {
      ws?.close(1000);
    } catch {
      // Already closing.
    }
  }

  close() {
    this.closeSocket();
    this.env.documentImpl?.removeEventListener?.('visibilitychange', this.onVisibility);
    sockets.delete(this.machineId);
  }
}

function showNotice(documentImpl, id, text) {
  if (!documentImpl?.body || documentImpl.getElementById(id)) return;
  const notice = documentImpl.createElement('div');
  notice.id = id;
  notice.className = 'service-limit-notice';
  notice.setAttribute('role', 'status');
  notice.textContent = text;
  documentImpl.body.appendChild(notice);
}

const sockets = new Map();

function machineSocket(machineId, env) {
  let socket = sockets.get(machineId);
  if (!socket) {
    socket = new MachineSocket(machineId, env);
    sockets.set(machineId, socket);
  }
  return socket;
}

/**
 * EventSource for `/m/<id>/events?id=<topic>`. Other URLs fail at once: on
 * the website there is no stream of the website's own.
 */
export function createLineEventSource({
  windowImpl = globalThis.window,
  documentImpl = globalThis.document,
  WebSocketImpl = globalThis.WebSocket,
  fetchImpl = (...args) => globalThis.fetch(...args),
} = {}) {
  const env = { windowImpl, documentImpl, WebSocketImpl };

  /**
   * /api/machines/events?page=<id>, as pi-web's hub merges it: the __all__
   * events of the page's machine under their own names, those of the others
   * as `machine-event`, and `connection` when a machine comes or goes. Made
   * of the machines' own sockets, which the page shares with everything else.
   */
  class MergedSource extends EventTarget {
    constructor(url, page) {
      super();
      this.url = url;
      this.page = page;
      this.readyState = 0;
      this.onopen = null;
      this.onmessage = null;
      this.onerror = null;
      this.parts = new Map();
      // Once: the website answers it by itself. Later changes come as
      // `connection` events of the page's machine, or on the next open.
      fetchImpl('/api/machines', { headers: { Accept: 'application/json' } })
        .then((response) => (response.ok ? response.json() : { machines: [] }))
        .catch(() => ({ machines: [] }))
        .then(({ machines = [] }) => {
          if (this.readyState === 2) return;
          const ids = new Set(machines.map((machine) => machine.id));
          if (page) ids.add(page);
          for (const id of ids) this.follow(id);
        });
    }

    follow(id) {
      const part = new LineEventSource(`/m/${id}/events?id=__all__`);
      part.tap = (name, data) => {
        if (id === this.page) {
          if (name === 'machine-event') return; // A machine speaks only for itself.
          this.message(name, data);
        } else if (MACHINE_EVENTS.has(name)) {
          let parsed;
          try {
            parsed = JSON.parse(data);
          } catch {
            return;
          }
          this.message('machine-event', JSON.stringify({ machine: id, event: name, data: parsed }));
        }
      };
      part.onopen = () => {
        if (id === this.page && this.readyState !== 1) {
          this.readyState = 1;
          this.emit('open', new Event('open'));
        }
        this.connection(id, true);
      };
      part.onerror = () => {
        if (id === this.page) {
          if (this.readyState === 1) this.readyState = 0;
          this.emit('error', new Event('error'));
        }
        this.connection(id, false);
      };
      this.parts.set(id, part);
    }

    connection(id, online) {
      this.message(
        'machine-event',
        JSON.stringify({ machine: id, event: 'connection', data: { online } }),
      );
    }

    emit(type, event) {
      this.dispatchEvent(event);
      const handler = this['on' + type];
      if (typeof handler === 'function') handler.call(this, event);
    }

    message(name, data) {
      this.emit(name || 'message', new MessageEvent(name || 'message', { data }));
    }

    close() {
      if (this.readyState === 2) return;
      this.readyState = 2;
      for (const part of this.parts.values()) part.close();
      this.parts.clear();
    }
  }

  class LineEventSource extends EventTarget {
    static CONNECTING = 0;
    static OPEN = 1;
    static CLOSED = 2;
    /** status-events.js: silence on this stream means nothing happened. */
    static checksItself = true;

    constructor(url) {
      const parsedUrl = new URL(url, windowImpl.location.href);
      if (parsedUrl.pathname === ALL_MACHINES_PATH) {
        return new MergedSource(url, parsedUrl.searchParams.get('page') ?? '');
      }
      super();
      this.url = url;
      this.readyState = 0;
      this.subscribed = false;
      this.text = { content: '', n: -1 };
      this.onopen = null;
      this.onmessage = null;
      this.onerror = null;
      const parsed = new URL(url, windowImpl.location.href);
      const machineId = MACHINE_PATH.exec(parsed.pathname)?.[1];
      this.topic = parsed.searchParams.get('id') ?? '';
      if (!machineId || !this.topic) {
        this.readyState = 2;
        queueMicrotask(() => this.emit('error', new Event('error')));
        return;
      }
      this.socket = machineSocket(machineId, env);
      this.socket.add(this);
      if (this.socket.online) queueMicrotask(() => this.lineChanged(true));
    }

    emit(type, event) {
      this.dispatchEvent(event);
      const handler = this['on' + type];
      if (typeof handler === 'function') handler.call(this, event);
    }

    message(name, data) {
      if (this.tap) {
        this.tap(name, data);
        return;
      }
      const event = new MessageEvent(name || 'message', { data });
      this.emit(name || 'message', event);
    }

    lineChanged(online) {
      // As a hub says it: the page learns that its machine came or went
      // without asking again and again (App.svelte, machine-event).
      if (!this.tap && this.topic === '__all__' && this.readyState !== 2) {
        const data = JSON.stringify({
          machine: this.socket.machineId,
          event: 'connection',
          data: { online },
        });
        queueMicrotask(
          () =>
            this.readyState !== 2 &&
            this.emit('machine-event', new MessageEvent('machine-event', { data })),
        );
      }
      if (online && this.readyState !== 1 && this.readyState !== 2) {
        this.readyState = 1;
        this.emit('open', new Event('open'));
      } else if (!online && this.readyState === 1) {
        this.lost();
      }
    }

    lost() {
      if (this.readyState === 2) return;
      // Like an EventSource that reconnects by itself: CONNECTING, then 'open'
      // again, which makes the session catch up.
      this.readyState = 0;
      this.text = { content: '', n: -1 };
      this.emit('error', new Event('error'));
    }

    reopened() {
      this.text = { content: '', n: -1 };
      if (this.readyState === 1) this.emit('open', new Event('open'));
    }

    receive(frame) {
      if (frame.t === 'ev') {
        if (frame.name === 'reload-topic') {
          // Too large for the line: the page loads it by itself.
          this.message('', 'reload');
          return;
        }
        this.message(frame.name, frame.data);
        return;
      }
      if (frame.t === 'text') {
        if (frame.full !== undefined && frame.n === 0) {
          this.text = { content: frame.full, n: 0 };
        } else if (frame.add !== undefined && frame.n === this.text.n + 1) {
          this.text = { content: this.text.content + frame.add, n: frame.n };
        } else {
          // Missed a piece: ask for everything again.
          this.socket.sub(this);
          return;
        }
        this.message(
          'chat-preview',
          JSON.stringify({ content: this.text.content, done: !!frame.done }),
        );
        if (frame.done) this.text = { content: '', n: -1 };
        return;
      }
      if (frame.t === 'paused') {
        this.subscribed = false;
        this.lost();
        // Back as soon as someone is looking.
        if (documentImpl?.visibilityState !== 'hidden') this.socket.sub(this);
      }
    }

    close() {
      if (this.readyState === 2) return;
      this.readyState = 2;
      this.socket?.remove(this);
    }
  }

  return LineEventSource;
}
