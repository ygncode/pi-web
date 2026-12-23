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
    const getWorkerStatus = vi
      .fn()
      .mockResolvedValueOnce(response({ state: 'running', external: true }))
      .mockResolvedValueOnce(response({ state: 'running' }))
      .mockResolvedValueOnce(response({ state: 'idle', external: true }));

    const controller = setupWorkerStatusPolling({
      windowImpl: new EventTarget(),
      chatApi: { getWorkerStatus },
      setExternalRun,
      setIntervalImpl: () => {},
      CustomEventImpl: Event,
    });
    await tick();
    await controller.refresh();
    await controller.refresh();

    expect(setExternalRun.mock.calls.map(([external]) => external)).toEqual([true, false, false]);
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
});
