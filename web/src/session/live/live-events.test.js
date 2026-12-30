import { describe, expect, it, vi } from 'vitest';
import {
  catchUpSessionReload,
  createSessionEventSource,
  handleSessionReload,
  serializeReloads,
  wireSessionEvents,
} from './live-events.js';

describe('live events', () => {
  it('creates the event source for a session', () => {
    const EventSourceImpl = vi.fn();
    createSessionEventSource('a b', { machineId: '', EventSourceImpl });
    expect(EventSourceImpl).toHaveBeenCalledWith('/events?id=a%20b');
  });

  it('handles reload entries, title, and follow behavior', async () => {
    const entries = [{ id: 'a' }, { id: 'r', message: { role: 'toolResult' } }];
    const fetchImpl = vi.fn(() =>
      Promise.resolve(
        new Response(JSON.stringify({ name: 'New Title', entries }), { status: 200 }),
      ),
    );
    const entryState = { seen: new Set(), liveRendered: new Set() };
    const appendEntry = vi.fn((entry) => {
      entryState.seen.add(entry.id);
      return true;
    });
    const refresh = vi.fn();
    const updateStats = vi.fn();
    const updateTitle = vi.fn();
    const scrollAfterLayout = vi.fn();
    const onReloaded = vi.fn();

    const result = await handleSessionReload({
      sessionId: 's',
      machineId: '',
      fetchImpl,
      entryState,
      clearChatPreview: vi.fn(),
      appendEntry,
      upsertEntry: vi.fn(),
      refreshEntriesAffectedByToolResult: refresh,
      updateStats,
      updateTitle,
      isFollowing: () => true,
      scrollAfterLayout,
      onReloaded,
    });

    expect(fetchImpl).toHaveBeenCalledWith('/api/session?id=s&images=later');
    expect(result.newCount).toBe(2);
    expect(onReloaded).toHaveBeenCalledWith({ name: 'New Title', entries });
    expect(refresh).toHaveBeenCalledWith(entries[1], entries);
    expect(updateStats).toHaveBeenCalledWith(entries);
    expect(updateTitle).toHaveBeenCalledWith('New Title');
    expect(scrollAfterLayout).toHaveBeenCalledWith(true);
  });

  it('reconciles via the model in reactive mode (no DOM patching)', async () => {
    // No appendEntry/upsertEntry → the Svelte <SessionContent> owns #messages.
    // handleSessionReload only tracks new ids and flags them via onNewEntries.
    const entries = [{ id: 'a' }, { id: 'b' }];
    const fetchImpl = vi.fn(() =>
      Promise.resolve(new Response(JSON.stringify({ entries }), { status: 200 })),
    );
    const entryState = { seen: new Set(['a']), liveRendered: new Set() };
    const onReloaded = vi.fn();
    const onNewEntries = vi.fn();
    const scrollAfterLayout = vi.fn();
    const clearChatPreview = vi.fn();

    const result = await handleSessionReload({
      sessionId: 's',
      machineId: '',
      fetchImpl,
      entryState,
      clearChatPreview,
      isFollowing: () => true,
      scrollAfterLayout,
      onReloaded,
      onNewEntries,
    });

    expect(onReloaded).toHaveBeenCalledWith({ entries });
    expect(result.newCount).toBe(1);
    expect(entryState.seen.has('b')).toBe(true);
    expect(onNewEntries).toHaveBeenCalledWith(['b']);
    expect(clearChatPreview).toHaveBeenCalled();
    expect(scrollAfterLayout).toHaveBeenCalledWith(true);
  });

  it.each([
    ['a new assistant entry', [{ id: 'a' }, { id: 'n', message: { role: 'assistant' } }], true],
    ['only a new user entry', [{ id: 'a' }, { id: 'n', message: { role: 'user' } }], false],
    ['a new toolResult only', [{ id: 'a' }, { id: 'n', message: { role: 'toolResult' } }], false],
    ['nothing new', [{ id: 'a' }], false],
    ['an already-seen assistant entry', [{ id: 'a', message: { role: 'assistant' } }], false],
  ])('tells the preview settle whether %s landed', async (_n, entries, landed) => {
    const fetchImpl = vi.fn(async () => new Response(JSON.stringify({ entries }), { status: 200 }));
    const clearChatPreview = vi.fn();
    await handleSessionReload({
      sessionId: 's',
      machineId: '',
      fetchImpl,
      entryState: { seen: new Set(['a']), liveRendered: new Set() },
      clearChatPreview,
    });
    expect(clearChatPreview).toHaveBeenCalledWith({ assistantLanded: landed });
  });

  it('scrolls instead of showing the button when at the bottom but follow flag is stale', async () => {
    // Regression: agent finishes while the viewport is pinned to the bottom, but
    // `following` was knocked false by a relayout clamp. The reload must use the
    // live scroll position and not pop the "scroll to bottom" button.
    const entries = [{ id: 'a' }, { id: 'b' }];
    const fetchImpl = vi.fn(() =>
      Promise.resolve(new Response(JSON.stringify({ entries }), { status: 200 })),
    );
    const entryState = { seen: new Set(['a']), liveRendered: new Set() };
    const scrollAfterLayout = vi.fn();
    const incrementPending = vi.fn();
    const showFollowButton = vi.fn();

    await handleSessionReload({
      sessionId: 's',
      machineId: '',
      fetchImpl,
      entryState,
      clearChatPreview: vi.fn(),
      isFollowing: () => false,
      isAtBottom: () => true,
      scrollAfterLayout,
      incrementPending,
      showFollowButton,
      onReloaded: vi.fn(),
    });

    expect(scrollAfterLayout).toHaveBeenCalledWith(true);
    expect(showFollowButton).not.toHaveBeenCalled();
    expect(incrementPending).not.toHaveBeenCalled();
  });

  it('shows the button when not following and not at the bottom', async () => {
    const entries = [{ id: 'a' }, { id: 'b' }];
    const fetchImpl = vi.fn(() =>
      Promise.resolve(new Response(JSON.stringify({ entries }), { status: 200 })),
    );
    const entryState = { seen: new Set(['a']), liveRendered: new Set() };
    const scrollAfterLayout = vi.fn();
    const incrementPending = vi.fn();
    const showFollowButton = vi.fn();

    await handleSessionReload({
      sessionId: 's',
      machineId: '',
      fetchImpl,
      entryState,
      clearChatPreview: vi.fn(),
      isFollowing: () => false,
      isAtBottom: () => false,
      scrollAfterLayout,
      incrementPending,
      showFollowButton,
      onReloaded: vi.fn(),
    });

    expect(showFollowButton).toHaveBeenCalledTimes(1);
    expect(incrementPending).toHaveBeenCalledWith(1);
    expect(scrollAfterLayout).not.toHaveBeenCalled();
  });

  it('wires event source messages', () => {
    const eventSource = { addEventListener: vi.fn() };
    const onReload = vi.fn();
    const onChatPreview = vi.fn();
    const onError = vi.fn();
    wireSessionEvents({ eventSource, onReload, onChatPreview, onError });
    eventSource.onmessage({ data: 'noop' });
    eventSource.onmessage({ data: 'reload' });
    expect(onReload).toHaveBeenCalledTimes(1);
    const previewHandler = eventSource.addEventListener.mock.calls[0][1];
    previewHandler({ data: JSON.stringify({ content: 'x' }) });
    expect(onChatPreview).toHaveBeenCalledWith({ content: 'x' });
    previewHandler({ data: '{bad' });
    expect(onError).toHaveBeenCalled();
  });

  it("never reloads or catches up on a 'run' event", () => {
    const eventSource = { addEventListener: vi.fn() };
    const onReload = vi.fn();
    const onOpen = vi.fn();
    const windowImpl = new EventTarget();
    wireSessionEvents({ eventSource, onReload, onOpen, windowImpl, CustomEventImpl: Event });
    const handler = eventSource.addEventListener.mock.calls.find(([name]) => name === 'run')[1];
    const events = [{ state: 'running' }, { state: 'running', tool: 'bash' }, { state: 'idle' }];
    for (const event of events) {
      handler({ data: JSON.stringify(event) });
      // Even if a proxy flattened it to an unnamed event, its payload is not 'reload'.
      eventSource.onmessage({ data: JSON.stringify(event) });
    }
    expect(onReload).not.toHaveBeenCalled();
    expect(onOpen).not.toHaveBeenCalled();
  });

  it("turns the server's compaction event into a window event the composer refreshes on", () => {
    const eventSource = { addEventListener: vi.fn() };
    const windowImpl = new EventTarget();
    const heard = vi.fn();
    windowImpl.addEventListener('pi-compaction-event', heard);
    const onReload = vi.fn();
    wireSessionEvents({ eventSource, onReload, windowImpl, CustomEventImpl: Event });

    const handler = eventSource.addEventListener.mock.calls.find(
      ([name]) => name === 'compaction',
    )[1];
    handler({ data: '{"state":"running","reason":"manual"}' });

    expect(heard).toHaveBeenCalledTimes(1);
    // The entry itself arrives through the ordinary reload, not this event.
    expect(onReload).not.toHaveBeenCalled();
  });

  it('refreshes the queue each time the stream opens, for changes made while it was not', () => {
    const eventSource = { addEventListener: vi.fn() };
    const windowImpl = new EventTarget();
    const heard = vi.fn();
    windowImpl.addEventListener('pi-queue-event', heard);
    wireSessionEvents({
      eventSource,
      onReload: vi.fn(),
      onOpen: vi.fn(),
      windowImpl,
      CustomEventImpl: Event,
    });

    eventSource.onopen({});
    eventSource.onopen({});
    expect(heard).toHaveBeenCalledTimes(2);
  });

  it('turns the start and end of a run, but not its tools, into a window event', () => {
    const eventSource = { addEventListener: vi.fn() };
    const windowImpl = new EventTarget();
    const heard = vi.fn();
    windowImpl.addEventListener('pi-run-event', heard);
    const onReload = vi.fn();
    wireSessionEvents({ eventSource, onReload, windowImpl, CustomEventImpl: Event });
    const handler = eventSource.addEventListener.mock.calls.find(([name]) => name === 'run')[1];

    handler({ data: '{"state":"running"}' });
    handler({ data: '{"state":"running","tool":"bash"}' });
    handler({ data: '{"state":"idle"}' });

    expect(heard).toHaveBeenCalledTimes(2);
    expect(onReload).not.toHaveBeenCalled();
  });

  it('reconciles on a chat-preview done (covers a dropped first-write reload)', () => {
    const eventSource = { addEventListener: vi.fn() };
    const onReload = vi.fn();
    const onChatPreview = vi.fn();
    wireSessionEvents({ eventSource, onReload, onChatPreview });
    const previewHandler = eventSource.addEventListener.mock.calls[0][1];

    previewHandler({ data: JSON.stringify({ content: 'streaming', done: false }) });
    expect(onReload).not.toHaveBeenCalled();

    previewHandler({ data: JSON.stringify({ content: 'final', done: true }) });
    expect(onChatPreview).toHaveBeenLastCalledWith({ content: 'final', done: true });
    expect(onReload).toHaveBeenCalledTimes(1);
  });

  it('reloads once when the stream opens, then notifies after the reload settles', async () => {
    const eventSource = { addEventListener: vi.fn() };
    let finishReload;
    const onReload = vi.fn(() => new Promise((resolve) => (finishReload = resolve)));
    const dispatched = [];
    wireSessionEvents({
      eventSource,
      onReload,
      onChatPreview: vi.fn(),
      windowImpl: { dispatchEvent: (event) => dispatched.push(event.type) },
      CustomEventImpl: class {
        constructor(type) {
          this.type = type;
        }
      },
    });

    eventSource.onopen({ type: 'open' });
    expect(onReload).toHaveBeenCalledTimes(1);
    const onOpen = ['pi-queue-event', 'pi-session-stream-open'];
    expect(dispatched).toEqual(onOpen);
    finishReload();
    await vi.waitFor(() => expect(dispatched).toEqual([...onOpen, 'pi-session-reload']));
  });

  it('dispatches pi-session-reload window event on reload', () => {
    const eventSource = { addEventListener: vi.fn() };
    const dispatched = [];
    const windowImpl = {
      dispatchEvent: (e) => {
        dispatched.push(e);
        return true;
      },
    };
    class FakeCustomEvent {
      constructor(type) {
        this.type = type;
      }
    }
    wireSessionEvents({
      eventSource,
      onReload: vi.fn(),
      onChatPreview: vi.fn(),
      windowImpl,
      CustomEventImpl: FakeCustomEvent,
    });
    eventSource.onmessage({ data: 'reload' });
    expect(dispatched.length).toBe(1);
    expect(dispatched[0].type).toBe('pi-session-reload');
    eventSource.onmessage({ data: 'noop' });
    expect(dispatched.length).toBe(1);
  });

  describe('serializeReloads', () => {
    const deferred = () => {
      let resolve;
      const promise = new Promise((r) => (resolve = r));
      return { promise, resolve };
    };

    it('never overlaps reloads, so a slow stale response cannot land last', async () => {
      const calls = [];
      const reload = vi.fn(() => {
        const call = deferred();
        calls.push(call);
        return call.promise;
      });
      const run = serializeReloads(reload);

      const first = run();
      const second = run();
      await Promise.resolve();
      expect(reload).toHaveBeenCalledTimes(1);

      calls[0].resolve();
      await first;
      await vi.waitFor(() => expect(reload).toHaveBeenCalledTimes(2));
      calls[1].resolve();
      await second;
      expect(reload).toHaveBeenCalledTimes(2);
    });

    it('collapses triggers during a reload into one follow-up', async () => {
      const call = deferred();
      const reload = vi.fn().mockReturnValueOnce(call.promise).mockResolvedValue();
      const run = serializeReloads(reload);

      run();
      const followUps = [run(), run(), run()];
      expect(followUps[1]).toBe(followUps[0]);
      call.resolve();
      await Promise.all(followUps);
      expect(reload).toHaveBeenCalledTimes(2);
    });

    it('still runs the follow-up after a failed reload', async () => {
      const reload = vi.fn().mockRejectedValueOnce(new Error('boom')).mockResolvedValue();
      const run = serializeReloads(reload);

      const first = run();
      const second = run();
      await expect(first).rejects.toThrow('boom');
      await second;
      expect(reload).toHaveBeenCalledTimes(2);
    });
  });

  describe('catchUpSessionReload', () => {
    const totalResponse = (total) =>
      vi.fn(() => Promise.resolve(new Response(JSON.stringify({ total, entries: [] }))));

    it('asks only for the entry count, past what the page holds', async () => {
      const fetchImpl = totalResponse(120);
      const reload = vi.fn();
      await catchUpSessionReload({
        sessionId: 'a b',
        machineId: '',
        knownCount: 120,
        reload,
        fetchImpl,
      });
      expect(fetchImpl).toHaveBeenCalledWith('/api/session?id=a%20b&from=120&count=0');
      expect(reload).not.toHaveBeenCalled();
    });

    it('reloads when entries were written before the stream connected', async () => {
      const reload = vi.fn(() => 'reloaded');
      const result = await catchUpSessionReload({
        sessionId: 's',
        machineId: '',
        knownCount: 120,
        reload,
        fetchImpl: totalResponse(122),
      });
      expect(reload).toHaveBeenCalledTimes(1);
      expect(result).toBe('reloaded');
    });

    it('falls back to a full reload when the count request fails', async () => {
      const reload = vi.fn();
      await catchUpSessionReload({
        sessionId: 's',
        machineId: '',
        knownCount: 5,
        reload,
        fetchImpl: vi.fn(() => Promise.resolve(new Response('nope', { status: 500 }))),
      });
      expect(reload).toHaveBeenCalledTimes(1);
    });
  });

  it('runs onOpen instead of onReload when the stream opens, if given', () => {
    const eventSource = { addEventListener: vi.fn() };
    const onReload = vi.fn();
    const onOpen = vi.fn();
    wireSessionEvents({ eventSource, onReload, onOpen, onChatPreview: vi.fn() });
    eventSource.onopen({ type: 'open' });
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(onReload).not.toHaveBeenCalled();
  });
});

describe('catchUpSessionReload when the session is not found', () => {
  const ask = async (response) => {
    const onGone = vi.fn();
    const reload = vi.fn();
    await catchUpSessionReload({
      sessionId: 's',
      machineId: 'pirc',
      knownCount: 1,
      reload,
      onGone,
      fetchImpl: async () => response,
    });
    return { gone: onGone.mock.calls.length, reloads: reload.mock.calls.length };
  };

  it.each([
    ['pi-web says so', Response.json({ error: 'session not found' }, { status: 404 }), true],
    [
      'the hub does not know the machine',
      Response.json({ error: 'x', code: 'machine_unknown' }, { status: 404 }),
      false,
    ],
    ['something else answers', new Response('Not Found', { status: 404 }), false],
    ['the server fails', Response.json({ error: 'x' }, { status: 500 }), false],
  ])('%s', async (_, response, isGone) => {
    expect(await ask(response)).toEqual({ gone: isGone ? 1 : 0, reloads: isGone ? 0 : 1 });
  });
});
