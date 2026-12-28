/* global $state, $effect */
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import { flushSync, untrack } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SessionDataModel } from '../../session/data/session-data.svelte.js';
import { ActivityView } from '../../session/activity/activity-view.svelte.js';
import { sessionRuntime } from '../../session/session-runtime.js';
import SessionContent from './SessionContent.svelte';
import StepsPanel from './StepsPanel.svelte';

const START = Date.UTC(2026, 0, 1, 10);
const message = (id, parentId, body, second = 0) => ({
  type: 'message',
  id,
  parentId,
  timestamp: new Date(START + second * 1000).toISOString(),
  message: { timestamp: START + second * 1000, ...body },
});
const call = (id, command) => ({ type: 'toolCall', id, name: 'bash', arguments: { command } });
const asked = message('u', null, { role: 'user', content: 'go' });
const working = message('a', 'u', {
  role: 'assistant',
  content: [{ type: 'thinking', thinking: 'Look first' }, call('c', 'npm test')],
});
const output = '<img src=x onerror=alert(1)>\ndone';
const finished = message(
  'r',
  'a',
  { role: 'toolResult', toolCallId: 'c', content: [{ type: 'text', text: output }] },
  5,
);

function show(entries, runState = 'idle') {
  const model = new SessionDataModel({ header: {}, entries, leafId: entries.at(-1).id });
  const activity = new ActivityView(model);
  activity.setRunState(runState, { isOwnRun: true });
  activity.isNarrow = true;
  sessionRuntime.activity = activity;
  const chat = render(SessionContent, { props: { model, activity } }).container;
  const panel = render(StepsPanel, { props: { activity } }).container;
  const line = () => chat.querySelector('.activity-line');
  return { model, activity, chat, panel, line };
}

beforeEach(() => vi.useFakeTimers({ now: START + 3000 }));
afterEach(() => {
  cleanup();
  sessionRuntime.activity = null;
  vi.useRealTimers();
});

describe('activity view', () => {
  it('shows a live run by its current step, and sums it up when it ends', () => {
    const { model, activity, chat, line } = show([asked, working], 'running');
    expect(line().querySelector('.activity-summary').textContent).toBe('Running npm test');
    expect(line().querySelector('.activity-time').textContent).toBe('3s');
    expect(chat.querySelector('.activity-thought').textContent).toBe('Look first');
    vi.advanceTimersByTime(2000);
    flushSync();
    expect(line().querySelector('.activity-time').textContent).toBe('5s');

    const before = line();
    activity.setRunState('idle');
    model.reconcile([asked, working, finished]);
    flushSync();
    expect(line()).toBe(before);
    expect(line().textContent).toContain('Ran 1 command');
    expect(line().querySelector('.activity-time').textContent).toBe('5s');
    expect(chat.querySelector('.activity-thought')).toBeNull();
  });

  it('calls a step interrupted only once late results had time to arrive', () => {
    const { activity } = show([asked, working], 'running');
    const status = () => activity.rows.at(-1).steps.at(-1).status;
    expect(status()).toBe('running');
    activity.setRunState('idle');
    // Told again, as by the next status poll.
    activity.setRunState('idle');
    expect(status()).toBe('waiting');
    vi.advanceTimersByTime(10_000);
    expect(status()).toBe('interrupted');
  });

  it('does not call a step failed when the run belongs to someone else', () => {
    const { activity, line } = show([asked, working], 'idle');
    expect(line().textContent).not.toContain('failed');
    // After each write, the server takes a run it does not know for running.
    activity.setRunState('running');
    flushSync();
    expect(line().textContent).toContain('Running npm test');
    activity.setRunState('idle');
    vi.advanceTimersByTime(20_000);
    flushSync();
    expect(line().textContent).toContain('Ran 1 command');
    expect(line().textContent).not.toContain('failed');
  });

  it('waits for the reload after a run, also when an effect reports the state', () => {
    const { activity } = show([asked, working], 'running');
    const status = () => activity.rows.at(-1).steps.at(-1).status;
    let state = $state('running');
    const stop = $effect.root(() => {
      $effect(() => {
        const shownState = state;
        untrack(() => activity.setRunState(shownState, { isOwnRun: shownState === 'running' }));
      });
    });
    flushSync();
    state = 'idle';
    flushSync();
    expect(status()).toBe('waiting');
    activity.confirmRunEnd();
    expect(status()).toBe('interrupted');
    stop();
  });

  it('keeps the current step, without a timer, while the state is not known', () => {
    const { activity, line } = show([asked, working], 'running');
    activity.setRunState('unknown');
    flushSync();
    expect(line().querySelector('.activity-summary').textContent).toBe('Running npm test');
    expect(line().querySelector('.activity-time').textContent).toBe('');
    expect(line().querySelector('.activity-spinner')).toBeNull();
  });

  it('is not live while the agent writes an answer', () => {
    const { activity, line } = show([asked, working, finished], 'running');
    activity.hasNewerContent = true;
    flushSync();
    expect(line().textContent).toContain('Ran 1 command');
  });

  it('opens the steps and shows output as text', async () => {
    const { panel, line } = show([asked, working, finished]);
    expect(line().getAttribute('aria-expanded')).toBe('false');
    await fireEvent.click(line());
    expect(line().getAttribute('aria-expanded')).toBe('true');
    const toggle = panel.querySelector('[data-step-id="call:c"] .step-toggle');
    await fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect([...panel.querySelectorAll('.step-code')].at(-1).textContent).toBe(output);
    expect(panel.querySelector('img')).toBeNull();
    await fireEvent.click(line());
    expect(line().getAttribute('aria-expanded')).toBe('false');
  });

  it('marks the line and the step once a result has an image', () => {
    const { model, activity, chat, panel, line } = show([asked, working], 'running');
    activity.reveal('a');
    flushSync();
    expect(chat.querySelector('.activity-images')).toBeNull();
    expect(panel.querySelector('.step-images')).toBeNull();

    const image = { type: 'image', data: 'AAAA', mimeType: 'image/png' };
    const { content } = finished.message;
    const withImage = {
      ...finished,
      message: { ...finished.message, content: [...content, image] },
    };
    model.reconcile([asked, working, withImage]);
    flushSync();
    expect(line().closest('[data-live]')).not.toBeNull();
    expect(line().querySelector('.activity-images').getAttribute('aria-label')).toBe('1 image');
    const marked = [...panel.querySelectorAll('.step-images')];
    expect(marked.map((el) => el.closest('.step').dataset.stepId)).toEqual(['call:c']);
    expect(marked[0].getAttribute('aria-label')).toBe('1 image');
  });

  it('reveals the step an entry holds', () => {
    const { activity, chat, panel } = show([asked, working, finished]);
    expect(activity.lineOf('r')).toBe(chat.querySelector('.activity'));
    expect(activity.isOpen).toBe(false);
    expect(activity.reveal('u')).toBeNull();
    expect(activity.reveal('r')).toBe(chat.querySelector('.activity'));
    flushSync();
    expect(panel.querySelector('[aria-expanded="true"]').textContent).toContain('npm test');
  });

  it('gives way to the entries when it is off', () => {
    const { activity, chat, line } = show([asked, working, finished]);
    activity.enabled = false;
    flushSync();
    expect(line()).toBeNull();
    expect(chat.querySelector('#entry-a .tool-execution')).not.toBeNull();
  });
});
