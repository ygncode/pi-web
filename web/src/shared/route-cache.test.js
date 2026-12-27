import { afterEach, describe, expect, it } from 'vitest';
import {
  readRouteCache,
  forgetMachineSessionCache,
  readSessionCache,
  resetRouteCacheForTests,
  writeRouteCache,
  writeSessionCache,
} from './route-cache.js';

afterEach(() => resetRouteCacheForTests());

describe('route-cache', () => {
  it('returns what was written and undefined for unknown keys', () => {
    expect(readRouteCache('sessions')).toBeUndefined();
    writeRouteCache('sessions', { total: 2 });
    expect(readRouteCache('sessions')).toEqual({ total: 2 });
    writeRouteCache('sessions', { total: 3 });
    expect(readRouteCache('sessions')).toEqual({ total: 3 });
  });

  it('keeps only the most recently used session payloads', () => {
    for (let i = 0; i < 12; i += 1) writeSessionCache('', `s${i}`, { i });
    // Reading s0 makes it the most recent, so s1 is evicted next.
    expect(readSessionCache('', 's0')).toEqual({ i: 0 });
    writeSessionCache('', 's12', { i: 12 });
    expect(readSessionCache('', 's1')).toBeUndefined();
    expect(readSessionCache('', 's0')).toEqual({ i: 0 });
    expect(readSessionCache('', 's12')).toEqual({ i: 12 });
  });

  it('clears everything on reset', () => {
    writeRouteCache('settings', {});
    writeSessionCache('', 's', {});
    resetRouteCacheForTests();
    expect(readRouteCache('settings')).toBeUndefined();
    expect(readSessionCache('', 's')).toBeUndefined();
  });

  it('keeps the same session id on two machines apart', () => {
    writeSessionCache('', 's', 'hub');
    writeSessionCache('pirc', 's', 'pirc');
    writeSessionCache('pirc2', 's', 'pirc2');
    expect(readSessionCache('', 's')).toBe('hub');
    forgetMachineSessionCache('pirc');
    expect(readSessionCache('pirc', 's')).toBeUndefined();
    expect(readSessionCache('pirc2', 's')).toBe('pirc2');
  });
});
