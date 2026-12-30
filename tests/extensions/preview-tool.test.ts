import { describe, expect, it, vi } from 'vitest';
import { PREVIEW_TOOL, registerPreviewTool } from '../../.pi/extensions/lib/preview-tool.ts';

function setup(reply: unknown, { status = 200, found = true } = {}) {
  let tool: any;
  let beforeStart: any;
  let active = ['bash'];
  const pi = {
    registerTool: (definition: unknown) => (tool = definition),
    on: (_event: string, handler: unknown) => (beforeStart = handler),
    getActiveTools: () => active,
    setActiveTools: vi.fn((names: string[]) => (active = names)),
  };
  const fetchImpl = vi.fn(async () => new Response(JSON.stringify(reply), { status }));
  const address = { baseUrl: 'http://127.0.0.1:31415', token: 'dummy' };
  registerPreviewTool(pi as never, async () => (found ? address : null), fetchImpl as never);
  const ctx = { sessionManager: { getSessionFile: () => '/x/sessions/--p--/s.jsonl' } };
  return {
    pi,
    fetchImpl,
    tool,
    active: () => active,
    start: () => beforeStart({}, ctx),
    run: (params: unknown) => tool.execute('1', params, undefined, undefined, ctx),
  };
}

describe('the preview tool', () => {
  it('is offered only while Preview is on', async () => {
    const on = setup({ on: true });
    expect(on.tool.defaultActive).toBe(false);
    await on.start();
    expect(on.active()).toEqual(['bash', PREVIEW_TOOL]);
    await on.start();
    expect(on.pi.setActiveTools).toHaveBeenCalledTimes(1);

    on.fetchImpl.mockImplementation(async () => new Response('{"on":false}'));
    await on.start();
    expect(on.active()).toEqual(['bash']);
  });

  it.each([
    ['pi-web does not run', setup({}, { found: false })],
    ['pi-web has no previews', setup('404 page not found', { status: 404 })],
  ])('is not offered when %s', async (_name, { start, active }) => {
    await start();
    expect(active()).toEqual(['bash']);
  });

  it('opens the app for its own session', async () => {
    const { run, fetchImpl } = setup({ on: true, previews: [{ appPort: 5173, running: true }] });
    const result = await run({ port: 5173, title: 'Trail app', path: '/trails' });
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('http://127.0.0.1:31415/api/previews');
    expect((init.headers as Record<string, string>)['X-Pi-Token']).toBe('dummy');
    expect(JSON.parse(init.body as string)).toEqual({
      action: 'open',
      appPort: 5173,
      title: 'Trail app',
      sessionId: 's.jsonl',
      path: '/trails',
      show: true,
    });
    expect(result.content[0].text).toContain('can see the app');
    expect(JSON.stringify(result)).not.toContain('dummy');
  });

  it('tells pi when nothing answers, and why it was refused', async () => {
    const stopped = setup({ on: true, previews: [{ appPort: 5173, running: false }] });
    expect((await stopped.run({ port: 5173 })).content[0].text).toContain('nothing answers');
    const refused = setup({ error: 'this port belongs to pi-web' }, { status: 400 });
    await expect(refused.run({ port: 31415 })).rejects.toThrow('belongs to pi-web');
  });

  it('takes only a path, not an address', async () => {
    const { run, fetchImpl } = setup({ on: true, previews: [] });
    await run({ port: 5173, path: 'https://evil.example/' });
    const [, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(JSON.parse(init.body as string).path).toBe('/');
  });
});
