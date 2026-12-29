import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

let stored;

beforeEach(() => {
  vi.resetModules();
  const answer = (request) => queueMicrotask(() => request.onsuccess());
  vi.stubGlobal('indexedDB', {
    open: () => {
      const get = () => {
        const request = { result: stored };
        answer(request);
        return request;
      };
      const opening = { result: { transaction: () => ({ objectStore: () => ({ get }) }) } };
      answer(opening);
      return opening;
    },
  });
});

afterEach(() => vi.unstubAllGlobals());

describe('readLastSession', () => {
  it.each([
    [{ machineId: '', sessionId: 'a.jsonl' }, true],
    [{ machineId: 'pirc', sessionId: 'a.jsonl' }, true],
    [{ sessionId: 'a.jsonl' }, false],
    [{ machineId: '' }, false],
    [{ machineId: null, sessionId: 'a.jsonl' }, false],
    [{ machineId: '', sessionId: 7 }, false],
    ['a.jsonl', false],
    [undefined, false],
  ])('reads %j', async (entry, isValid) => {
    stored = entry;
    const { readLastSession } = await import('./last-session.js');
    expect(await readLastSession()).toEqual(isValid ? entry : null);
  });
});
