import { describe, expect, it } from 'vitest';
import {
  GREETINGS_ENABLED_KEY,
  GREETING_SEEN_KEY,
  greetingFor,
  pendingGreeting,
} from './seasonal-greeting.js';

const at = (iso) => new Date(iso);

describe('greetingFor', () => {
  it.each([
    ['2027-01-01T00:00:00', 'new-year-2027'],
    ['2027-01-02T12:00:00', 'new-year-2027'],
    ['2027-01-03T23:59:59', 'new-year-2027'],
    ['2028-01-01T09:00:00', 'new-year-2028'],
  ])('greets on %s', (iso, id) => {
    expect(greetingFor(at(iso))).toEqual({
      name: 'new-year',
      year: Number(id.slice(-4)),
      id,
    });
  });

  it.each(['2026-12-31T23:59:59', '2027-01-04T00:00:00', '2027-06-15T12:00:00'])(
    'does not greet on %s',
    (iso) => {
      expect(greetingFor(at(iso))).toBeNull();
    },
  );
});

describe('pendingGreeting', () => {
  const newYear = at('2027-01-01T10:00:00');

  it('is pending the first time, with greetings left on by default', () => {
    expect(pendingGreeting({}, newYear)?.id).toBe('new-year-2027');
    expect(pendingGreeting({ [GREETINGS_ENABLED_KEY]: 'true' }, newYear)?.id).toBe('new-year-2027');
  });

  it('is not pending once seen', () => {
    expect(pendingGreeting({ [GREETING_SEEN_KEY]: 'new-year-2027' }, newYear)).toBeNull();
  });

  it('is pending again the next year', () => {
    const settings = { [GREETING_SEEN_KEY]: 'new-year-2027' };
    expect(pendingGreeting(settings, at('2028-01-01T10:00:00'))?.id).toBe('new-year-2028');
  });

  it('is not pending when greetings are turned off', () => {
    expect(pendingGreeting({ [GREETINGS_ENABLED_KEY]: 'false' }, newYear)).toBeNull();
  });

  it('is not pending out of season', () => {
    expect(pendingGreeting({}, at('2027-03-01T10:00:00'))).toBeNull();
  });

  // Without the server's answer nobody knows whether it was already shown.
  it('is not pending when settings could not be loaded', () => {
    expect(pendingGreeting(null, newYear)).toBeNull();
  });
});
