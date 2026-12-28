// The words and icons of the activity view, per tool. A tool without an entry
// here gets the generic wording.

import {
  FilePlus,
  FileText,
  FolderOpen,
  Pencil,
  Search,
  Sparkles,
  Terminal,
  Wrench,
} from '../../shared/icons.js';
import { t } from '../../shared/i18n.js';
import { shortenPath } from '../render/session-format.js';
import { resultText } from './activity-rows.js';
import { stepImages } from './step-sections.js';

const OBJECT_MARK = '\uE000';

/** A translated title around its object, which the UI sets in its own style. */
function title(key, object) {
  if (!object) return { before: t(`${key}Nothing`), object: '', after: '' };
  const [before, after = ''] = t(key, { object: OBJECT_MARK }).split(OBJECT_MARK);
  return { before, object, after };
}

const counted = (key, count, params) =>
  capitalizable(`${key}${count === 1 ? 'One' : 'Many'}`, { count, ...params });

// Phrases are lowercase in the locale files; the first of a line gets a capital,
// unless it starts with a value such as a tool's name.
function capitalizable(key, params) {
  const text = t(key, params);
  return { text, startsWithValue: t(key).startsWith('{') };
}

const lines = (text) =>
  String(text || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
const firstLine = (text) => lines(text)[0] || '';

const text = (value) => (typeof value === 'string' ? value : '');
const pathOf = ({ call }) => text(call.arguments?.path) || text(call.arguments?.file_path);
const nameOf = (step) => pathOf(step).split(/[\\/]/).filter(Boolean).pop() || '';
const commandOf = ({ call }) => firstLine(text(call.arguments?.command));

const SEARCH_COMMAND = /^(git\s+grep|rg|grep|egrep|fgrep|find|fd|ag|ack)\s/;
const FIND_THAT_ACTS = /^(find|fd)\s.*\s(-delete|-exec\w*|-ok\w*|-x|-X)\b/;
const isSearch = (step) =>
  SEARCH_COMMAND.test(commandOf(step)) && !FIND_THAT_ACTS.test(commandOf(step));

const EXIT_CODE = /(?:^|\n)Command exited with code (\d+)\s*$/;
const STATUS_LINE = /^Command (exited with code|timed out after|aborted)\b/;
const TIMED_OUT = /(?:^|\n)Command timed out after [^\n]*$/;

function distinctFiles(steps) {
  const paths = new Set();
  let unnamed = 0;
  for (const step of steps) {
    if (pathOf(step)) paths.add(pathOf(step));
    else unnamed += 1;
  }
  return paths.size + unnamed;
}

const fileTool = (icon, running, done, summary) => ({
  icon: () => icon,
  running: (step) => title(running, nameOf(step)),
  done: (step) => title(done, nameOf(step)),
  preview: (step) => shortenPath(pathOf(step)),
  summary: (steps) => counted(summary, distinctFiles(steps)),
});

// pi reads from line 1 when the offset is 0.
function lineRange(args) {
  const { offset, limit } = args || {};
  const from = offset > 0 ? offset : 1;
  if (Number.isFinite(limit)) return `:${from}-${from + limit - 1}`;
  return from > 1 ? `:${from}` : '';
}

const searchTool = {
  icon: () => Search,
  running: ({ call }) => title('activity.searching', text(call.arguments?.pattern)),
  done: ({ call }) => title('activity.searched', text(call.arguments?.pattern)),
  preview: (step) => firstLine(resultText(step.result)),
  summary: (steps) => counted('activity.searches', steps.length),
};

const shellTool = {
  icon: (step) => (isSearch(step) ? Search : Terminal),
  running: (step) =>
    title(isSearch(step) ? 'activity.searching' : 'activity.running', commandOf(step)),
  done: (step) => title(isSearch(step) ? 'activity.searched' : 'activity.ran', commandOf(step)),
  preview: (step) => lines(resultText(step.result)).pop() || '',
  failure: (step) => {
    const output = resultText(step.result);
    const [, code] = output.match(EXIT_CODE) || [];
    if (code) return t('activity.exitCode', { code });
    return TIMED_OUT.test(output) ? t('activity.timedOut') : '';
  },
  summary: (steps) => counted('activity.commands', steps.length),
};

const SHELL_TOOLS = new Set(['bash', 'powershell']);

const TOOLS = {
  bash: shellTool,
  powershell: shellTool,
  read: {
    ...fileTool(FileText, 'activity.reading', 'activity.read', 'activity.filesRead'),
    preview: (step) => shortenPath(pathOf(step)) + lineRange(step.call.arguments),
  },
  edit: fileTool(Pencil, 'activity.editing', 'activity.edited', 'activity.filesEdited'),
  write: fileTool(FilePlus, 'activity.writing', 'activity.wrote', 'activity.filesWritten'),
  ls: fileTool(FolderOpen, 'activity.listing', 'activity.listed', 'activity.foldersListed'),
  grep: searchTool,
  find: searchTool,
};

const genericTool = {
  icon: () => Wrench,
  running: ({ call }) => title('activity.using', call.name),
  done: ({ call }) => title('activity.used', call.name),
  preview: (step) => firstLine(resultText(step.result)),
  summary: (steps) => counted('activity.toolUses', steps.length, { tool: steps[0].call.name }),
};

const toolOf = (name) => (Object.hasOwn(TOOLS, name) ? TOOLS[name] : genericTool);
const isOver = (step) => step.status !== 'running' && step.status !== 'waiting';

export const stepIcon = (step) =>
  step.kind === 'thought' ? Sparkles : toolOf(step.call.name).icon(step);

/** The icon of a run is that of its first phrase, which counts searches as commands. */
export function runIcon({ steps }) {
  const first = steps.find((step) => step.kind === 'call') || steps[0];
  return SHELL_TOOLS.has(first.call?.name) ? Terminal : stepIcon(first);
}

export function stepTitle(step) {
  if (step.kind === 'thought') return { before: t('activity.thought'), object: '', after: '' };
  const tool = toolOf(step.call.name);
  return isOver(step) ? tool.done(step) : tool.running(step);
}

export function stepPreview(step) {
  if (step.kind === 'thought') return firstLine(step.text).replace(/\*\*|^#+\s*/g, '');
  if (step.status === 'failed' || step.status === 'cancelled')
    return lines(resultText(step.result)).find((line) => !STATUS_LINE.test(line)) || '';
  return toolOf(step.call.name).preview(step);
}

/** How a step without success ended, as far as known; '' for any other. */
export function stepFailure(step) {
  if (step.status === 'unknown') return t('activity.noResult');
  if (step.status === 'cancelled') return t('activity.cancelled');
  if (step.status === 'interrupted') return t('activity.interrupted');
  if (step.status !== 'failed') return '';
  return toolOf(step.call.name).failure?.(step) || t('activity.failed');
}

const capitalize = ({ text: phrase, startsWithValue }) =>
  startsWithValue ? phrase : phrase.charAt(0).toLocaleUpperCase() + phrase.slice(1);

/** A finished run in words: { work, steps, failed }, each '' when there is nothing to say. */
export function runSummary({ steps }) {
  const calls = steps.filter((step) => step.kind === 'call');
  const failed = calls.filter(
    ({ status }) => status === 'failed' || status === 'interrupted',
  ).length;
  const byTool = new Map();
  for (const step of calls)
    byTool.set(step.call.name, [...(byTool.get(step.call.name) || []), step]);
  const phrases = [...byTool].map(([name, uses]) => toolOf(name).summary(uses));
  const work = phrases.length
    ? phrases
        .slice(1)
        .reduce(
          (joined, phrase) => t('activity.join', { first: joined, next: phrase.text }),
          capitalize(phrases[0]),
        )
    : t('activity.thought');
  return {
    work,
    // "Thought · 1 step" says the same thing twice.
    steps: !calls.length && steps.length === 1 ? '' : counted('activity.steps', steps.length).text,
    failed: failed ? counted('activity.failures', failed).text : '',
  };
}

/** How many images the results of these steps have, in words; '' without any. */
export function imagesText(steps) {
  const count = steps.flatMap(stepImages).length;
  return count ? counted('activity.images', count).text : '';
}

/** The call a run is at, or was at when last heard of; undefined between two calls. */
export const currentStep = ({ steps }) =>
  steps.find((step) => step.kind === 'call' && !isOver(step));

export function formatDuration(ms) {
  if (ms < 1000) return t('activity.milliseconds', { count: Math.round(ms) });
  if (ms < 9950) return t('activity.seconds', { count: (ms / 1000).toFixed(1).replace('.0', '') });
  return formatElapsed(ms);
}

export function formatElapsed(ms) {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(seconds / 60);
  if (minutes >= 60)
    return t('activity.hours', { hours: Math.floor(minutes / 60), minutes: minutes % 60 });
  if (minutes) return t('activity.minutes', { minutes, seconds: seconds % 60 });
  return t('activity.seconds', { count: seconds });
}
