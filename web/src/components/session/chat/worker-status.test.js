import { describe, expect, it, vi } from 'vitest';
import { setupWorkerStatusPolling } from './worker-status.js';

const response = (data) => ({
  ok: true,
  json: () => Promise.resolve(data),
});

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('setupWorkerStatusPolling', () => {
  it('updates status, labels, context usage, and model selector state', async () => {
    let knownModelLabel = '';
    let knownThinkingLevel = '';
    const setStatus = vi.fn();
    const setModelLabel = vi.fn();
    const setThinkingLabel = vi.fn();
    const updateContextUsage = vi.fn();
    const onWorkerModelUpdate = vi.fn();

    setupWorkerStatusPolling({
      windowImpl: new EventTarget(),
      sessionId: 's',
      chatApi: {
        getWorkerStatus: vi.fn(() =>
          Promise.resolve(
            response({
              state: 'running',
              model: 'gpt-4o',
              modelProvider: 'openai',
              thinkingLevel: 'high',
            }),
          ),
        ),
      },
      setStatus,
      setModelLabel,
      setThinkingLabel,
      updateContextUsage,
      getKnownModelLabel: () => knownModelLabel,
      setKnownModelLabel: (label) => {
        knownModelLabel = label;
      },
      getKnownThinkingLevel: () => knownThinkingLevel,
      setKnownThinkingLevel: (level) => {
        knownThinkingLevel = level;
      },
      getWorkerModelUpdate: () => onWorkerModelUpdate,
      setIntervalImpl: () => {},
      CustomEventImpl: Event,
    });
    await tick();

    expect(setStatus).toHaveBeenCalledWith('running', 'running');
    expect(setModelLabel).toHaveBeenCalledWith('gpt-4o @ openai');
    expect(setThinkingLabel).toHaveBeenCalledWith('high');
    expect(updateContextUsage).toHaveBeenCalled();
    expect(onWorkerModelUpdate).toHaveBeenCalledWith('openai', 'gpt-4o');
  });

  it('forwards extension statuses and clears them when the worker has none', async () => {
    const setExtensionStatuses = vi.fn();
    const statuses = [{ key: 'bg-bash', text: 'bg 1 running', updatedAt: 1 }];
    const getWorkerStatus = vi
      .fn()
      .mockResolvedValueOnce(response({ state: 'idle', extensionStatuses: statuses }))
      .mockResolvedValueOnce(response({ state: 'idle' }));
    const controller = setupWorkerStatusPolling({
      windowImpl: new EventTarget(),
      sessionId: 's',
      chatApi: { getWorkerStatus },
      setExtensionStatuses,
      setIntervalImpl: () => {},
      CustomEventImpl: Event,
    });
    await tick();
    expect(setExtensionStatuses).toHaveBeenLastCalledWith(statuses);

    await controller.refresh();
    expect(setExtensionStatuses).toHaveBeenLastCalledWith([]);
  });

  it('dispatches pi-worker-done on running to idle transition', async () => {
    const events = [];
    const windowImpl = new EventTarget();
    windowImpl.addEventListener('pi-worker-done', (event) => events.push(event.type));
    const getWorkerStatus = vi
      .fn()
      .mockResolvedValueOnce(response({ state: 'running' }))
      .mockResolvedValueOnce(response({ state: 'idle' }));

    const controller = setupWorkerStatusPolling({
      windowImpl,
      chatApi: { getWorkerStatus },
      setIntervalImpl: () => {},
      CustomEventImpl: Event,
    });
    await tick();
    await controller.refresh();

    expect(events).toEqual(['pi-worker-done']);
  });

  describe('compaction', () => {
    const compacting = { state: 'running', compaction: { state: 'running', reason: 'manual' } };
    const result = { state: 'done', reason: 'manual', estimatedTokensAfter: 300, finishedAt: 9 };
    const done = { state: 'idle', compaction: result, lastCompacted: result };

    function poll(statuses) {
      const events = [];
      const windowImpl = new EventTarget();
      for (const type of ['pi-worker-running', 'pi-worker-done']) {
        windowImpl.addEventListener(type, (event) =>
          events.push(event.detail?.noResponse ? `${type} (no response)` : type),
        );
      }
      const getWorkerStatus = vi.fn();
      for (const status of statuses) getWorkerStatus.mockResolvedValueOnce(response(status));
      const setStatus = vi.fn();
      const setCompaction = vi.fn();
      const controller = setupWorkerStatusPolling({
        windowImpl,
        chatApi: { getWorkerStatus },
        setStatus,
        setCompaction,
        setIntervalImpl: () => {},
        CustomEventImpl: CustomEvent,
      });
      return { events, windowImpl, controller, setStatus, setCompaction, getWorkerStatus };
    }

    it('labels the session compacting and forwards the compaction to the composer', async () => {
      const { controller, setStatus, setCompaction } = poll([compacting, done]);
      await tick();
      expect(setStatus).toHaveBeenLastCalledWith('compacting', 'running compacting');
      expect(setCompaction).toHaveBeenLastCalledWith(compacting.compaction, null);

      await controller.refresh();
      expect(setStatus).toHaveBeenLastCalledWith('idle', '');
      expect(setCompaction).toHaveBeenLastCalledWith(done.compaction, done.lastCompacted);
    });

    it('clears the compaction when the worker reports none', async () => {
      const { setCompaction } = poll([{ state: 'idle' }]);
      await tick();
      expect(setCompaction).toHaveBeenLastCalledWith(null, null);
    });

    it('shows no working preview for a compaction and marks its end as compaction-only', async () => {
      const { events, controller } = poll([compacting, done]);
      await tick();
      await controller.refresh();
      expect(events).toEqual(['pi-worker-done (no response)']);
    });

    it('a message that runs straight after the compaction is an ordinary run', async () => {
      const { events, controller } = poll([compacting, { state: 'running' }, { state: 'idle' }]);
      await tick();
      await controller.refresh();
      expect(events).toEqual(['pi-worker-running']);
      await controller.refresh();
      expect(events).toEqual(['pi-worker-running', 'pi-worker-done']);
    });

    it('labels a compaction pi runs inside a response, which stays an ordinary run', async () => {
      const { events, setStatus, controller } = poll([
        { state: 'running', compaction: { state: 'running', reason: 'threshold' } },
        { state: 'running', compaction: { state: 'done', reason: 'threshold', finishedAt: 3 } },
        { state: 'idle', compaction: { state: 'done', reason: 'threshold', finishedAt: 3 } },
      ]);
      await tick();
      // The label says what pi is doing; the class is the plain running one,
      // so the working preview stays and stop cancels the response.
      expect(setStatus).toHaveBeenLastCalledWith('compacting', 'running');
      await controller.refresh();
      expect(setStatus).toHaveBeenLastCalledWith('running', 'running');
      await controller.refresh();
      expect(events).toEqual(['pi-worker-running', 'pi-worker-done']);
    });

    it.each(['pi-compaction-event', 'pi-run-event'])('refreshes at once on %s', async (type) => {
      const { windowImpl, getWorkerStatus } = poll([{ state: 'idle' }, compacting]);
      await tick();
      expect(getWorkerStatus).toHaveBeenCalledTimes(1);

      windowImpl.dispatchEvent(new Event(type));
      await tick();
      expect(getWorkerStatus).toHaveBeenCalledTimes(2);
    });
  });

  it('dispatches pi-worker-running when a run is already in progress on load', async () => {
    const events = [];
    const windowImpl = new EventTarget();
    for (const type of ['pi-worker-running', 'pi-worker-done']) {
      windowImpl.addEventListener(type, (event) => events.push(event.type));
    }
    const getWorkerStatus = vi
      .fn()
      .mockResolvedValueOnce(response({ state: 'running' }))
      .mockResolvedValueOnce(response({ state: 'running' }))
      .mockResolvedValueOnce(response({ state: 'idle' }))
      .mockResolvedValueOnce(response({ state: 'running' }));

    const controller = setupWorkerStatusPolling({
      windowImpl,
      chatApi: { getWorkerStatus },
      setIntervalImpl: () => {},
      CustomEventImpl: Event,
    });
    await tick();
    expect(events).toEqual(['pi-worker-running']);

    await controller.refresh();
    expect(events).toEqual(['pi-worker-running']);

    await controller.refresh();
    await controller.refresh();
    expect(events).toEqual(['pi-worker-running', 'pi-worker-done', 'pi-worker-running']);
  });

  it('reports whether a running session is driven outside pi-web', async () => {
    const setExternalRun = vi.fn();
    const setOwnRun = vi.fn();
    const getWorkerStatus = vi
      .fn()
      .mockResolvedValueOnce(response({ state: 'running', external: true }))
      .mockResolvedValueOnce(response({ state: 'running' }))
      .mockResolvedValueOnce(response({ state: 'idle', external: true }));

    const controller = setupWorkerStatusPolling({
      windowImpl: new EventTarget(),
      chatApi: { getWorkerStatus },
      setExternalRun,
      setOwnRun,
      setIntervalImpl: () => {},
      CustomEventImpl: Event,
    });
    await tick();
    await controller.refresh();
    await controller.refresh();

    expect(setExternalRun.mock.calls.map(([external]) => external)).toEqual([true, false, false]);
    expect(setOwnRun.mock.calls.map(([isOwnRun]) => isOwnRun)).toEqual([false, true, false]);
  });

  it('refreshes immediately on session reload', async () => {
    const windowImpl = new EventTarget();
    const getWorkerStatus = vi.fn(() => Promise.resolve(response({ state: 'idle' })));

    setupWorkerStatusPolling({
      windowImpl,
      chatApi: { getWorkerStatus },
      setIntervalImpl: () => {},
      CustomEventImpl: Event,
    });
    await tick();
    const initialCalls = getWorkerStatus.mock.calls.length;

    windowImpl.dispatchEvent(new Event('pi-session-reload'));
    await tick();

    expect(getWorkerStatus.mock.calls.length).toBe(initialCalls + 1);
  });

  it('coalesces refreshes while a request is in flight', async () => {
    let resolveFirst;
    const first = new Promise((resolve) => {
      resolveFirst = resolve;
    });
    const getWorkerStatus = vi
      .fn()
      .mockImplementationOnce(() => first)
      .mockResolvedValue(response({ state: 'idle' }));

    const controller = setupWorkerStatusPolling({
      windowImpl: new EventTarget(),
      chatApi: { getWorkerStatus },
      setIntervalImpl: () => {},
      CustomEventImpl: Event,
    });

    void controller.refresh();
    void controller.refresh();
    expect(getWorkerStatus).toHaveBeenCalledTimes(1);

    resolveFirst(response({ state: 'running' }));
    await tick();
    await tick();
    expect(getWorkerStatus).toHaveBeenCalledTimes(2);
  });

  it('stops polling and reload refreshes on dispose', async () => {
    const windowImpl = new EventTarget();
    const getWorkerStatus = vi.fn(() => Promise.resolve(response({ state: 'idle' })));
    const clearIntervalImpl = vi.fn();

    const controller = setupWorkerStatusPolling({
      windowImpl,
      chatApi: { getWorkerStatus },
      setIntervalImpl: () => 42,
      clearIntervalImpl,
      CustomEventImpl: Event,
    });
    await tick();
    const callsBeforeDispose = getWorkerStatus.mock.calls.length;

    controller.dispose();
    windowImpl.dispatchEvent(new Event('pi-session-reload'));
    await tick();

    expect(clearIntervalImpl).toHaveBeenCalledWith(42);
    expect(getWorkerStatus.mock.calls.length).toBe(callsBeforeDispose);
  });

  it('says which machine and session finished', async () => {
    const windowImpl = new EventTarget();
    const done = vi.fn();
    windowImpl.addEventListener('pi-worker-done', done);
    const getWorkerStatus = vi
      .fn()
      .mockResolvedValueOnce(response({ state: 'running' }))
      .mockResolvedValueOnce(response({ state: 'idle' }));
    const controller = setupWorkerStatusPolling({
      windowImpl,
      sessionId: 's',
      machineId: 'pirc',
      chatApi: { getWorkerStatus },
      setIntervalImpl: () => {},
      CustomEventImpl: CustomEvent,
    });
    await tick();
    await controller.refresh();
    expect(done.mock.calls[0][0].detail).toEqual({
      machineId: 'pirc',
      sessionId: 's',
      noResponse: false,
    });
  });

  it('keeps the status but calls it stale when a machine gives no answer', async () => {
    const setStatus = vi.fn();
    const setStatusStale = vi.fn();
    const getWorkerStatus = vi.fn(() => Promise.resolve({ ok: false, status: 502 }));
    const { refresh, dispose } = setupWorkerStatusPolling({
      windowImpl: new EventTarget(),
      sessionId: 's',
      chatApi: { getWorkerStatus },
      setStatus,
      setStatusStale,
    });
    await tick();
    expect(setStatus).not.toHaveBeenCalled();
    expect(setStatusStale).toHaveBeenLastCalledWith(true);
    getWorkerStatus.mockResolvedValue(response({ state: 'running' }));
    await refresh();
    expect(setStatusStale).toHaveBeenLastCalledWith(false);
    dispose();
  });

  it('reports why pi did not take the last message', async () => {
    const setSendError = vi.fn();
    const getWorkerStatus = vi
      .fn()
      .mockResolvedValueOnce(response({ state: 'idle', sendError: 'no such model' }))
      .mockResolvedValueOnce(response({ state: 'running' }));
    const controller = setupWorkerStatusPolling({
      windowImpl: new EventTarget(),
      sessionId: 's',
      chatApi: { getWorkerStatus },
      setSendError,
      setIntervalImpl: () => {},
      CustomEventImpl: CustomEvent,
    });
    await tick();
    expect(setSendError).toHaveBeenLastCalledWith('no such model');
    await controller.refresh();
    expect(setSendError).toHaveBeenLastCalledWith('');
  });

  it('reports a background job that was left behind, until the next message', async () => {
    const setJobLeft = vi.fn();
    const getWorkerStatus = vi
      .fn()
      .mockResolvedValueOnce(response({ state: 'idle', jobLeft: true }))
      .mockResolvedValueOnce(response({ state: 'running' }));
    const controller = setupWorkerStatusPolling({
      windowImpl: new EventTarget(),
      sessionId: 's',
      chatApi: { getWorkerStatus },
      setJobLeft,
      setIntervalImpl: () => {},
      CustomEventImpl: CustomEvent,
    });
    await tick();
    expect(setJobLeft).toHaveBeenLastCalledWith(true);
    await controller.refresh();
    expect(setJobLeft).toHaveBeenLastCalledWith(false);
  });

  it('reports a scheduled run that never started, and no response', async () => {
    const windowImpl = new EventTarget();
    const done = vi.fn();
    windowImpl.addEventListener('pi-worker-done', done);
    const setStartError = vi.fn();
    const getWorkerStatus = vi
      .fn()
      .mockResolvedValueOnce(response({ state: 'running' }))
      .mockResolvedValueOnce(response({ state: 'idle', startError: 'no such model' }));
    const controller = setupWorkerStatusPolling({
      windowImpl,
      sessionId: 's',
      machineId: '',
      chatApi: { getWorkerStatus },
      setStartError,
      setIntervalImpl: () => {},
      CustomEventImpl: CustomEvent,
    });
    await tick();
    expect(setStartError).toHaveBeenLastCalledWith('');
    await controller.refresh();
    expect(setStartError).toHaveBeenLastCalledWith('no such model');
    expect(done.mock.calls[0][0].detail.noResponse).toBe(true);
  });
});

