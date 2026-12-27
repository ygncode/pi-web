import { describe, expect, it, vi } from 'vitest';
import {
  linesToList,
  pairsToText,
  removeMcpServer,
  saveMcpServer,
  setMcpServerEnabled,
  textToPairs,
} from './mcp-servers.js';

describe('pairsToText / textToPairs', () => {
  it('round-trips pairs in order', () => {
    const pairs = { Authorization: 'Bearer ${TOKEN}', 'X-Team': 'core' };
    expect(pairsToText(pairs)).toBe('Authorization=Bearer ${TOKEN}\nX-Team=core');
    expect(textToPairs(pairsToText(pairs))).toEqual({ pairs });
  });

  it('splits on the first "=" only and skips blank lines', () => {
    expect(textToPairs('\n A = b=c \n\nEMPTY=\n')).toEqual({ pairs: { A: 'b=c', EMPTY: '' } });
  });

  it('reports the first line without a key', () => {
    expect(textToPairs('A=1\nnot a pair')).toEqual({ badLine: 'not a pair' });
    expect(textToPairs('=value')).toEqual({ badLine: '=value' });
  });

  it('treats missing input as empty', () => {
    expect(pairsToText(null)).toBe('');
    expect(textToPairs(undefined)).toEqual({ pairs: {} });
  });
});

describe('linesToList', () => {
  it('keeps one trimmed argument per non-empty line', () => {
    expect(linesToList(' -y \n\n@scope/pkg\n. ')).toEqual(['-y', '@scope/pkg', '.']);
  });
});

describe('mcp server requests', () => {
  function stubFetch() {
    return vi.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve({ servers: [] }) }));
  }
  const sentBody = (fetchImpl) => JSON.parse(fetchImpl.mock.calls[0][1].body);

  it('posts a save with the create flag', async () => {
    const fetchImpl = stubFetch();
    await saveMcpServer({ name: 'fs' }, { create: true, machineId: '', fetchImpl });
    expect(fetchImpl.mock.calls[0][0]).toBe('/api/mcp-servers');
    expect(sentBody(fetchImpl)).toEqual({ action: 'save', create: true, server: { name: 'fs' } });
  });

  it('posts remove and set-enabled by name', async () => {
    let fetchImpl = stubFetch();
    await removeMcpServer('fs', { machineId: '', fetchImpl });
    expect(sentBody(fetchImpl)).toEqual({ action: 'remove', name: 'fs' });

    fetchImpl = stubFetch();
    await setMcpServerEnabled('fs', false, { machineId: '', fetchImpl });
    expect(sentBody(fetchImpl)).toEqual({
      action: 'set-enabled',
      name: 'fs',
      server: { enabled: false },
    });
  });

  it('rejects with the server error message', async () => {
    const fetchImpl = vi.fn(() =>
      Promise.resolve({ ok: false, status: 409, json: () => Promise.resolve({ error: 'taken' }) }),
    );
    await expect(removeMcpServer('fs', { machineId: '', fetchImpl })).rejects.toThrow('taken');
  });
});
