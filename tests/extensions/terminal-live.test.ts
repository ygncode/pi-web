import { describe, it, expect, vi, afterEach } from 'vitest';
import { appendFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  createSseParser,
  decideTerminalInput,
  LiveRunView,
  openEventStream,
  reconnectDelayMs,
  scanForeignEntries,
  TerminalLive,
  type SseMessage,
} from '../../.pi/extensions/lib/terminal-live.ts';
import { localPiWebBaseUrl, terminalLiveDisabledByEnv } from '../../.pi/extensions/pi-web.ts';

const dirs: string[] = [];
function tempSession(lines: object[]): string {
  const dir = mkdtempSync(join(tmpdir(), 'pi-web-terminal-live-'));
  dirs.push(dir);
  const path = join(dir, 's.jsonl');
  writeFileSync(path, lines.map((line) => JSON.stringify(line) + '\n').join(''));
  return path;
}
afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
  vi.useRealTimers();
});

// ── SSE parser ──────────────────────────────────────────────────────
describe('createSseParser', () => {
  function parseAll(chunks: string[]): SseMessage[] {
    const out: SseMessage[] = [];
    const feed = createSseParser((message) => out.push(message));
    for (const chunk of chunks) feed(chunk);
    return out;
  }

  it.each([
    {
      name: 'named events as pi-web sends them',
      chunks: [':ok\n\nevent: run\ndata: {"state":"running"}\n\n'],
      want: [{ event: 'run', data: '{"state":"running"}' }],
    },
    {
      name: 'unnamed data defaults to message (pi-web reload)',
      chunks: ['data: reload\n\n'],
      want: [{ event: 'message', data: 'reload' }],
    },
    {
      name: 'event split across chunks, mid-field and mid-line',
      chunks: ['eve', 'nt: chat-pre', 'view\ndata: {"content":"he', 'llo"}\n', '\n'],
      want: [{ event: 'chat-preview', data: '{"content":"hello"}' }],
    },
    {
      name: 'CRLF line endings, including a \\r\\n split across chunks',
      chunks: ['event: run\r', '\ndata: {"state":"idle"}\r\n\r\n'],
      want: [{ event: 'run', data: '{"state":"idle"}' }],
    },
    {
      name: 'multi-line data joins with newlines',
      chunks: ['data: a\ndata: b\n\n'],
      want: [{ event: 'message', data: 'a\nb' }],
    },
    {
      name: 'comments and blocks with no data are dropped',
      chunks: [': keepalive\n\nevent: run\n\n'],
      want: [],
    },
    {
      name: 'an incomplete trailing event is held back',
      chunks: ['event: run\ndata: {"state":"running"}\n'],
      want: [],
    },
  ])('$name', ({ chunks, want }) => {
    expect(parseAll(chunks)).toEqual(want);
  });
});

// ── Reconnect ───────────────────────────────────────────────────────
describe('openEventStream', () => {
  function sseResponse(body: string, status = 200): Response {
    return new Response(new Blob([body]).stream(), { status });
  }

  it('reconnects with backoff after drops and resets the backoff after a success', async () => {
    const sleeps: number[] = [];
    const messages: SseMessage[] = [];
    let opens = 0;
    const responses: Array<() => Promise<Response>> = [
      () => Promise.reject(new Error('refused')),
      () => Promise.resolve(sseResponse('', 502)),
      () => Promise.resolve(sseResponse('event: run\ndata: {"state":"running"}\n\n')),
      () => Promise.reject(new Error('refused')),
    ];
    let calls = 0;
    let stream: { close: () => void; done: Promise<void> };
    const fetchImpl = vi.fn((_url: string, init: RequestInit) => {
      expect((init.headers as Record<string, string>)['X-Pi-Token']).toBe('tok');
      const next = responses[calls++];
      if (!next) {
        stream.close();
        return Promise.reject(new Error('closed'));
      }
      return next();
    });
    stream = openEventStream({
      url: 'http://127.0.0.1:1/events?id=s.jsonl',
      headers: { 'X-Pi-Token': 'tok' },
      fetchImpl: fetchImpl as unknown as typeof fetch,
      onOpen: () => opens++,
      onMessage: (message) => messages.push(message),
      sleep: async (ms) => {
        sleeps.push(ms);
      },
    });
    await stream.done;

    expect(messages).toEqual([{ event: 'run', data: '{"state":"running"}' }]);
    expect(opens).toBe(1);
    // Two failures back off 500 → 1000; the successful stream resets to 500.
    expect(sleeps.slice(0, 4)).toEqual([500, 1000, 500, 1000]);
  });

  it('gives up on an auth failure instead of retrying', async () => {
    const fetchImpl = vi.fn(() => Promise.resolve(sseResponse('', 401)));
    const sleep = vi.fn(async () => {});
    const stream = openEventStream({
      url: 'http://127.0.0.1:1/events?id=s.jsonl',
      fetchImpl: fetchImpl as unknown as typeof fetch,
      onMessage: () => {},
      sleep,
    });
    await stream.done;
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(sleep).not.toHaveBeenCalled();
  });

  it('caps the backoff', () => {
    expect([0, 1, 2, 3, 4, 5, 10].map(reconnectDelayMs)).toEqual([
      500, 1000, 2000, 4000, 8000, 10000, 10000,
    ]);
  });
});

