import { registerCustomLocales } from '../shared/i18n.js';
import { describe, expect, it } from 'vitest';
import {
  dateBucketFor,
  formatRelativeTime,
  groupSessionsByDate,
  normalizeSession,
  sessionModelLabel,
} from './sessions.js';

describe('index sessions helpers', () => {
  it('normalizes Go and JS-shaped sessions', () => {
    expect(
      normalizeSession({ ID: 'a', Project: '/repo', ModelProvider: 'p', Model: 'm' }),
    ).toMatchObject({
      id: 'a',
      project: '/repo',
      modelProvider: 'p',
      model: 'm',
      chatAvailable: true,
    });
  });

  it('calls a session that has only the name of its file a new one', () => {
    const id = '2027-01-01T14-09-10.399Z_f13469e5.jsonl';
    expect(normalizeSession({ id, name: id }).name).toBe('New session');
    expect(normalizeSession({ id }).name).toBe('New session');
    expect(normalizeSession({ id, name: 'Fix bug' }).name).toBe('Fix bug');
  });

  it('formats relative times', () => {
    expect(formatRelativeTime('2024-01-01T00:00:00Z', Date.parse('2024-01-01T00:02:00Z'))).toBe(
      '2 minutes ago',
    );
    expect(formatRelativeTime('not a date')).toBe('');
  });

  it.each([
    ['de', 'vor 2 Minuten', 'jetzt'],
    ['my-own!', '2 minutes ago', 'now'],
  ])('formats relative times in the language of the page: %s', (locale, past, present) => {
    const at = Date.parse('2024-01-01T00:02:00Z');
    registerCustomLocales([{ code: 'my-own!', strings: {} }]);
    localStorage.setItem('pi-web:v1:locale', locale);
    try {
      expect(formatRelativeTime('2024-01-01T00:00:00Z', at)).toBe(past);
      expect(formatRelativeTime('2024-01-01T00:01:40Z', at)).toBe(present);
    } finally {
      localStorage.removeItem('pi-web:v1:locale');
    }
  });

  it('builds model labels', () => {
    const session = {
      name: 'Fix bug',
      project: '/repo',
      modelProvider: 'openai',
      model: 'gpt',
      sessionUUID: 'uuid',
    };
    expect(sessionModelLabel(session)).toBe('openai/gpt');
  });

  it('buckets timestamps by recency relative to now', () => {
    const now = Date.parse('2024-03-15T12:00:00Z');
    const day = 86400000;
    expect(dateBucketFor(now, now)).toBe('today');
    expect(dateBucketFor(now - day, now)).toBe('yesterday');
    expect(dateBucketFor(now - 4 * day, now)).toBe('previous7days');
    expect(dateBucketFor(now - 20 * day, now)).toBe('previous30days');
    expect(dateBucketFor(now - 200 * day, now)).toBe('older');
    expect(dateBucketFor(Number.NEGATIVE_INFINITY, now)).toBe('older');
  });

  it('groups the timeline into ordered date buckets, newest first, across projects', () => {
    const now = Date.parse('2024-03-15T12:00:00Z');
    const day = 86400000;
    const groups = groupSessionsByDate(
      [
        { id: 'old', project: 'a', lastActivity: new Date(now - 100 * day).toISOString() },
        { id: 'today-a', project: 'a', lastActivity: new Date(now - 3600000).toISOString() },
        { id: 'today-b', project: 'b', lastActivity: new Date(now - 7200000).toISOString() },
        { id: 'yesterday', project: 'a', lastActivity: new Date(now - day).toISOString() },
      ],
      now,
    );
    expect(groups.map((g) => g.bucket)).toEqual(['today', 'yesterday', 'older']);
    expect(groups[0].sessions.map((s) => s.id)).toEqual(['today-a', 'today-b']);
  });
});
