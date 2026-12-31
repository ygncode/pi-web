import { describe, expect, it, vi } from 'vitest';
import { flushSync } from 'svelte';
import { CompactionState, compactionOutcomeMessage } from './compaction-state.svelte.js';
import { ChatToolbarState } from './chat-toolbar-state.svelte.js';

const reply = (status, body = {}) => new Response(JSON.stringify(body), { status });

function setup({ compactSession = vi.fn(async () => reply(202, { status: 'compacting' })) } = {}) {
  const toolbar = new ChatToolbarState();
  const notify = vi.fn();
  const refresh = vi.fn();
  const state = new CompactionState({
    sessionId: 's1',
    chatApi: { compactSession },
    toolbar,
    notify,
  });
  state.setRefreshStatus(refresh);
  return { state, toolbar, notify, refresh, compactSession };
}

describe('compactionOutcomeMessage', () => {
  it.each([
    [
      'done with sizes',
      { state: 'done', tokensBefore: 150000, estimatedTokensAfter: 32000 },
      'Context compacted: 150.0k → ~32.0k tokens',
    ],
    ['done without an estimate', { state: 'done', tokensBefore: 150000 }, 'Context compacted'],
    ['cancelled', { state: 'cancelled' }, 'Compaction cancelled'],
    [
      'nothing to compact',
      {
        state: 'failed',
        kind: 'nothing_to_compact',
        error: 'Nothing to compact (session too small)',
      },
      'Nothing to compact yet: this session is too small',
    ],
    [
      'already compacted',
      { state: 'failed', kind: 'already_compacted', error: 'Already compacted' },
      'Already compacted: nothing new since the last compaction',
    ],
    [
      'timed out',
      { state: 'failed', kind: 'timed_out', error: 'pi did not finish compacting in time' },
      'Compaction took too long and was stopped',
    ],
    [
      'an unrecognised failure shows what pi said',
      { state: 'failed', kind: 'error', error: '529 overloaded' },
      'Compaction failed: 529 overloaded',
    ],
    [
      'a kind this build does not know is still a failure',
      { state: 'failed', kind: 'something_new', error: 'pi said so' },
      'Compaction failed: pi said so',
    ],
    ['a failure without a message', { state: 'failed' }, 'Compaction failed: no details'],
    [
      'automatic, done',
      { state: 'done', reason: 'threshold', tokensBefore: 190000, estimatedTokensAfter: 40000 },
      'pi compacted the context automatically: 190.0k → ~40.0k tokens',
    ],
    [
      'automatic, done without sizes',
      { state: 'done', reason: 'overflow' },
      'pi compacted the context automatically',
    ],
    [
      'automatic, failed',
      {
        state: 'failed',
        reason: 'overflow',
        kind: 'error',
        error: 'Context overflow recovery failed: 500',
      },
      'Automatic compaction failed: Context overflow recovery failed: 500',
    ],
    ['automatic, aborted with the response', { state: 'cancelled', reason: 'threshold' }, ''],
    ['still running', { state: 'running' }, ''],
    ['nothing', null, ''],
  ])('%s', (_name, compaction, message) => {
    expect(compactionOutcomeMessage(compaction)).toBe(message);
  });
});

