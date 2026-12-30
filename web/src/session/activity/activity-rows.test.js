import { describe, expect, it } from 'vitest';
import { buildRows, indexToolResults, isQuestionTool, keepUnchangedRows } from './activity-rows.js';

const at = (second) => new Date(Date.UTC(2026, 0, 1, 10, 0, second)).toISOString();
const ms = (second) => Date.parse(at(second));
const think = (thinking) => ({ type: 'thinking', thinking });
const say = (text) => ({ type: 'text', text });
const call = (id, name = 'bash', args = { command: 'ls' }) => ({
  type: 'toolCall',
  id,
  name,
  arguments: args,
});
const user = (id) => ({ type: 'message', id, message: { role: 'user', content: 'hi' } });
const assistant = (id, content, { from = 0, to = 1, ...message } = {}) => ({
  type: 'message',
  id,
  timestamp: at(to),
  message: { role: 'assistant', content, timestamp: ms(from), ...message },
});
const result = (id, toolCallId, { text = 'ok', second = 2, ...message } = {}) => ({
  type: 'message',
  id,
  timestamp: at(second),
  message: {
    role: 'toolResult',
    toolCallId,
    content: [say(text)],
    isError: false,
    timestamp: ms(second),
    ...message,
  },
});
const rowsOf = (entries, runState) =>
  buildRows(entries, { results: indexToolResults(entries), runState });
const shape = (rows) =>
  rows.map((row) => (row.kind === 'entry' ? row.id : row.steps.map((step) => step.id)));
const statuses = (rows) => rows.flatMap((row) => (row.steps || []).map((step) => step.status));

describe('grouping', () => {
  it('joins thoughts and calls of several messages into one run', () => {
    const rows = rowsOf([
      user('u'),
      assistant('a', [think('first'), call('1')]),
      result('r1', '1'),
      assistant('b', [call('2'), call('3')]),
      result('r2', '2'),
      result('r3', '3'),
      assistant('c', [say('Done.')]),
    ]);
    expect(shape(rows)).toEqual(['u', ['thought:a:0', 'call:1', 'call:2', 'call:3'], 'c']);
    expect(rows[1].id).toBe('thought:a:0');
  });

  it('starts a new run after text, also inside one message', () => {
    const rows = rowsOf([
      assistant('a', [think('plan'), say('Looking.'), call('1')]),
      result('r1', '1'),
      assistant('b', [say('Now the fix.'), call('2')]),
      result('r2', '2'),
    ]);
    expect(shape(rows)).toEqual([['thought:a:0'], 'a', ['call:1'], 'b', ['call:2']]);
  });

  it('ignores blank text and thoughts, and entries that are never shown', () => {
    const rows = rowsOf([
      assistant('a', [think(' '), say('\n'), call('1')]),
      result('r1', '1'),
      { type: 'thinking_level_change', id: 't' },
      { type: 'model_change', id: 'm', implicit: true },
      { type: 'custom_message', id: 'h', display: false },
      assistant('b', [call('2')]),
      result('r2', '2'),
    ]);
    expect(shape(rows)).toEqual([['call:1', 'call:2']]);
  });

  it.each([
    [{ type: 'compaction', id: 'x' }],
    [{ type: 'model_change', id: 'x' }],
    [{ type: 'branch_summary', id: 'x' }],
    [{ type: 'custom_message', id: 'x', display: true }],
    [{ type: 'message', id: 'x', message: { role: 'bashExecution' } }],
  ])('keeps %o in the chat, between two runs', (entry) => {
    const rows = rowsOf([assistant('a', [call('1')]), entry, assistant('b', [call('2')])]);
    expect(shape(rows)).toEqual([['call:1'], 'x', ['call:2']]);
  });

  it('keeps a question and an error in the chat', () => {
    const rows = rowsOf([
      assistant('a', [think('ask'), call('q', 'ask_user_question', {})]),
      assistant('b', [think('hm')], { stopReason: 'error' }),
    ]);
    expect(shape(rows)).toEqual([['thought:a:0'], 'a', ['thought:b:0'], 'b']);
  });

  it('shows a message with text on both sides of a call once', () => {
    const rows = rowsOf([assistant('a', [say('one'), call('1'), say('two')])]);
    expect(shape(rows)).toEqual(['a', ['call:1']]);
  });
});