// ── Unknown-id check ────────────────────────────────────────────────
describe('scanForeignEntries', () => {
  const header = { type: 'session', id: 'session-header-id' };
  const known = new Set(['a', 'b']);
  const isKnown = (id: string) => known.has(id);

  it.each([
    { name: 'nothing new', lines: [header, { id: 'a' }, { id: 'b' }], want: [] },
    {
      name: 'entries another process appended',
      lines: [header, { id: 'a' }, { id: 'b' }, { type: 'message', id: 'web1' }, { id: 'web2' }],
      want: ['web1', 'web2'],
    },
    {
      name: 'the header id and id-less lines never count',
      lines: [header, { id: 'a' }, { type: 'session_info', name: 'Renamed' }],
      want: [],
    },
    {
      name: "pi-web's auto-title and labels (with ids) are metadata, not foreign",
      lines: [
        header,
        { id: 'a' },
        { type: 'session_info', id: 'info1', parentId: 'a', name: 'Auto', autoTitle: true },
        { type: 'label', id: 'lab1', parentId: 'info1', targetId: 'a', label: 'star' },
      ],
      want: [],
    },
    {
      name: 'a message after metadata still counts',
      lines: [
        header,
        { id: 'a' },
        { type: 'session_info', id: 'info1', parentId: 'a', name: 'Auto' },
        { type: 'message', id: 'web1', parentId: 'info1' },
      ],
      want: ['web1'],
    },
  ])('$name', ({ lines, want }) => {
    expect(scanForeignEntries(tempSession(lines), 0, isKnown).foreignIds).toEqual(want);
  });

  it('ignores a half-written last line and resumes from the last complete one', () => {
    const path = tempSession([header, { id: 'a' }]);
    appendFileSync(path, '{"id":"web1","type":"mess');
    const first = scanForeignEntries(path, 0, isKnown);
    expect(first.foreignIds).toEqual([]);
    appendFileSync(path, 'age"}\n');
    expect(scanForeignEntries(path, first.offset, isKnown).foreignIds).toEqual(['web1']);
  });

  it('rescans from the start when the file shrank (rewritten)', () => {
    const path = tempSession([header, { id: 'a' }, { id: 'b' }, { id: 'c' }]);
    const end = scanForeignEntries(path, 0, isKnown).offset;
    writeFileSync(path, JSON.stringify({ id: 'z' }) + '\n');
    expect(scanForeignEntries(path, end, isKnown).foreignIds).toEqual(['z']);
  });

  it('treats a missing file as nothing new', () => {
    expect(scanForeignEntries('/nonexistent/pi-web/s.jsonl', 0, isKnown)).toEqual({
      foreignIds: [],
      offset: 0,
    });
  });
});

// ── Guard decisions ─────────────────────────────────────────────────
describe('decideTerminalInput', () => {
  it.each([
    { name: 'idle and in sync', input: {}, want: 'continue' },
    { name: 'pi-web is running', input: { webRunning: true }, want: 'refuse' },
    {
      name: 'pi-web running wins over a needed sync',
      input: { webRunning: true, hasForeignEntries: true },
      want: 'refuse',
    },
    { name: 'stale tree', input: { hasForeignEntries: true }, want: 'sync-then-send' },
    {
      name: 'our own resend after the sync',
      input: { source: 'extension', webRunning: true, hasForeignEntries: true },
      want: 'continue',
    },
    {
      name: 'steer into the terminal run',
      input: { streamingBehavior: 'steer', hasForeignEntries: true },
      want: 'continue',
    },
  ])('$name → $want', ({ input, want }) => {
    expect(
      decideTerminalInput({
        source: 'interactive',
        webRunning: false,
        hasForeignEntries: false,
        ...input,
      }),
    ).toBe(want);
  });
});