describe('CompactionState', () => {
  it('is free to compact when the session is idle', () => {
    const { state } = setup();
    expect(state.blockedReason).toBe('');
    expect(state.blockedHint).toBe('');
    expect(state.isCompacting).toBe(false);
  });

  it.each([
    ['a response is running', (toolbar) => toolbar.setStatus('running', 'running'), 'running'],
    [
      'a terminal runs the session',
      (toolbar) => {
        toolbar.setStatus('running', 'running');
        toolbar.setExternalRun(true);
      },
      'external',
    ],
  ])('is blocked, with a reason to show, while %s', async (_name, arrange, reason) => {
    const { state, toolbar, notify, compactSession } = setup();
    arrange(toolbar);
    flushSync();
    expect(state.blockedReason).toBe(reason);
    expect(state.blockedHint).not.toBe('');

    expect(await state.request()).toBe(false);
    expect(compactSession).not.toHaveBeenCalled();
    expect(notify).toHaveBeenCalledWith(state.blockedHint);
  });

  it('has a reason to give for each way it is blocked, and none when free', () => {
    const { state, toolbar } = setup();
    expect(state.blockedMessage).toBe('');

    toolbar.setStatus('running', 'running');
    flushSync();
    expect(state.blockedMessage).toBe('Wait for the current response to finish, then compact.');

    toolbar.setStatus('idle', '');
    state.applyStatus({ state: 'running', reason: 'manual' });
    flushSync();
    expect(state.blockedMessage).toBe(
      'A compaction is already running. Try again when it finishes.',
    );
  });

  it('is unavailable on a view-only session, and never asks the server', async () => {
    const compactSession = vi.fn();
    const notify = vi.fn();
    const state = new CompactionState({
      chatAvailable: false,
      toolbar: new ChatToolbarState(),
      chatApi: { compactSession },
      notify,
    });
    expect(state.blockedReason).toBe('unavailable');
    expect(await state.request()).toBe(false);
    expect(compactSession).not.toHaveBeenCalled();
    expect(notify).not.toHaveBeenCalled();
  });

  it('starts a compaction and shows it before the next poll', async () => {
    const { state, notify, refresh, compactSession } = setup();

    expect(await state.request('keep the plan')).toBe(true);

    expect(compactSession).toHaveBeenCalledWith('s1', {
      customInstructions: 'keep the plan',
      id: '',
    });
    expect(state.isCompacting).toBe(true);
    expect(state.blockedReason).toBe('compacting');
    expect(state.announcement).toBe('Compacting context…');
    expect(notify).not.toHaveBeenCalled();
    expect(refresh).toHaveBeenCalled();
  });

  it('does not ask twice while one is running', async () => {
    const { state, compactSession } = setup();
    state.applyStatus({ state: 'running', reason: 'manual' });

    expect(await state.request()).toBe(true);
    expect(compactSession).not.toHaveBeenCalled();
  });

  it('joins a compaction another tab started (409 compacting) without an error', async () => {
    const { state, notify } = setup({
      compactSession: vi.fn(async () => reply(409, { error: 'compacting', reason: 'compacting' })),
    });

    expect(await state.request()).toBe(true);
    expect(notify).not.toHaveBeenCalled();
  });

  it.each([
    ['running', 'Wait for the current response to finish, then compact.'],
    ['external', 'This session is running in a terminal. Compact it there, or when that run ends.'],
  ])('explains a %s refusal from the server', async (reason, message) => {
    const { state, notify } = setup({
      compactSession: vi.fn(async () => reply(409, { error: 'busy', reason })),
    });

    expect(await state.request()).toBe(false);
    expect(notify).toHaveBeenCalledWith(message);
    expect(state.isCompacting).toBe(false);
  });

  it('reports a request that could not be made', async () => {
    const { state, notify } = setup({
      compactSession: vi.fn(async () => {
        throw new Error('Failed to fetch');
      }),
    });

    expect(await state.request()).toBe(false);
    expect(notify).toHaveBeenCalledWith('Compaction failed: Failed to fetch');
    expect(state.requesting).toBe(false);
  });

  it('reports an error status without a reason', async () => {
    const { state, notify } = setup({
      compactSession: vi.fn(async () => reply(503, { error: 'chat unavailable' })),
    });

    expect(await state.request()).toBe(false);
    expect(notify).toHaveBeenCalledWith('Compaction failed: chat unavailable');
  });

  describe('outcomes from the status poll', () => {
    const done = {
      state: 'done',
      reason: 'manual',
      tokensBefore: 90000,
      estimatedTokensAfter: 20000,
      finishedAt: 1000,
    };

    it('announces the end of a compaction once, in every tab that sees it', () => {
      const { state, notify } = setup();
      state.applyStatus(null);
      state.applyStatus({ state: 'running', reason: 'manual' });
      expect(state.isCompacting).toBe(true);

      state.applyStatus(done);
      state.applyStatus(done);
      state.applyStatus(done);

      expect(state.isCompacting).toBe(false);
      expect(notify).toHaveBeenCalledTimes(1);
      expect(notify).toHaveBeenCalledWith('Context compacted: 90.0k → ~20.0k tokens');
      expect(state.announcement).toBe('Context compacted: 90.0k → ~20.0k tokens');
    });

    it('announces a compaction that started and ended between two polls', () => {
      const { state, notify } = setup();
      state.applyStatus(null);
      state.applyStatus({ ...done, state: 'failed', kind: 'nothing_to_compact' });
      expect(notify).toHaveBeenCalledWith('Nothing to compact yet: this session is too small');
    });

    it('stays quiet about an outcome that was already there when the page opened', () => {
      const { state, notify } = setup();
      state.applyStatus(done);
      state.applyStatus(done);
      expect(notify).not.toHaveBeenCalled();
      expect(state.latest).toEqual(done);
    });

    it('announces the next one after that', () => {
      const { state, notify } = setup();
      state.applyStatus(done);
      state.applyStatus({ state: 'running', reason: 'manual' });
      state.applyStatus({ state: 'cancelled', reason: 'manual', finishedAt: 2000 });
      expect(notify).toHaveBeenCalledTimes(1);
      expect(notify).toHaveBeenCalledWith('Compaction cancelled');
    });

    it('reports a compaction pi ran inside a response, without treating it as a manual one', () => {
      const { state, notify } = setup();
      state.applyStatus(null);
      state.applyStatus({ state: 'running', reason: 'threshold' });
      // The response is what is running: messages steer it as usual.
      expect(state.isCompacting).toBe(false);
      state.applyStatus({ ...done, reason: 'threshold' });
      expect(notify).toHaveBeenCalledTimes(1);
      expect(notify).toHaveBeenCalledWith(
        'pi compacted the context automatically: 90.0k → ~20.0k tokens',
      );
    });

    it('stays quiet when the status goes back to an older outcome', () => {
      const { state, notify } = setup();
      const automatic = { ...done, reason: 'threshold', finishedAt: 2000 };
      state.applyStatus(null);
      state.applyStatus(done);
      state.applyStatus(automatic);
      expect(notify).toHaveBeenCalledTimes(2);

      // The idle worker was reaped, and the automatic outcome went with it:
      // the server only remembers the manual one.
      state.applyStatus(done);
      state.applyStatus(done);
      expect(notify).toHaveBeenCalledTimes(2);

      // The older outcome is not the new mark either.
      state.applyStatus(automatic);
      expect(notify).toHaveBeenCalledTimes(2);

      state.applyStatus({ state: 'cancelled', reason: 'manual', finishedAt: 3000 });
      expect(notify).toHaveBeenCalledTimes(3);
      expect(notify).toHaveBeenLastCalledWith('Compaction cancelled');
    });

    it('says nothing when an automatic compaction is aborted with its response', () => {
      const { state, notify } = setup();
      state.applyStatus(null);
      state.applyStatus({ state: 'running', reason: 'threshold' });
      state.applyStatus({ state: 'cancelled', reason: 'threshold', finishedAt: 7 });
      expect(notify).not.toHaveBeenCalled();
    });

    it('keeps the last successful compaction apart from a later failed attempt', () => {
      const { state } = setup();
      state.applyStatus(done, done);
      state.applyStatus(
        { state: 'failed', kind: 'already_compacted', reason: 'manual', finishedAt: 2000 },
        done,
      );
      expect(state.latest.state).toBe('failed');
      expect(state.lastCompacted).toEqual(done);
    });

    it('lets the worker going away clear a compaction that was running', () => {
      const { state } = setup();
      state.applyStatus({ state: 'running', reason: 'manual' });
      state.applyStatus(null);
      expect(state.isCompacting).toBe(false);
      expect(state.blockedReason).toBe('');
    });
  });
});
