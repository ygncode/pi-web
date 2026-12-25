import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { homedir } from 'node:os';
import { dirname } from 'node:path';
import { chmodSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';

// Mock node:fs before importing the module under test
vi.mock('node:fs', async (importOriginal) => {
  const actual = await importOriginal<typeof import('node:fs')>();
  return {
    ...actual,
    chmodSync: vi.fn(),
    mkdirSync: vi.fn((path: string, options?: unknown) => {
      if (typeof path === 'string' && path.includes('/.tmp-test-')) {
        return (actual as any).mkdirSync(path, options as any);
      }
      return undefined;
    }),
    writeFileSync: vi.fn((path: string, content: string, options?: unknown) => {
      const tokenEnvPath = `${homedir()}/.config/pi-web/env`;
      if (typeof path === 'string' && path === tokenEnvPath) {
        (globalThis as any).__MOCK_PI_WEB_ENV_CONTENT__ = content;
        return undefined;
      }
      return (actual as any).writeFileSync(path, content, options);
    }),
    readFileSync: vi.fn((path: string, encoding: BufferEncoding) => {
      // Delegate to actual unless it's the token env file
      const tokenEnvPath = `${homedir()}/.config/pi-web/env`;
      if (typeof path === 'string' && path === tokenEnvPath) {
        const content = (globalThis as any).__MOCK_PI_WEB_ENV_CONTENT__;
        if (content !== undefined) return content;
        const token = (globalThis as any).__MOCK_PI_WEB_TOKEN__;
        if (token === undefined) {
          throw Object.assign(new Error('ENOENT'), { code: 'ENOENT' });
        }
        if (token === null) return '';
        return `PI_WEB_TOKEN=${token}\n`;
      }
      return (actual as any).readFileSync(path, encoding);
    }),
  };
});

import {
  isTailscaleHost,
  isSSH,
  normalizeCommandArgs,
  withToken,
  readPiWebToken,
  writePiWebToken,
  cleanupPiWebNpmTemps,
} from '../../.pi/extensions/pi-web.ts';

declare global {
  var __MOCK_PI_WEB_TOKEN__: string | null | undefined;
  var __MOCK_PI_WEB_ENV_CONTENT__: string | undefined;
}

// ── isSSH ───────────────────────────────────────────────────────────
describe('isSSH', () => {
  beforeEach(() => {
    vi.stubEnv('SSH_TTY', undefined);
    vi.stubEnv('SSH_CONNECTION', undefined);
    vi.stubEnv('SSH_CLIENT', undefined);
  });

  // Restores variable by variable. Assigning a copy to process.env would
  // detach it from the object vi.stubEnv edits, for every later test.
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('returns false when no SSH env vars are set', () => {
    expect(isSSH()).toBe(false);
  });

  it('returns true when SSH_TTY is set', () => {
    vi.stubEnv('SSH_TTY', '/dev/pts/0');
    expect(isSSH()).toBe(true);
  });

  it('returns true when SSH_CONNECTION is set', () => {
    vi.stubEnv('SSH_CONNECTION', '192.168.1.1 1234 10.0.0.1 22');
    expect(isSSH()).toBe(true);
  });

  it('returns true when SSH_CLIENT is set', () => {
    vi.stubEnv('SSH_CLIENT', '192.168.1.1 1234 22');
    expect(isSSH()).toBe(true);
  });
});

// ── isTailscaleHost ─────────────────────────────────────────────────
describe('isTailscaleHost', () => {
  it('detects Tailscale IPv4 CGNAT range', () => {
    expect(isTailscaleHost('100.64.0.1')).toBe(true);
    expect(isTailscaleHost('100.100.50.25')).toBe(true);
    expect(isTailscaleHost('100.127.255.254')).toBe(true);
  });

  it('rejects non-Tailscale IPv4 addresses', () => {
    expect(isTailscaleHost('127.0.0.1')).toBe(false);
    expect(isTailscaleHost('192.168.1.1')).toBe(false);
    expect(isTailscaleHost('10.0.0.1')).toBe(false);
    expect(isTailscaleHost('100.63.255.255')).toBe(false);
    expect(isTailscaleHost('100.128.0.0')).toBe(false);
  });

  it('rejects IPv6 addresses (only checks first : segment)', () => {
    // isTailscaleHost splits on ':' so IPv6 host:port strings like
    // '[fd7a:115c:a1e0::1]:31415' would have the '[' bracket as ip.
    // Pure IPv6 without brackets/port is not the expected input.
    expect(isTailscaleHost('::1')).toBe(false);
    expect(isTailscaleHost('fe80::1')).toBe(false);
  });
});

// ── normalizeCommandArgs ────────────────────────────────────────────
describe('normalizeCommandArgs', () => {
  it('returns empty for undefined', () => {
    expect(normalizeCommandArgs(undefined)).toEqual([]);
  });

  it('returns empty for empty string', () => {
    expect(normalizeCommandArgs('')).toEqual([]);
  });

  it('returns empty for whitespace string', () => {
    expect(normalizeCommandArgs('   ')).toEqual([]);
  });

  it('splits a string into words', () => {
    expect(normalizeCommandArgs('hello world')).toEqual(['hello', 'world']);
  });

  it('handles array input', () => {
    expect(normalizeCommandArgs(['a', 'b'])).toEqual(['a', 'b']);
  });

  it('converts numbers to strings', () => {
    expect(normalizeCommandArgs([1, 2])).toEqual(['1', '2']);
  });

  it('set-token destructure: [, token] from [subcommand, token]', () => {
    const [, token] = normalizeCommandArgs('set-token my-secret');
    expect(token).toBe('my-secret');
  });

  it('set-token destructure: token with special chars', () => {
    const [, token] = normalizeCommandArgs('set-token sec=ret&val');
    expect(token).toBe('sec=ret&val');
  });
});

// ── npm cleanup ────────────────────────────────────────────────────
describe('cleanupPiWebNpmTemps', () => {
  it('removes stale pi-web npm temp dirs only', () => {
    const root = `${process.cwd()}/.tmp-test-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const scope = `${root}/npm/node_modules/@ygncode`;
    const stale = `${scope}/.pi-web-F7YwHA7A`;
    const keep = `${scope}/pi-web`;
    mkdirSync(`${stale}/nested`, { recursive: true });
    mkdirSync(keep, { recursive: true });
    writeFileSync(`${stale}/nested/file`, 'x');

    try {
      expect(cleanupPiWebNpmTemps(root)).toBe(1);
      expect(existsSync(stale)).toBe(false);
      expect(existsSync(keep)).toBe(true);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});

// ── withToken / readPiWebToken ──────────────────────────────────────
describe('token helpers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    delete (globalThis as any).__MOCK_PI_WEB_TOKEN__;
    delete (globalThis as any).__MOCK_PI_WEB_ENV_CONTENT__;
    // readPiWebToken reads the environment before the env file, and every
    // shell started from a pi-web session carries a real PI_WEB_TOKEN.
    vi.stubEnv('PI_WEB_TOKEN', undefined);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('withToken appends token when available', () => {
    (globalThis as any).__MOCK_PI_WEB_TOKEN__ = 'my-token';

    expect(withToken('http://127.0.0.1:31415/session?id=abc')).toBe(
      'http://127.0.0.1:31415/session?id=abc&token=my-token',
    );
  });

  it('withToken adds token with ? when no existing query', () => {
    (globalThis as any).__MOCK_PI_WEB_TOKEN__ = 'my-token';

    expect(withToken('http://127.0.0.1:31415')).toBe(
      'http://127.0.0.1:31415?token=my-token',
    );
  });

  it('withToken returns URL unchanged when no token file', () => {
    // No mock set → ENOENT → no token
    (globalThis as any).__MOCK_PI_WEB_TOKEN__ = undefined;

    expect(withToken('http://127.0.0.1:31415/session?id=abc')).toBe(
      'http://127.0.0.1:31415/session?id=abc',
    );
  });

  it('withToken returns URL unchanged when env file has no token', () => {
    (globalThis as any).__MOCK_PI_WEB_TOKEN__ = null; // file exists but no token line

    expect(withToken('http://127.0.0.1:31415/session?id=abc')).toBe(
      'http://127.0.0.1:31415/session?id=abc',
    );
  });

  it('withToken URL-encodes the token value', () => {
    (globalThis as any).__MOCK_PI_WEB_TOKEN__ = 'tok en=val&ue';

    expect(withToken('http://127.0.0.1:31415')).toBe(
      'http://127.0.0.1:31415?token=tok%20en%3Dval%26ue',
    );
  });

  it('readPiWebToken reads token from env file', () => {
    (globalThis as any).__MOCK_PI_WEB_TOKEN__ = 'secret-123';

    expect(readPiWebToken()).toBe('secret-123');
  });

  it('readPiWebToken returns null when file does not exist', () => {
    (globalThis as any).__MOCK_PI_WEB_TOKEN__ = undefined;

    expect(readPiWebToken()).toBeNull();
  });

  it('readPiWebToken prefers process.env over env file', () => {
    vi.stubEnv('PI_WEB_TOKEN', 'from-env');
    (globalThis as any).__MOCK_PI_WEB_TOKEN__ = 'from-file';

    expect(readPiWebToken()).toBe('from-env');
  });

  it('readPiWebToken returns token from env var even when no file exists', () => {
    vi.stubEnv('PI_WEB_TOKEN', 'env-only');
    (globalThis as any).__MOCK_PI_WEB_TOKEN__ = undefined;

    expect(readPiWebToken()).toBe('env-only');
  });

  it('writePiWebToken creates a private env file and directory', () => {
    const path = `${homedir()}/.config/pi-web/env`;

    writePiWebToken('secret-123');

    expect(mkdirSync).toHaveBeenCalledWith(dirname(path), { recursive: true });
    expect(chmodSync).toHaveBeenCalledWith(dirname(path), 0o700);
    expect(writeFileSync).toHaveBeenCalledWith(path, 'PI_WEB_TOKEN=secret-123\n', {
      mode: 0o600,
    });
    expect(chmodSync).toHaveBeenCalledWith(path, 0o600);
  });
});