it('treats a session that only runs a command as idle, except for the label', async () => {
  const windowImpl = new EventTarget();
  const heard = vi.fn();
  windowImpl.addEventListener('pi-worker-running', heard);
  const setStatus = vi.fn();
  const setOwnRun = vi.fn();
  const setCommands = vi.fn();
  const bash = [{ command: 'npm run dev', state: 'running', startedAt: 1 }];
  setupWorkerStatusPolling({
    windowImpl,
    sessionId: 's',
    chatApi: {
      getWorkerStatus: () => Promise.resolve(response({ state: 'running', bashOnly: true, bash })),
    },
    setStatus,
    setOwnRun,
    setCommands,
    setIntervalImpl: () => {},
    CustomEventImpl: Event,
  });
  await tick();
  expect(setStatus).toHaveBeenCalledWith('command running', 'command');
  expect(setOwnRun).toHaveBeenCalledWith(false);
  expect(setCommands).toHaveBeenCalledWith(bash);
  expect(heard).not.toHaveBeenCalled();
});

it('in service mode asks only on events and while a run is on, never by a fixed timer', async () => {
  const windowImpl = new EventTarget();
  const timeouts = [];
  const getWorkerStatus = vi.fn(() =>
    Promise.resolve(response({ state: states.shift() ?? 'idle' })),
  );
  const states = ['idle'];
  const setIntervalImpl = vi.fn();
  const control = setupWorkerStatusPolling({
    windowImpl,
    sessionId: 's',
    chatApi: { getWorkerStatus },
    serviceMode: true,
    setIntervalImpl,
    setTimeoutImpl: (fn, ms) => {
      timeouts.push({ fn, ms });
      return timeouts.length;
    },
    clearTimeoutImpl: () => {},
    CustomEventImpl: CustomEvent,
  });
  await tick();
  await tick();
  expect(setIntervalImpl).not.toHaveBeenCalled();
  expect(getWorkerStatus).toHaveBeenCalledTimes(1);
  expect(timeouts).toHaveLength(0);
  // A run starts: asked at once, then every 10 s while it runs.
  states.push('running');
  windowImpl.dispatchEvent(new CustomEvent('pi-run-event'));
  await tick();
  await tick();
  expect(getWorkerStatus).toHaveBeenCalledTimes(2);
  expect(timeouts.map((t) => t.ms)).toEqual([10_000]);
  states.push('idle');
  timeouts[0].fn();
  await tick();
  await tick();
  expect(getWorkerStatus).toHaveBeenCalledTimes(3);
  expect(timeouts).toHaveLength(1);
  windowImpl.dispatchEvent(new CustomEvent('pi-bash-event'));
  windowImpl.dispatchEvent(new CustomEvent('pi-queue-event'));
  await tick();
  await tick();
  expect(getWorkerStatus.mock.calls.length).toBeGreaterThanOrEqual(4);
  control.dispose();
});