// ── Live panel ──────────────────────────────────────────────────────
describe('LiveRunView', () => {
  const style = { accent: (t: string) => `[${t}]`, muted: (t: string) => `(${t})` };
  const msg = (event: string, data: object): SseMessage => ({ event, data: JSON.stringify(data) });

  it('follows a run from start through tools and text to idle', () => {
    const view = new LiveRunView();
    expect(view.render(80, style)).toEqual([]);
    view.apply(msg('run', { state: 'running' }));
    expect(view.render(80, style)).toEqual(['[● pi-web is answering this session]', '  (…)']);
    view.apply(msg('run', { state: 'running', tool: 'bash' }));
    view.apply(msg('chat-preview', { content: 'line one\nline two', done: false }));
    expect(view.render(80, style)).toEqual([
      '[● pi-web is answering this session]( · bash)',
      '  line one',
      '  line two',
    ]);
    view.apply(msg('run', { state: 'idle' }));
    expect(view.render(80, style)).toEqual([]);
  });

  it('shows only the tail of a long answer and fits the width', () => {
    const view = new LiveRunView();
    view.apply(msg('run', { state: 'running' }));
    view.apply(msg('chat-preview', { content: Array.from({ length: 20 }, (_, i) => `l${i}`).join('\n') }));
    const lines = view.render(80, style);
    expect(lines).toHaveLength(9);
    expect(lines.at(-1)).toBe('  l19');
    expect(view.render(12, style).every((line) => line.length <= 12)).toBe(true);
  });

  it('a late done preview does not revive a settled run', () => {
    const view = new LiveRunView();
    view.apply(msg('run', { state: 'idle' }));
    expect(view.apply(msg('chat-preview', { content: 'final', done: true }))).toBe(false);
    expect(view.running).toBe(false);
  });

  it('joining mid-run from a preview shows the panel', () => {
    const view = new LiveRunView();
    expect(view.apply(msg('chat-preview', { content: 'so far', done: false }))).toBe(true);
    expect(view.running).toBe(true);
  });

  it('ignores other events and malformed data', () => {
    const view = new LiveRunView();
    expect(view.apply({ event: 'message', data: 'reload' })).toBe(false);
    expect(view.apply({ event: 'run', data: '{not json' })).toBe(false);
  });
});

