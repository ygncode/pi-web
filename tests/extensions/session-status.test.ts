import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  SessionStatusHeartbeat,
  STALE_STATUS_AFTER_MS,
  STATUS_HEARTBEAT_MS,
} from '../../.pi/extensions/lib/session-status.ts';

const sessionFile = '/sessions/--proj--/2026-12-24T00-00-00-000Z_abc.jsonl';
const statusName = '2026-12-24T00-00-00-000Z_abc.jsonl';

let dir: string;
let heartbeat: SessionStatusHeartbeat;
const readStatus = (name = statusName) => JSON.parse(readFileSync(join(dir, name), 'utf8'));

beforeEach(() => {
  dir = join(mkdtempSync(join(tmpdir(), 'pi-web-session-status-')), 'session-status');
  heartbeat = new SessionStatusHeartbeat(dir);
});
afterEach(() => {
  heartbeat.close();
  vi.useRealTimers();
  rmSync(join(dir, '..'), { recursive: true, force: true });
});

describe('SessionStatusHeartbeat', () => {
  it('writes running in the format pi-web reads, creating the directory', () => {
    heartbeat.running(sessionFile);
    const status = readStatus();
    expect(status).toMatchObject({ sessionId: statusName, sessionFile, state: 'running' });
    expect(Date.now() - Date.parse(status.updatedAt)).toBeLessThan(5_000);
  });

  it('refreshes updatedAt while running, well inside pi-web’s 10 s TTL', () => {
    vi.useFakeTimers({ now: new Date('2026-12-24T00:00:00Z') });
    heartbeat.running(sessionFile);
    vi.advanceTimersByTime(STATUS_HEARTBEAT_MS);
    expect(readStatus().updatedAt).toBe('2026-12-24T00:00:03.000Z');
    expect(STATUS_HEARTBEAT_MS).toBeLessThan(10_000 / 2);
  });

  it('stays running across a retry (agent_start again) until settled', () => {
    vi.useFakeTimers({ now: new Date('2026-12-24T00:00:00Z') });
    heartbeat.running(sessionFile);
    heartbeat.running(sessionFile);
    vi.advanceTimersByTime(STATUS_HEARTBEAT_MS);
    expect(readStatus().state).toBe('running');

    heartbeat.idle();
    expect(readStatus().state).toBe('idle');
    vi.advanceTimersByTime(STATUS_HEARTBEAT_MS * 3);
    expect(readStatus().state).toBe('idle');
  });

  it('removes the file on shutdown', () => {
    heartbeat.running(sessionFile);
    heartbeat.close();
    expect(existsSync(join(dir, statusName))).toBe(false);
  });

  it('drops the previous session’s file when a run starts on another session', () => {
    heartbeat.running(sessionFile);
    heartbeat.running('/sessions/--proj--/other.jsonl');
    expect(readdirSync(dir)).toEqual(['other.jsonl']);
  });

  it('does nothing without a session file (--no-session)', () => {
    heartbeat.running(undefined);
    heartbeat.idle();
    heartbeat.close();
    expect(existsSync(dir)).toBe(false);
  });

  it('prunes stale files of other sessions only', () => {
    heartbeat.running(sessionFile);
    heartbeat.idle();
    const now = Date.now();
    const old = (now - STALE_STATUS_AFTER_MS - 60_000) / 1000;
    for (const name of ['dead.jsonl', 'fresh.jsonl', 'notes.txt']) writeFileSync(join(dir, name), '{}');
    utimesSync(join(dir, 'dead.jsonl'), old, old);
    utimesSync(join(dir, 'notes.txt'), old, old);
    utimesSync(join(dir, statusName), old, old);

    heartbeat.pruneStale(sessionFile, now);

    expect(readdirSync(dir).sort()).toEqual(['fresh.jsonl', 'notes.txt', statusName].sort());
  });

  it('tolerates a missing directory when pruning', () => {
    expect(() => heartbeat.pruneStale(undefined)).not.toThrow();
  });
});
