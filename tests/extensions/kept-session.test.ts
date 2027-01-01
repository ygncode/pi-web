import { mkdirSync, mkdtempSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { runsWithoutPiWeb } from '../../.pi/extensions/lib/kept-session';
import { TerminalLive } from '../../.pi/extensions/lib/terminal-live';

function agentDirWith(content: string, ageMs = 0): string {
  const dir = mkdtempSync(join(tmpdir(), 'kept-'));
  mkdirSync(join(dir, 'pi-web', 'running'), { recursive: true });
  const sign = join(dir, 'pi-web', 'running', 's.jsonl');
  writeFileSync(sign, content);
  const at = (Date.now() - ageMs) / 1000;
  utimesSync(sign, at, at);
  return dir;
}

describe('a session that goes on while pi-web is down', () => {
  it.each([
    ['fresh', '{"pid":1}', 0, true],
    ['from the file of a longer path', '{"pid":1}\n', 5_000, true],
    ['left behind', '{"pid":1}', 60_000, false],
    ['of this pi itself', `{"pid":${process.pid}}`, 0, false],
    ['not readable', '{"pi', 0, false],
  ])('%s', (_name, content, ageMs, want) => {
    expect(runsWithoutPiWeb(agentDirWith(content, ageMs), '/sessions/x/s.jsonl')).toBe(want);
  });

  it('is not every session', () => {
    const dir = agentDirWith('{"pid":1}');
    expect(runsWithoutPiWeb(dir, '/sessions/x/other.jsonl')).toBe(false);
    expect(runsWithoutPiWeb(dir, undefined)).toBe(false);
  });

  it('refuses what is typed in a terminal, and gives the text back', async () => {
    const ui = { setEditorText: vi.fn(), notify: vi.fn() };
    const live = new TerminalLive({
      sessionFile: '/sessions/x/s.jsonl',
      baseUrl: 'http://127.0.0.1:1',
      token: null,
      isKept: () => true,
      fetchImpl: vi.fn(async () => {
        throw new Error('pi-web is down');
      }) as unknown as typeof fetch,
    } as never);
    expect(await live.webRunning()).toBe(true);
    const result = await live.guardInput({ source: 'interactive', text: 'hello' } as never, { ui } as never);
    expect(result).toEqual({ action: 'handled' });
    expect(ui.setEditorText).toHaveBeenCalledWith('hello');
  });
});
