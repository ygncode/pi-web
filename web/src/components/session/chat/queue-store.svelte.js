// Reactive state behind the docked queue panel above the composer.
//
// Two kinds of items share one ordered list:
//
//   - queued — pending messages owned by the *server* (chat_queue table). The
//     autonomous drainer runs them when the worker becomes idle, even when no
//     browser is connected. We hydrate from GET /api/chat/queue on mount and
//     re-fetch when an SSE 'queue' event lands so other tabs stay in sync.
//   - steer  — in-flight prompts the worker is folding into the active run.
//     These belong to a specific stream that has no meaning after the page
//     goes away, so they live only in browser memory.
//
// All queued-side mutations go through the QueueApi (queue-api.js); the
// runtime glue (steer-queue.js) wraps these for the user-facing actions
// (enqueue, sendNow, edit, resume, remove).

import { serializeReloads } from '../../../session/live/live-events.js';

export class QueueStore {
  items = $state([]);
  paused = $state(false);
  focusIndex = $state(-1);

  actions = {
    sendNow: () => {},
    edit: () => {},
    pause: () => {},
    resume: () => {},
  };

  #api = null;
  #steerSeq = 0;
  #hasLoaded = false;

  /** @param {{ api?: { list, add, take, remove, setPaused }|null }} [opts] */
  constructor({ api = null } = {}) {
    this.#api = api;
  }

  get isEmpty() {
    return this.items.length === 0;
  }

  get count() {
    return this.items.length;
  }

  get queuedCount() {
    return this.items.filter((item) => item.kind === 'queued').length;
  }

  get steerCount() {
    return this.items.filter((item) => item.kind === 'steer').length;
  }

  get persistsLocally() {
    // The panel header uses this to render the "saved on server" hint when
    // there's a real API backing the store.
    return !!this.#api;
  }

  // ── Server-backed loading ─────────────────────────────────────────────────

  /** Pull the latest snapshot from the server, replacing the queued portion
   *  of `items` and the paused flag. Steers (browser-only) are preserved.
   *  One GET at a time; calls that land during one share a single follow-up,
   *  because the running GET may have read the queue before the change they
   *  are about. The promise settles once a GET made after the call is in. */
  refresh = serializeReloads(async () => {
    if (!this.#api) return;
    try {
      this.#mergeServerSnapshot(await this.#api.list());
    } catch {
      /* network errors are non-fatal — next refresh tries again. */
    }
  });

  #mergeServerSnapshot(snapshot) {
    const serverItems = Array.isArray(snapshot?.items) ? snapshot.items : [];
    const known = this.items.map((item) => item.position);
    const steers = this.items.filter((item) => item.kind === 'steer');
    // One that Stop took back is not on its way to pi any more.
    for (const { stopped, position, message } of serverItems) {
      if (!stopped || known.includes(position)) continue;
      const row = steers.findIndex((steer) => steer.text === message);
      if (row >= 0) steers.splice(row, 1);
    }
    const queued = serverItems.map((entry) => ({
      id: `q-${entry.position}`,
      kind: 'queued',
      position: entry.position,
      text: String(entry.message ?? ''),
      displayText: String(entry.displayText ?? entry.message ?? ''),
      imageCount: Number(entry.imageCount) || 0,
      // Taken back from pi by Stop. It waits for the user.
      stopped: !!entry.stopped,
      // pi had not answered when it was stopped, so it may still arrive.
      unsure: !!entry.unsure,
    }));
    this.items = [...queued, ...steers];
    this.paused = !!snapshot?.paused;
    this.#showWaiting(snapshot?.waiting ?? []);
    this.#clampFocus();
  }

  // Messages pi held already when the page opened. Later ones are this page's own.
  #showWaiting(waiting) {
    if (this.#hasLoaded) return;
    this.#hasLoaded = true;
    const shown = this.items.filter((item) => item.kind === 'steer').map((item) => item.text);
    for (const text of waiting) {
      const at = shown.indexOf(text);
      if (at >= 0) shown.splice(at, 1);
      else this.pushSteer({ text });
    }
  }

  // ── Mutations (queued items go through the API) ───────────────────────────