// ── Controller: guard wiring ────────────────────────────────────────
describe('TerminalLive.guardInput', () => {
  function controller({
    workerState,
    lines,
  }: {
    workerState: { state: string; external?: boolean } | 'down';
    lines: object[];
  }) {
    const path = tempSession(lines);
    const ui = { setEditorText: vi.fn(), notify: vi.fn(), setWidget: vi.fn(), setStatus: vi.fn() };
    const ctx = {
      ui,
      isIdle: () => true,
      hasPendingMessages: () => false,
      sessionManager: { getEntry: (id: string) => (id === 'a' ? { id } : undefined) },
    };
    const sendUserMessage = vi.fn();
    const fetchImpl = vi.fn(async (url: string) => {
      if (workerState === 'down') throw new Error('ECONNREFUSED');
      expect(url).toContain('/api/worker-status?id=s.jsonl');
      return new Response(JSON.stringify(workerState));
    });
    const live = new TerminalLive({
      pi: { sendUserMessage } as any,
      ctx: ctx as any,
      sessionFile: path,
      baseUrl: 'http://127.0.0.1:1',
      token: null,
      panelAllowed: false,
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    return { live, ctx, ui, sendUserMessage };
  }
  const typed = { text: 'hello', source: 'interactive' };
  const inSync = [{ type: 'session', id: 'h' }, { id: 'a' }];

  it('refuses while pi-web runs, restoring the text and telling the user', async () => {
    const { live, ctx, ui } = controller({ workerState: { state: 'running' }, lines: inSync });
    expect(await live.guardInput(typed, ctx as any)).toEqual({ action: 'handled' });
    expect(ui.setEditorText).toHaveBeenCalledWith('hello');
    expect(ui.notify).toHaveBeenCalledWith(expect.stringContaining('pi-web is answering'), 'warning');
  });

  it('lets the terminal through when the run it sees is its own (external)', async () => {
    const { live, ctx } = controller({
      workerState: { state: 'running', external: true },
      lines: inSync,
    });
    expect(await live.guardInput(typed, ctx as any)).toEqual({ action: 'continue' });
  });

  it('holds the prompt and syncs first when pi-web wrote entries', async () => {
    vi.useFakeTimers();
    const { live, ctx, sendUserMessage } = controller({
      workerState: { state: 'idle' },
      lines: [...inSync, { id: 'web1' }],
    });
    expect(await live.guardInput({ ...typed, images: [] }, ctx as any)).toEqual({
      action: 'handled',
    });
    vi.runAllTimers();
    expect(sendUserMessage).toHaveBeenCalledWith('/pi-web-sync resend', {
      expandPromptTemplates: true,
    });
    expect(live.takePendingPrompt()).toEqual({ text: 'hello', images: [] });
    expect(live.takePendingPrompt()).toBeUndefined();
  });

  it('works as plain pi when pi-web is down', async () => {
    const { live, ctx } = controller({ workerState: 'down', lines: inSync });
    expect(await live.guardInput(typed, ctx as any)).toEqual({ action: 'continue' });
  });
});

// ── Controller: automatic sync ──────────────────────────────────────
describe('TerminalLive automatic sync', () => {
  function idleController(path: string) {
    const sendUserMessage = vi.fn();
    const ctx = {
      ui: { setEditorText: vi.fn(), notify: vi.fn(), setWidget: vi.fn(), setStatus: vi.fn() },
      isIdle: () => true,
      hasPendingMessages: () => false,
      sessionManager: { getEntry: (id: string) => (id === 'a' ? { id } : undefined) },
    };
    const live = new TerminalLive({
      pi: { sendUserMessage } as any,
      ctx: ctx as any,
      sessionFile: path,
      baseUrl: 'http://127.0.0.1:1',
      token: null,
      panelAllowed: false,
      fetchImpl: (async () => new Response('{"state":"idle"}')) as unknown as typeof fetch,
    });
    return { live, ctx, sendUserMessage };
  }
  const base = [{ type: 'session', id: 'h' }, { id: 'a' }];
  const line = (entry: object) => JSON.stringify(entry) + '\n';
  const settle = async () => {
    for (let i = 0; i < 5; i++) await new Promise((r) => setTimeout(r, 0));
  };

  it('a session_info-only append (each-turn auto-title) causes no sync', async () => {
    const path = tempSession(base);
    const { live, sendUserMessage } = idleController(path);
    appendFileSync(path, line({ type: 'session_info', id: 'info1', parentId: 'a', name: 'T' }));
    await (live as any).syncIfSafe();
    await settle();
    expect(sendUserMessage).not.toHaveBeenCalled();
  });

  it('a message append still syncs', async () => {
    const path = tempSession(base);
    const { live, sendUserMessage } = idleController(path);
    appendFileSync(path, line({ type: 'session_info', id: 'info1', parentId: 'a', name: 'T' }));
    appendFileSync(path, line({ type: 'message', id: 'web-msg-1', parentId: 'info1' }));
    await (live as any).syncIfSafe();
    await settle();
    expect(sendUserMessage).toHaveBeenCalledWith('/pi-web-sync auto', {
      expandPromptTemplates: true,
    });
  });

  it('the input guard sends straight through after a metadata-only append', async () => {
    const path = tempSession(base);
    const { live, ctx, sendUserMessage } = idleController(path);
    appendFileSync(path, line({ type: 'label', id: 'lab1', parentId: 'a', targetId: 'a' }));
    expect(await live.guardInput({ text: 'hi', source: 'interactive' }, ctx as any)).toEqual({
      action: 'continue',
    });
    await settle();
    expect(sendUserMessage).not.toHaveBeenCalled();
  });
});

// ── Small helpers in pi-web.ts ──────────────────────────────────────
describe('localPiWebBaseUrl', () => {
  it.each([
    ['127.0.0.1', '31415', 'http://127.0.0.1:31415'],
    ['0.0.0.0', '8080', 'http://127.0.0.1:8080'],
    ['', '31415', 'http://127.0.0.1:31415'],
    ['::1', '31415', 'http://[::1]:31415'],
  ])('%s:%s → %s', (host, port, want) => {
    expect(localPiWebBaseUrl(host, port)).toBe(want);
  });
});

describe('terminalLiveDisabledByEnv', () => {
  it.each([
    [undefined, false],
    ['1', false],
    ['0', true],
    ['off', true],
    ['FALSE', true],
  ])('PI_WEB_TERMINAL_LIVE=%s → %s', (value, want) => {
    expect(terminalLiveDisabledByEnv(value === undefined ? {} : { PI_WEB_TERMINAL_LIVE: value })).toBe(
      want,
    );
  });
});
