import { afterEach, describe, expect, it, vi } from 'vitest';
import { createAnnotationApi } from './annotation-api.js';

function jsonResponse(body, ok = true, status = 200) {
  return { ok, status, json: async () => body };
}

describe('annotation api', () => {
  afterEach(() => window.history.replaceState({}, '', '/'));

  it('writes to its own machine after the address moved to another one', async () => {
    window.history.pushState({}, '', '/m/pirc/session?id=s1');
    const fetchImpl = vi.fn().mockResolvedValue(jsonResponse({ annotation: {} }));
    const api = createAnnotationApi({ sessionId: 's1', machineId: '', fetchImpl });
    await api.list();
    await api.create({ text: 'x' });
    await api.remove('a1');
    expect(fetchImpl.mock.calls.map(([url]) => url)).toEqual([
      '/api/annotations?session=s1',
      '/api/annotations?session=s1',
      '/api/annotations?session=s1&id=a1',
    ]);
  });

  it('lists annotations for a session', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(jsonResponse({ annotations: [{ id: 'a1' }] }));
    const api = createAnnotationApi({ sessionId: 's 1.jsonl', machineId: '', fetchImpl });
    const out = await api.list();
    expect(out).toEqual([{ id: 'a1' }]);
    expect(fetchImpl).toHaveBeenCalledWith('/api/annotations?session=s%201.jsonl', {
      signal: expect.any(AbortSignal),
    });
  });

  it('returns [] when the payload has no array', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(jsonResponse({}));
    const api = createAnnotationApi({ sessionId: 's1', machineId: '', fetchImpl });
    expect(await api.list()).toEqual([]);
  });

  it('creates an annotation via POST', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(jsonResponse({ annotation: { id: 'a9' } }));
    const api = createAnnotationApi({ sessionId: 's1', machineId: '', fetchImpl });
    const created = await api.create({
      anchorId: 'entry-e1',
      startOffset: 0,
      endOffset: 2,
      text: 'x',
    });
    expect(created).toEqual({ id: 'a9' });
    const [url, opts] = fetchImpl.mock.calls[0];
    expect(url).toBe('/api/annotations?session=s1');
    expect(opts.method).toBe('POST');
    expect(JSON.parse(opts.body)).toMatchObject({ anchorId: 'entry-e1', text: 'x' });
  });

  it('deletes an annotation via DELETE', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(jsonResponse({ ok: true }));
    const api = createAnnotationApi({ sessionId: 's1', machineId: '', fetchImpl });
    await api.remove('a1');
    expect(fetchImpl).toHaveBeenCalledWith('/api/annotations?session=s1&id=a1', {
      method: 'DELETE',
      signal: expect.any(AbortSignal),
    });
  });

  it('throws on a non-ok response', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(jsonResponse({}, false, 500));
    const api = createAnnotationApi({ sessionId: 's1', machineId: '', fetchImpl });
    await expect(api.list()).rejects.toThrow(/HTTP 500/);
  });
});
