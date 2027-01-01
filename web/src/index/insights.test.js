import { afterEach, describe, expect, it } from 'vitest';
import { FIGURES, formatDate, formatHour, formatWeekday, largestRows } from './insights.js';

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
