import { afterEach, describe, expect, it } from 'vitest';
import {
  consumeSessionPrefetch,
  forgetMachinePrefetches,
  prefetchSession,
  resetSessionPrefetch,
} from './session-prefetch.js';

afterEach(() => resetSessionPrefetch());

describe('session-prefetch', () => {
  it('starts an /api/session fetch and lets consume await the same promise', async () => {
    const calls = [];
    const fetchImpl = async (url) => {
      calls.push(url);
      return { ok: true, json: async () => ({ name: 'Prefetched' }) };
    };

    prefetchSession('', 's.jsonl', { fetchImpl });
    const data = await consumeSessionPrefetch('', 's.jsonl');

    expect(calls).toEqual(['/api/session?id=s.jsonl&paginate=1&outline=later&images=later']);
    expect(data).toEqual({ name: 'Prefetched' });
  });

  it('dedupes concurrent prefetches for the same id', () => {
    let calls = 0;
    const fetchImpl = async () => {
      calls++;
      return { ok: true, json: async () => ({}) };
    };
    const first = prefetchSession('', 's.jsonl', { fetchImpl });
    expect(prefetchSession('', 's.jsonl', { fetchImpl })).toBe(first);
    expect(calls).toBe(1);
  });

  it('removes the entry once consumed so the next call goes back to the network', async () => {
    let calls = 0;
    const fetchImpl = async () => {
      calls++;
      return { ok: true, json: async () => ({}) };
    };
    prefetchSession('', 's.jsonl', { fetchImpl });
    await consumeSessionPrefetch('', 's.jsonl');
    expect(consumeSessionPrefetch('', 's.jsonl')).toBe(null);
    expect(calls).toBe(1);
  });

  it('returns null when there is no prefetch for the id', () => {
    expect(consumeSessionPrefetch('', 'nope')).toBe(null);
  });

  it('drops a rejected prefetch so callers fall back to a fresh fetch', async () => {
    const fetchImpl = async () => ({ ok: false, status: 500 });
    prefetchSession('', 's.jsonl', { fetchImpl });
    const promise = consumeSessionPrefetch('', 's.jsonl');
    expect(promise).not.toBe(null);
    await expect(promise).rejects.toThrow();
    // Entry was already removed when consumed; another consume returns null.
    expect(consumeSessionPrefetch('', 's.jsonl')).toBe(null);
  });

  it('keeps the same id on two machines apart', async () => {
    const fetchImpl = async (url) => ({ ok: true, json: async () => ({ url }) });
    prefetchSession('', 's.jsonl', { fetchImpl });
    prefetchSession('pirc', 's.jsonl', { fetchImpl });
    expect(await consumeSessionPrefetch('pirc', 's.jsonl')).toEqual({
      url: '/m/pirc/api/session?id=s.jsonl&paginate=1&outline=later&images=later',
    });
    expect(consumeSessionPrefetch('pirc', 's.jsonl')).toBe(null);
    expect(await consumeSessionPrefetch('', 's.jsonl')).toEqual({
      url: '/api/session?id=s.jsonl&paginate=1&outline=later&images=later',
    });
  });

  it('a late failure leaves a newer request for the same session alone', async () => {
    let fail;
    prefetchSession('', 's', { fetchImpl: () => new Promise((_, reject) => (fail = reject)) });
    const old = consumeSessionPrefetch('', 's');
    prefetchSession('', 's', { fetchImpl: async () => ({ ok: true, json: async () => 'new' }) });
    fail(new Error('late'));
    await expect(old).rejects.toThrow('late');
    expect(await consumeSessionPrefetch('', 's')).toBe('new');
  });

  it('forgets the requests to one machine', () => {
    const fetchImpl = () => new Promise(() => {});
    prefetchSession('pirc', 's', { fetchImpl });
    prefetchSession('', 's', { fetchImpl });
    forgetMachinePrefetches('pirc');
    expect(consumeSessionPrefetch('pirc', 's')).toBe(null);
    expect(consumeSessionPrefetch('', 's')).not.toBe(null);
  });
});