it('keeps step ids apart when one message uses an id twice', () => {
  const [run] = rowsOf([assistant('a', [call('x'), call('x'), call('x')])]);
  expect(new Set(run.steps.map((step) => step.id)).size).toBe(3);
});

it.each(['ask_user_question', 'pi_web_ask_user_question', 'ask_question'])(
  'treats %s as a question',
  (name) => expect(isQuestionTool(name)).toBe(true),
);

it('gives a call its own result when a model uses an id again', () => {
  const rows = rowsOf([
    assistant('a', [call('call_0')]),
    result('r1', 'call_0', { text: 'one' }),
    assistant('b', [call('call_0')]),
    result('r2', 'call_0', { text: 'two' }),
  ]);
  expect(rows[0].steps.map((step) => [step.id, step.resultEntryId])).toEqual([
    ['call:call_0', 'r1'],
    ['call:call_0:b', 'r2'],
  ]);
});

describe('status', () => {
  it('tells failed, cancelled and finished calls apart', () => {
    const rows = rowsOf([
      assistant('a', [call('1'), call('2'), call('3')]),
      result('r1', '1'),
      result('r2', '2', { isError: true, text: 'no\n\nCommand exited with code 1' }),
      result('r3', '3', { isError: true, text: 'part\n\nCommand aborted' }),
    ]);
    expect(statuses(rows)).toEqual(['done', 'failed', 'cancelled']);
  });

  it('is running only at the end of the path of a running session', () => {
    const entries = [assistant('a', [call('1')]), user('u'), assistant('b', [call('2')])];
    expect(statuses(rowsOf(entries, 'running'))).toEqual(['interrupted', 'running']);
    expect(statuses(rowsOf(entries, 'unknown'))).toEqual(['interrupted', 'unknown']);
    expect(statuses(rowsOf(entries, 'idle'))).toEqual(['interrupted', 'unknown']);
    expect(rowsOf(entries, 'running').map((row) => row.live)).toEqual([false, undefined, true]);
  });

  it('keeps what was known of a call while the state is not known', () => {
    const entries = [assistant('a', [call('1')])];
    const after = (runState) =>
      statuses(
        buildRows(entries, { runState: 'unknown', previousRows: rowsOf(entries, runState) }),
      );
    expect(after('running')).toEqual(['waiting']);
    expect(after('idle')).toEqual(['unknown']);
    expect(after('unknown')).toEqual(['unknown']);
  });

  it('calls a step interrupted only when its run is known to have ended', () => {
    const entries = [assistant('a', [call('1')])];
    const running = rowsOf(entries, 'running');
    const then = (runState, previousRows) => buildRows(entries, { runState, previousRows });
    expect(statuses(then('idle', running))).toEqual(['unknown']);
    expect(statuses(then('ended', running))).toEqual(['interrupted']);
    // A call that came after the end belongs to a run this page knows nothing of.
    expect(statuses(then('ended', []))).toEqual(['unknown']);
    expect(statuses(then('idle', then('ended', running)))).toEqual(['interrupted']);
    expect(statuses(rowsOf([...entries, user('u')], 'idle'))).toEqual(['interrupted']);
  });

  it('keeps a call running when a question or a model change follows it', () => {
    const question = call('q', 'ask_user_question', {});
    const [first] = rowsOf([assistant('a', [call('1'), question])], 'running');
    expect([first.live, first.steps[0].status]).toEqual([true, 'running']);
    const changed = [assistant('a', [call('1')]), { type: 'model_change', id: 'm' }];
    expect(statuses(rowsOf(changed, 'running'))).toEqual(['running']);
  });

  it('counts a call as cancelled when the user stopped the run during it', () => {
    const entries = [
      assistant('a', [call('1'), call('2')]),
      result('r1', '1'),
      result('r2', '2', { isError: true, text: 'Command exited with code 130' }),
    ];
    const stopped = assistant('b', [], { stopReason: 'aborted' });
    expect(statuses(rowsOf([...entries, stopped]))).toEqual(['done', 'cancelled']);
    // Stopped later, while the model was thinking about the failure.
    const later = assistant('b', [think('Hm')], { stopReason: 'aborted' });
    expect(statuses(rowsOf([...entries, later]))).toEqual(['done', 'failed', 'done']);
  });

  it('counts calls of a message the user stopped as cancelled', () => {
    const rows = rowsOf([assistant('a', [call('1')], { stopReason: 'aborted' })]);
    expect(statuses(rows)).toEqual(['cancelled']);
  });
});

