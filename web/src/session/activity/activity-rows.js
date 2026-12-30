// Turns the entries of the open path into what the activity view shows: entries
// that stay in the chat, and runs of agent work (thoughts and tool calls) that
// become one line each. Pure; the wording is in step-words.js.

import { TERMINAL_CODES } from '../render/entry-format.js';

const QUESTION_TOOLS = new Set(['ask_user_question', 'pi_web_ask_user_question', 'ask_question']);
export const isQuestionTool = (name) => QUESTION_TOOLS.has(name);

export const PREVIEW_TOOL = 'pi_web_show_preview';

const ABORTED = /(^|\n)(Command|Operation) aborted\.?\s*$/;

export function resultText(result) {
  if (!Array.isArray(result?.content)) return '';
  return result.content
    .filter((block) => block?.type === 'text')
    .map((block) => String(block.text ?? ''))
    .join('\n')
    .replace(TERMINAL_CODES, '');
}

const resultKey = (entryId, callId) => `${entryId}\n${callId}`;

/** Result entries by the message and id of their call: some models use an id again in a later message. */
export function indexToolResults(entries) {
  const results = new Map();
  const askedIn = new Map();
  for (const entry of entries) {
    if (entry?.type !== 'message') continue;
    const { role, content, toolCallId } = entry.message || {};
    if (role === 'assistant' && Array.isArray(content)) {
      for (const block of content) if (block?.type === 'toolCall') askedIn.set(block.id, entry.id);
    } else if (role === 'toolResult' && askedIn.has(toolCallId)) {
      results.set(resultKey(askedIn.get(toolCallId), toolCallId), entry);
    }
  }
  return results;
}

const isVisibleBlock = (block) =>
  (block?.type === 'text' && block.text?.trim()) ||
  (block?.type === 'toolCall' && isQuestionTool(block.name));

function isVisibleEntry(entry) {
  switch (entry?.type) {
    case 'message':
      return entry.message?.role === 'user' || entry.message?.role === 'bashExecution';
    case 'model_change':
      return !entry.implicit;
    case 'custom_message':
      return Boolean(entry.display);
    default:
      return entry?.type === 'compaction' || entry?.type === 'branch_summary';
  }
}

const time = (value) => {
  const ms = typeof value === 'number' ? value : Date.parse(value);
  return Number.isFinite(ms) ? ms : undefined;
};

const span = (from, to) => (from !== undefined && to >= from ? to - from : undefined);

function callStep(entry, call, resultEntry, isOnlyCall) {
  const result = resultEntry?.message;
  const startedAt = time(entry.timestamp);
  const endedAt = time(result?.timestamp);
  let status = 'open';
  if (result) status = 'done';
  if (result?.isError) status = ABORTED.test(resultText(result)) ? 'cancelled' : 'failed';
  if (!result && entry.message.stopReason === 'aborted') status = 'cancelled';
  if (!result && entry.message.stopReason === 'error') status = 'interrupted';
  return {
    id: `call:${call.id}`,
    kind: 'call',
    entryId: entry.id,
    resultEntryId: resultEntry?.id,
    call,
    result,
    status,
    startedAt,
    endedAt,
    // pi writes the message when its calls start, so older files, which have no
    // durationMs, give the time of a call that ran alone. Calls that ran together
    // may have waited for each other.
    durationMs: result?.durationMs ?? (isOnlyCall ? span(startedAt, endedAt) : undefined),
  };
}

function assistantRows(entry, results, addStep, addEntry) {
  const { content, stopReason, timestamp } = entry.message;
  const blocks = Array.isArray(content) ? content : [];
  const callCount = blocks.filter((block) => block?.type === 'toolCall').length;
  const hasText = blocks.some((block) => block?.type === 'text' && block.text?.trim());
  let shown = false;
  blocks.forEach((block, index) => {
    if (isVisibleBlock(block)) {
      if (!shown) addEntry(entry);
      shown = true;
    } else if (block?.type === 'thinking' && block.thinking?.trim()) {
      addStep({
        id: `thought:${entry.id}:${index}`,
        kind: 'thought',
        entryId: entry.id,
        text: block.thinking,
        status: 'done',
        startedAt: time(timestamp),
        // The file has one time for the whole message, so where a thought ended
        // is not known once text follows.
        endedAt: hasText ? undefined : time(entry.timestamp),
      });
    } else if (block?.type === 'toolCall') {
      addStep(callStep(entry, block, results.get(resultKey(entry.id, block.id)), callCount === 1));
    }
  });
  if (!shown && (stopReason === 'aborted' || stopReason === 'error')) addEntry(entry);
}

// A call without a result is 'interrupted' only when something shows that its run
// ended. That no run is known is no proof: another pi-web, or a pi without the
// pi-web extension, may be working on it.
function openStatus({ isNewest, runState, statusBefore }) {
  if (!isNewest || statusBefore === 'interrupted') return 'interrupted';
  if (runState === 'running') return 'running';
  const wasRunning = statusBefore === 'running' || statusBefore === 'waiting';
  if (wasRunning && runState === 'ended') return 'interrupted';
  if (wasRunning && runState === 'unknown') return 'waiting';
  return 'unknown';
}

