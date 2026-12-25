import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  cancelChat,
  chatUrl,
  getCommands,
  getFiles,
  getWorkerStatus,
  listModels,
  compactSession,
  sendChat,
  setModel,
  setThinkingLevel,
} from './chat-api.js';

describe('chat api helpers', () => {
  afterEach(() => window.history.replaceState({}, '', '/'));
  it('builds encoded session URLs', () => {
    expect(chatUrl('/api/chat', 'session 1.jsonl')).toBe('/api/chat?id=session%201.jsonl');
  });

  it.each(['', '/m/pirc'])('wraps chat endpoints under %s', async (prefix) => {
    window.history.replaceState({}, '', `${prefix}/session?id=s.jsonl`);
    const fetchImpl = vi.fn(() => Promise.resolve(new Response('{}')));
    const body = new FormData();

    await sendChat('s.jsonl', body, { fetchImpl });
    await cancelChat('s.jsonl', { fetchImpl });
    await getWorkerStatus('s.jsonl', { fetchImpl });
    await listModels({ fetchImpl });
    await setModel('s.jsonl', { provider: 'p', modelId: 'm' }, { fetchImpl });
    await setThinkingLevel('s.jsonl', 'medium', { fetchImpl });

    expect(fetchImpl).toHaveBeenNthCalledWith(1, `${prefix}/api/chat?id=s.jsonl`, {
      method: 'POST',
      body,
    });
    expect(fetchImpl).toHaveBeenNthCalledWith(2, `${prefix}/api/chat/cancel?id=s.jsonl`, {
      method: 'POST',
    });
    expect(fetchImpl).toHaveBeenNthCalledWith(3, `${prefix}/api/worker-status?id=s.jsonl`);
    expect(fetchImpl).toHaveBeenNthCalledWith(4, `${prefix}/api/models`);
    expect(fetchImpl).toHaveBeenNthCalledWith(5, `${prefix}/api/set-model?id=s.jsonl`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider: 'p', modelId: 'm' }),
    });
    expect(fetchImpl).toHaveBeenNthCalledWith(6, `${prefix}/api/set-thinking-level?id=s.jsonl`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ level: 'medium' }),
    });
  });

  it('posts a compaction to its own endpoint, never as a chat message', async () => {
    const fetchImpl = vi.fn(() => Promise.resolve(new Response('{}', { status: 202 })));

    await compactSession('s 1.jsonl', { customInstructions: 'keep the plan' }, { fetchImpl });
    await compactSession('s 1.jsonl', {}, { fetchImpl });

    expect(fetchImpl).toHaveBeenNthCalledWith(1, '/api/compact?id=s%201.jsonl', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"customInstructions":"keep the plan"}',
    });
    expect(fetchImpl.mock.calls[1][1].body).toBe('{"customInstructions":""}');
  });

  it('builds command URLs with and without load', async () => {
    const fetchImpl = vi.fn(() => Promise.resolve(new Response('{}')));
    await getCommands('s.jsonl', {}, { fetchImpl });
    await getCommands('s.jsonl', { load: true }, { fetchImpl });
    expect(fetchImpl).toHaveBeenNthCalledWith(1, '/api/commands?id=s.jsonl');
    expect(fetchImpl).toHaveBeenNthCalledWith(2, '/api/commands?id=s.jsonl&load=1');
  });

  it('builds file-listing URLs with an encoded query and forwards the abort signal', async () => {
    const fetchImpl = vi.fn(() => Promise.resolve(new Response('{}')));
    const signal = {};
    await getFiles('s.jsonl', 'src/a b', { fetchImpl, signal });
    await getFiles('s.jsonl', '', { fetchImpl });
    expect(fetchImpl).toHaveBeenNthCalledWith(1, '/api/files?id=s.jsonl&q=src%2Fa%20b', { signal });
    expect(fetchImpl).toHaveBeenNthCalledWith(2, '/api/files?id=s.jsonl&q=', { signal: undefined });
  });

  it('asks for a fresh model list on refresh', async () => {
    const fetchImpl = vi.fn(() => Promise.resolve(new Response('{}')));
    await listModels({ fetchImpl, refresh: true });
    expect(fetchImpl).toHaveBeenCalledWith('/api/models?refresh=1');
  });
});
