import { describe, expect, it, vi } from 'vitest';
import { createQueueApi } from './queue-api.js';

function okFetch(body = {}) {
  return vi.fn(async () => ({ ok: true, status: 200, json: async () => body }));
}

describe('createQueueApi', () => {
  it('add without files posts JSON text only', async () => {
    const fetchImpl = okFetch({ position: 1 });
    const api = createQueueApi({ sessionId: 's 1', machineId: '', fetchImpl });
    await api.add('hello', 'shown');
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe('/api/chat/queue?id=s%201');
    expect(init.method).toBe('POST');
    expect(init.headers['Content-Type']).toBe('application/json');
    expect(JSON.parse(init.body)).toEqual({ message: 'hello', displayText: 'shown' });
  });

  it('add with files posts multipart with message, displayText and every image in order', async () => {
    const fetchImpl = okFetch({ position: 2, imageCount: 2 });
    const api = createQueueApi({ sessionId: 's', machineId: '', fetchImpl });
    const a = new File(['a'], 'a.png', { type: 'image/png' });
    const b = new File(['b'], 'b.png', { type: 'image/png' });
    const item = await api.add('look', 'look!', [a, b]);
    expect(item.imageCount).toBe(2);
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe('/api/chat/queue?id=s');
    expect(init.body).toBeInstanceOf(FormData);
    // The browser must set the multipart boundary itself.
    expect(init.headers['Content-Type']).toBeUndefined();
    expect(init.body.get('message')).toBe('look');
    expect(init.body.get('displayText')).toBe('look!');
    expect(init.body.getAll('images').map((f) => f.name)).toEqual(['a.png', 'b.png']);
  });

  it('take POSTs the take endpoint for one position', async () => {
    const fetchImpl = okFetch({ position: 7, images: [] });
    const api = createQueueApi({ sessionId: 's', machineId: '', fetchImpl });
    await api.take(7);
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe('/api/chat/queue/take?id=s&position=7');
    expect(init.method).toBe('POST');
  });

  it('surfaces the server error message (e.g. the 413 queued-image cap)', async () => {
    const fetchImpl = vi.fn(async () => ({
      ok: false,
      status: 413,
      json: async () => ({ error: 'queued images for this session exceed the size limit' }),
    }));
    const api = createQueueApi({ sessionId: 's', machineId: '', fetchImpl });
    await expect(api.add('m', 'm', [new File(['x'], 'x.png')])).rejects.toThrow('size limit');
  });
});