// Only calls of the newest message can still run, also when a question or a model
// change follows them in the chat.
function finishRun(steps, { isLast, newestMessageId, runState, statusBefore }) {
  const finished = steps.map((step) => {
    if (step.status !== 'open') return step;
    const status = openStatus({
      isNewest: step.entryId === newestMessageId,
      runState,
      statusBefore: statusBefore.get(step.id),
    });
    return { ...step, status };
  });
  const ends = finished.map((step) => step.endedAt).filter((end) => end !== undefined);
  const { startedAt } = finished[0];
  return {
    kind: 'activity',
    id: finished[0].id,
    steps: finished,
    live: (isLast && runState === 'running') || finished.some(({ status }) => status === 'running'),
    startedAt,
    durationMs: ends.length ? span(startedAt, Math.max(...ends)) : undefined,
  };
}

/**
 * `runState` is about the end of the path: 'running' (the agent works on it),
 * 'ended' (this page saw its run end), 'idle' (no run is known), or 'unknown' (not
 * told yet, or the connection dropped). `previousRows` are
 * the rows shown until now.
 */
export function buildRows(
  path,
  { results = new Map(), runState = 'idle', previousRows = [] } = {},
) {
  const rows = [];
  const statusBefore = new Map(
    previousRows.flatMap((row) => row.steps || []).map((step) => [step.id, step.status]),
  );
  // A user who stops a run during a call leaves an empty aborted message after its
  // results, whatever the calls said about it.
  const stoppedResults = new Set();
  let recentResults = [];
  for (const { id, message } of path) {
    if (message?.role === 'toolResult') recentResults.push(id);
    else if (message) {
      const isEmpty = !message.content?.some?.(
        (block) => block?.type !== 'text' || block.text?.trim(),
      );
      if (message.role === 'assistant' && message.stopReason === 'aborted' && isEmpty)
        recentResults.forEach((resultId) => stoppedResults.add(resultId));
      recentResults = [];
    }
  }
  const newestMessageId = path.findLast((entry) =>
    ['user', 'assistant'].includes(entry?.message?.role),
  )?.id;
  // Apps pi showed since the last message of the user, one button each. They come
  // after pi's answer.
  let previews = new Map();
  const endTurn = () => {
    for (const preview of previews.values()) rows.push(preview);
    previews = new Map();
  };
  const notePreviews = (entry) => {
    for (const block of entry.message.content || []) {
      if (block?.type !== 'toolCall' || block.name !== PREVIEW_TOOL) continue;
      const result = results.get(resultKey(entry.id, block.id))?.message;
      if (!result || result.isError) continue;
      const { port, title = '', path = '/' } = block.arguments || {};
      const id = `preview:${entry.id}:${block.id}`;
      previews.delete(port);
      previews.set(port, { kind: 'preview', id, appPort: port, title, path });
    }
  };
  let steps = [];
  const endRun = (isLast = false) => {
    if (steps.length)
      rows.push(finishRun(steps, { isLast, newestMessageId, runState, statusBefore }));
    steps = [];
  };
  const stepIds = new Set();
  const addStep = (step) => {
    if (step.status === 'failed' && stoppedResults.has(step.resultEntryId))
      step = { ...step, status: 'cancelled' };
    let { id } = step;
    while (stepIds.has(id)) id += `:${step.entryId}`;
    stepIds.add(id);
    steps.push(id === step.id ? step : { ...step, id });
  };
  const addEntry = (entry) => {
    endRun();
    rows.push({ kind: 'entry', id: entry.id, entry });
  };
  for (const entry of path) {
    if (entry?.type === 'message' && entry.message?.role === 'assistant') {
      assistantRows(entry, results, addStep, addEntry);
      notePreviews(entry);
    } else if (isVisibleEntry(entry)) {
      if (entry.message?.role === 'user') {
        endRun();
        endTurn();
      }
      addEntry(entry);
    }
  }
  endRun(true);
  endTurn();
  return rows;
}

const sameStep = (a, b) =>
  a.id === b.id &&
  a.status === b.status &&
  a.text === b.text &&
  a.result === b.result &&
  a.call === b.call;

function sameRow(a, b) {
  if (a?.kind !== b.kind) return false;
  if (a.kind === 'entry') return a.entry === b.entry;
  if (a.kind === 'preview') return a.title === b.title && a.path === b.path;
  return (
    a.live === b.live &&
    a.steps.length === b.steps.length &&
    a.steps.every((step, index) => sameStep(step, b.steps[index]))
  );
}

/** `next`, with every unchanged row of `previous` kept, so that only changed lines render. */
export function keepUnchangedRows(previous, next) {
  const byId = new Map(previous.map((row) => [row.id, row]));
  return next.map((row) => (sameRow(byId.get(row.id), row) ? byId.get(row.id) : row));
}
