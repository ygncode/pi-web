// Numbers and dates of the Insights page, in the language of the page.
import { getJSON } from '../shared/api.js';
import { apiUrl } from '../shared/machine.js';

export const PERIODS = [
  { days: 7, label: 'insights.days7' },
  { days: 30, label: 'insights.days30' },
  { days: 90, label: 'insights.days90' },
  { days: 0, label: 'insights.allTime' },
];

export function fetchInsights(days, machineId) {
  const { timeZone } = Intl.DateTimeFormat().resolvedOptions();
  return getJSON(
    apiUrl(`/api/insights?${new URLSearchParams({ days, tz: timeZone || '' })}`, machineId),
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