describe('time', () => {
  it('uses the recorded time of a call', () => {
    const rows = rowsOf([assistant('a', [call('1')]), result('r', '1', { durationMs: 41 })]);
    expect(rows[0].steps[0].durationMs).toBe(41);
  });

  it('works it out for a call that ran alone, not for calls that ran together', () => {
    const rows = rowsOf([
      assistant('a', [call('1')], { to: 1 }),
      result('r1', '1', { second: 4 }),
      assistant('b', [call('2'), call('3')], { to: 5 }),
      result('r2', '2', { second: 6 }),
      result('r3', '3', { second: 7 }),
    ]);
    expect(rows[0].steps.map((step) => step.durationMs)).toEqual([3000, undefined, undefined]);
  });

  it('spans a run from its first start to its last end', () => {
    const rows = rowsOf([
      assistant('a', [think('x'), call('1')], { from: 1, to: 3 }),
      result('r1', '1', { second: 9, durationMs: 10 }),
    ]);
    expect(rows[0].durationMs).toBe(8000);
  });

  it('gives no time where the file has none', () => {
    const thoughtBeforeText = rowsOf([assistant('a', [think('x'), say('y')])]);
    expect(thoughtBeforeText[0].durationMs).toBeUndefined();
    const noResult = rowsOf([assistant('a', [call('1')])]);
    expect(noResult[0].durationMs).toBeUndefined();
  });
});

it('keeps the rows that did not change', () => {
  const entries = [assistant('a', [call('1')]), user('u'), assistant('b', [call('2')])];
  const before = rowsOf(entries, 'running');
  const after = keepUnchangedRows(before, rowsOf([...entries, result('r', '2')], 'running'));
  expect(after[0]).toBe(before[0]);
  expect(after[1]).toBe(before[1]);
  expect(after[2]).not.toBe(before[2]);
});

describe('apps that pi showed', () => {
  const show = (id, port, more = {}) => call(id, 'pi_web_show_preview', { port, ...more });
  const buttons = (rows) => rows.filter(({ kind }) => kind === 'preview');

  it('get one button each, after the answer', () => {
    const rows = rowsOf([
      user('u'),
      assistant('a', [show('1', 5173, { title: 'Old' })]),
      result('r1', '1'),
      assistant('b', [show('2', 3000), show('3', 5173, { title: 'Trail app', path: '/trails' })]),
      result('r2', '2'),
      result('r3', '3'),
      assistant('c', [say('Done.')]),
    ]);
    expect(rows.map(({ kind }) => kind)).toEqual([
      'entry',
      'activity',
      'entry',
      'preview',
      'preview',
    ]);
    expect(buttons(rows)).toMatchObject([
      { appPort: 3000, title: '', path: '/' },
      { appPort: 5173, title: 'Trail app', path: '/trails' },
    ]);
  });

  it('stay with their answer when the user goes on', () => {
    const rows = rowsOf([
      user('u'),
      assistant('a', [show('1', 5173)]),
      result('r1', '1'),
      assistant('b', [say('Done.')]),
      user('v'),
    ]);
    expect(rows.map(({ kind, id }) => (kind === 'preview' ? kind : id)).slice(-3)).toEqual([
      'b',
      'preview',
      'v',
    ]);
  });

  it('have no button when it failed or is not done yet', () => {
    const failed = [assistant('a', [show('1', 5173)]), result('r', '1', { isError: true })];
    expect(buttons(rowsOf(failed))).toEqual([]);
    expect(buttons(rowsOf(failed.slice(0, 1)))).toEqual([]);
  });
});
