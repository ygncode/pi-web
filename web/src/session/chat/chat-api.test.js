import { afterEach, describe, expect, it, vi } from 'vitest';
import { chatUrl, createChatApi } from './chat-api.js';

const { compactSession, getCommands, getFiles, listModels } = createChatApi({ machineId: '' });

describe('chat api helpers', () => {
  afterEach(() => window.history.replaceState({}, '', '/'));
  it('builds encoded session URLs', () => {
    expect(chatUrl('/api/chat', 'session 1.jsonl', '')).toBe('/api/chat?id=session%201.jsonl');
  });

  it.each([
    ['', ''],
    ['/m/pirc', 'pirc'],
  ])('wraps chat endpoints under "%s", whatever the address says', async (prefix, machineId) => {
    window.history.replaceState({}, '', '/m/other/session?id=s.jsonl');
    const { cancelChat, getWorkerStatus, listModels, sendChat, setModel, setThinkingLevel } =
      createChatApi({ machineId });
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
    expect(fetchImpl).toHaveBeenNthCalledWith(
      2,
      `${prefix}/api/chat/cancel?id=s.jsonl&takeSteers=1`,
      {
        method: 'POST',
      },
    );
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

    await compactSession(
      's 1.jsonl',
      { customInstructions: 'keep the plan', id: 'send-1' },
      { fetchImpl },
    );
    await compactSession('s 1.jsonl', {}, { fetchImpl });

    expect(fetchImpl).toHaveBeenNthCalledWith(1, '/api/compact?id=s%201.jsonl', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"customInstructions":"keep the plan","id":"send-1"}',
    });
    expect(fetchImpl.mock.calls[1][1].body).toBe('{"customInstructions":"","id":""}');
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
