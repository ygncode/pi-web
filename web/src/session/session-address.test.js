import { afterEach, expect, it } from 'vitest';
import { addressNamesSession } from './session-address.js';

afterEach(() => window.history.replaceState({}, '', '/'));

it.each([
  ['/session?id=s1', '', true],
  ['/session?id=s1&leafId=x', '', true],
  ['/m/pirc/session?id=s1', 'pirc', true],
  ['/m/pirc/session?id=s1', '', false],
  ['/session?id=s1', 'pirc', false],
  ['/session?id=s2', '', false],
  ['/settings?id=s1', '', false],
])('%s seen from machine "%s": %s', (address, machineId, expected) => {
  window.history.replaceState({}, '', address);
  expect(addressNamesSession({ sessionId: 's1', machineId })).toBe(expected);
});
