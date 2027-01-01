import { afterEach, describe, expect, it } from 'vitest';
import {
  FIGURES,
  addComputers,
  formatDate,
  formatHour,
  formatWeekday,
  largestRows,
} from './insights.js';

const format = (id, value) => FIGURES.find((figure) => figure.id === id).format(value);

afterEach(() => {
  document.documentElement.lang = '';
});

describe('insights numbers', () => {
  it.each([
    ['tokens', 15_829_927_348, '15.8B'],
    ['tokens', 0, '0'],
    ['cost', 0.056, '$0.06'],
    ['cost', 32.2, '$32.20'],
    ['cost', 7596.4, '$7,596'],
    ['cost', 12_345, '$12.3K'],
    ['time', 90, '1.5 min'],
    ['time', 3600 * 20.4, '20 hr'],
    ['sessions', 1633, '1,633'],
  ])('writes %s %d as %s', (id, value, text) => {
    document.documentElement.lang = 'en';
    expect(format(id, value)).toBe(text);
  });

  it('writes dates and hours in the language of the page', () => {
    document.documentElement.lang = 'de';
    expect(formatDate('2026-05-04', 'day')).toBe('4. Mai');
    expect(formatDate('2026-05-01', 'month')).toBe('Mai 2026');
    expect(formatWeekday(0)).toBe('Mo');
    expect(formatHour(15)).toBe('15 Uhr');
  });

  it('works with the code of a language the user added', () => {
    document.documentElement.lang = 'my own';
    expect(format('tokens', 5)).toBe('5');
  });
});

describe('largestRows', () => {
  const rows = (...values) => values.map((value) => ({ value }));
  const valueOf = ({ value }) => value;

  it('sorts, leaves out what was not used and adds up the others', () => {
    const list = largestRows(rows(1, 5, 0, 3, 2), valueOf, 2);
    expect(list.shown.map(({ value }) => value)).toEqual([5, 3]);
    expect(list).toMatchObject({ othersCount: 2, othersValue: 3 });
  });

  it('shows a single other one instead of "1 others"', () => {
    expect(largestRows(rows(1, 2, 3), valueOf, 2)).toMatchObject({ othersCount: 0 });
    expect(largestRows(rows(1, 2, 3), valueOf, 2).shown).toHaveLength(3);
  });
});

describe('addComputers', () => {
  const use = (input) => ({
    sessions: 1,
    input,
    output: 0,
    cacheRead: 0,
    cacheWrite: 0,
    cost: 0.5,
    workSeconds: 10,
  });
  const computer = (unit, periods, more = {}) => ({
    totals: use(5),
    unit,
    periods,
    models: [{ provider: 'p', model: 'm', ...use(5) }],
    hours: [[1, 2]],
    unreadable: 1,
    ...more,
  });

  it('adds days, models and hours, and does not change the answers', () => {
    const answers = [
      computer('day', [{ start: '2026-05-04', ...use(5) }]),
      computer('day', [
        { start: '2026-05-03', ...use(1) },
        { start: '2026-05-04', ...use(7) },
      ]),
    ];
    const before = structuredClone(answers);
    const sum = addComputers(answers);
    expect(sum.periods.map(({ start, input }) => [start, input])).toEqual([
      ['2026-05-03', 1],
      ['2026-05-04', 12],
    ]);
    expect(sum.models).toEqual([{ provider: 'p', model: 'm', ...use(10), ...twice }]);
    expect(sum).toMatchObject({ totals: { input: 10, ...twice }, hours: [[2, 4]], unreadable: 2 });
    expect(answers).toEqual(before);
  });
  const twice = { sessions: 2, cost: 1, workSeconds: 20 };

  it('uses the longest unit that one of them needs', () => {
    const young = computer('day', [{ start: '2026-05-04', ...use(5) }], {
      coarser: { week: [], month: [{ start: '2026-05-01', ...use(5) }] },
    });
    const old = computer('month', [
      { start: '2025-01-01', ...use(3) },
      { start: '2026-05-01', ...use(4) },
    ]);
    expect(addComputers([young, old])).toMatchObject({
      unit: 'month',
      periods: [
        { start: '2025-01-01', input: 3 },
        { start: '2026-05-01', input: 9 },
      ],
    });
  });
});