  /** Append a server-side queued item (with any image files). Returns the
   *  canonical item, or null without an api; a failed POST rejects so the
   *  caller can give the draft back to the user. */
  enqueueQueued = async ({ message, displayText, files = [] } = {}) => {
    if (!this.#api) return null;
    const item = await this.#api.add(message, displayText, files);
    await this.refresh();
    return {
      id: `q-${item.position}`,
      kind: 'queued',
      position: item.position,
      text: String(item.message ?? message ?? ''),
      displayText: String(item.displayText ?? displayText ?? message ?? ''),
      imageCount: Number(item.imageCount) || 0,
    };
  };

  /** Push a transient steer chip (browser-only, never persisted). */
  pushSteer = (item) => {
    this.items.push({
      id: `s-${++this.#steerSeq}-${Date.now().toString(36)}`,
      kind: 'steer',
      text: String(item.text ?? ''),
      displayText: String(item.displayText ?? item.text ?? ''),
    });
    this.#clampFocus();
  };

  clearSteers = () => {
    if (this.steerCount === 0) return;
    this.items = this.items.filter((item) => item.kind !== 'steer');
    this.#clampFocus();
  };

  /** Remove an item by id. Queued items are also removed on the server. */
  removeById = async (id) => {
    const idx = this.items.findIndex((item) => item.id === id);
    if (idx < 0) return false;
    const item = this.items[idx];
    const next = this.items.slice();
    next.splice(idx, 1);
    this.items = next;
    if (this.focusIndex >= this.items.length) this.focusIndex = this.items.length - 1;
    else if (idx < this.focusIndex) this.focusIndex -= 1;
    if (item.kind === 'queued' && this.#api && Number.isInteger(item.position)) {
      try {
        await this.#api.remove(item.position);
      } catch {
        /* Treat the server failure as best-effort: the SSE refresh will
         * reconcile if the row actually still exists server-side. */
      }
    }
    return true;
  };

  /** Remove and return an item by id without touching the server. The runtime
   *  uses this when it has already taken the row server-side (sendNow is
   *  "take + send via /api/chat", edit is "take + restore into the composer"). */
  takeLocalById = (id) => {
    const idx = this.items.findIndex((item) => item.id === id);
    if (idx < 0) return null;
    const item = this.items[idx];
    const next = this.items.slice();
    next.splice(idx, 1);
    this.items = next;
    if (this.focusIndex >= this.items.length) this.focusIndex = this.items.length - 1;
    else if (idx < this.focusIndex) this.focusIndex -= 1;
    return item;
  };

  /** Rejects when the server did not take it: the queue then goes on as before, and the
   *  panel must not say otherwise. */
  setPaused = async (value) => {
    const next = !!value;
    if (this.paused === next) return;
    this.paused = next;
    if (!this.#api) return;
    try {
      await this.#api.setPaused(next);
    } catch (error) {
      this.paused = !next;
      await this.refresh(); // it may have arrived although the answer was lost
      if (this.paused !== next) throw error;
    }
  };

  togglePaused = () => this.setPaused(!this.paused);

  setFocusIndex = (index) => {
    if (!Number.isInteger(index)) return;
    if (index < 0 || this.items.length === 0) {
      this.focusIndex = -1;
      return;
    }
    this.focusIndex = Math.min(this.items.length - 1, index);
  };

  focusUp = () => {
    if (this.items.length === 0) return;
    if (this.focusIndex <= 0) this.focusIndex = this.items.length - 1;
    else this.focusIndex -= 1;
  };

  focusDown = () => {
    if (this.items.length === 0) return;
    if (this.focusIndex < 0 || this.focusIndex >= this.items.length - 1) this.focusIndex = 0;
    else this.focusIndex += 1;
  };

  focusedItem = () => {
    if (this.focusIndex < 0 || this.focusIndex >= this.items.length) return null;
    return this.items[this.focusIndex];
  };

  #clampFocus() {
    if (this.items.length === 0) {
      this.focusIndex = -1;
      return;
    }
    if (this.focusIndex >= this.items.length) this.focusIndex = this.items.length - 1;
  }
}
