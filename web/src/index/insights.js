// Numbers and dates of the Insights page, in the language of the page.
import { parseJSONResponse } from '../shared/api.js';
import { apiUrl } from '../shared/machine.js';

export const PERIODS = [
  { days: 7, label: 'insights.days7' },
  { days: 30, label: 'insights.days30' },
  { days: 90, label: 'insights.days90' },
  { days: 0, label: 'insights.allTime' },
];

// The first look of a computer reads all its sessions.
const ANSWER_MS = 90_000;

// What this computer adds up, or only the totals of another one. An error has
// `isOutdated` when pi-web there does not know the question.
export async function fetchInsights(days, machineId) {
  const { timeZone } = Intl.DateTimeFormat().resolvedOptions();
  const path = machineId ? '/api/insights/totals' : '/api/insights';
  const query = new URLSearchParams({ days, tz: timeZone || '' });
  const response = await fetch(apiUrl(`${path}?${query}`, machineId), {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout?.(ANSWER_MS),
  });
  try {
    const answer = await parseJSONResponse(response);
    if (!isAnswer(answer, days)) throw new Error('unexpected answer');
    return answer;
  } catch (err) {
    err.isOutdated = [403, 404].includes(response.status) && err.code !== 'machine_unknown';
    throw err;
  }
}

const UNITS = ['day', 'week', 'month'];
const USE = ['sessions', 'input', 'output', 'cacheRead', 'cacheWrite', 'cost', 'workSeconds'];

const isUse = (use) => USE.every((field) => Number.isFinite(use?.[field]));
const isList = (list, isItem) => Array.isArray(list) && list.every(isItem);
const isPeriods = (list) =>
  isList(
    list,
    (period) =>
      isUse(period) && /^\d{4}-\d\d-\d\d$/.test(period.start) && !isNaN(Date.parse(period.start)),
  ) && list.length > 0;

// Another computer can run any version of pi-web. One odd answer must not take away what
// the others said, so everything that is added up is looked at first.
function isAnswer(answer, days) {
  const unit = UNITS.indexOf(answer?.unit);
  // Only "all time" can have bars of another length on another computer.
  const longerUnits = days === 0 ? UNITS.slice(unit + 1) : [];
  return (
    (days === 0 ? unit >= 0 : answer?.unit === (days > 32 ? 'week' : 'day')) &&
    isUse(answer.totals) &&
    isPeriods(answer.periods) &&
    longerUnits.every((longer) => isPeriods(answer.coarser?.[longer])) &&
    isList(
      answer.models,
      (row) => isUse(row) && typeof row.provider === 'string' && typeof row.model === 'string',
    ) &&
    isList(answer.hours, (hours) => isList(hours, Number.isFinite) && hours.length === 24) &&
    answer.hours.length === 7 &&
    Number.isFinite(answer.unreadable)
  );
}

// A language the user added can have a code that Intl refuses.
function locale() {
  try {
    return Intl.getCanonicalLocales(document.documentElement.lang)[0];
  } catch {
    return undefined;
  }
}

const number = (value, options) => new Intl.NumberFormat(locale(), options).format(value);

const compact = (value) => number(value, { notation: 'compact', maximumFractionDigits: 1 });

function formatCost(value) {
  const dollars = { style: 'currency', currency: 'USD', currencyDisplay: 'narrowSymbol' };
  if (value >= 10_000) {
    return number(value, { ...dollars, notation: 'compact', maximumFractionDigits: 1 });
  }
  return number(value, { ...dollars, maximumFractionDigits: value >= 100 ? 0 : 2 });
}

function formatTime(seconds) {
  const unit = seconds >= 3600 ? 'hour' : 'minute';
  const value = seconds / (unit === 'hour' ? 3600 : 60);
  return number(value, { style: 'unit', unit, maximumFractionDigits: value < 10 ? 1 : 0 });
}

const tokensOf = ({ input, output, cacheRead, cacheWrite }) =>
  input + output + cacheRead + cacheWrite;

// What the page can show: one of these is chosen, and every part follows it.
export const FIGURES = [
  { id: 'tokens', label: 'insights.tokens', valueOf: tokensOf, format: compact },
  { id: 'cost', label: 'insights.cost', valueOf: ({ cost }) => cost, format: formatCost },
  {
    id: 'time',
    label: 'insights.time',
    valueOf: ({ workSeconds }) => workSeconds,
    format: formatTime,
  },
  {
    id: 'sessions',
    label: 'insights.sessions',
    valueOf: ({ sessions }) => sessions,
    format: (value) => number(value),
  },
];

export const TOKEN_KINDS = [
  { id: 'input', label: 'insights.tokensInput' },
  { id: 'output', label: 'insights.tokensOutput' },
  { id: 'cacheRead', label: 'insights.tokensCacheRead' },
  { id: 'cacheWrite', label: 'insights.tokensCacheWrite' },
].map((kind) => ({ ...kind, format: compact }));

export function formatDate(day, unit) {
  const options =
    unit === 'month' ? { month: 'short', year: 'numeric' } : { day: 'numeric', month: 'short' };
  return new Intl.DateTimeFormat(locale(), { ...options, timeZone: 'UTC' }).format(new Date(day));
}

// 1 January 2024 was a Monday, the first day in the answer of the server.
export function formatWeekday(weekday, style = 'short') {
  return new Intl.DateTimeFormat(locale(), { weekday: style, timeZone: 'UTC' }).format(
    Date.UTC(2024, 0, 1 + weekday),
  );
}

export function formatHour(hour) {
  return new Intl.DateTimeFormat(locale(), { hour: 'numeric', timeZone: 'UTC' }).format(
    Date.UTC(2024, 0, 1, hour),
  );
}

// The rows with the most, and what the others add up to.
export function largestRows(rows, valueOf, count) {
  const sorted = rows
    .map((row) => ({ row, value: valueOf(row) }))
    .filter(({ value }) => value > 0)
    .sort((a, b) => b.value - a.value);
  const others = sorted.length > count + 1 ? sorted.slice(count) : [];
  return {
    shown: others.length ? sorted.slice(0, count) : sorted,
    othersCount: others.length,
    othersValue: others.reduce((sum, { value }) => sum + value, 0),
  };
}

function addUse(sum, use) {
  for (const field of USE) sum[field] = (sum[field] || 0) + use[field];
  return sum;
}

function addRows(lists, keyOf) {
  const rows = new Map();
  for (const row of lists.flat()) {
    const known = rows.get(keyOf(row));
    if (known) addUse(known, row);
    else rows.set(keyOf(row), { ...row });
  }
  return [...rows.values()];
}

// What several computers answered, as one answer. It has no projects and sessions.
export function addComputers(answers) {
  // "All time" has longer bars on a computer that was used for longer.
  const unit = UNITS[Math.max(...answers.map((answer) => UNITS.indexOf(answer.unit)))];
  const periodsOf = (answer) => (answer.unit === unit ? answer.periods : answer.coarser[unit]);
  return {
    totals: answers.reduce((sum, { totals }) => addUse(sum, totals), {}),
    unit,
    periods: addRows(answers.map(periodsOf), ({ start }) => start).sort((a, b) =>
      a.start < b.start ? -1 : 1,
    ),
    models: addRows(
      answers.map(({ models }) => models),
      ({ provider, model }) => JSON.stringify([provider, model]),
    ),
    hours: answers[0].hours.map((hours, weekday) =>
      hours.map((_, hour) => answers.reduce((sum, answer) => sum + answer.hours[weekday][hour], 0)),
    ),
    unreadable: answers.reduce((sum, { unreadable }) => sum + unreadable, 0),
  };
}
