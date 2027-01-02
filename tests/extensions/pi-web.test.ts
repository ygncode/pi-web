import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { homedir } from 'node:os';
import { dirname } from 'node:path';
import { chmodSync, existsSync, mkdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';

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

import piWebExtension, {
  isTailscaleHost,
  isSSH,
  normalizeCommandArgs,
  withToken,
  readPiWebToken,
  writePiWebToken,
  cleanupPiWebNpmTemps,
  packageRemoveArgs,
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

// ── headless ───────────────────────────────────────────────────────
describe('commands that open a page', () => {
  const root = `${process.cwd()}/.tmp-test-headless-${process.pid}`;

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    rmSync(root, { recursive: true, force: true });
  });

  async function run(command: string, args: string, headless: boolean) {
    mkdirSync(`${root}/pi-web`, { recursive: true });
    writeFileSync(
      `${root}/pi-web/pi-web-state.json`,
      JSON.stringify({
        pid: process.pid,
        host: '127.0.0.1',
        port: '1',
        tailscaleUrl: 'https://pirc.x.ts.net',
        headless,
      }),
    );
    vi.stubEnv('PI_CODING_AGENT_DIR', root);
    vi.stubEnv('PI_WEB_TOKEN', 'test-token');
    vi.stubEnv('SSH_TTY', '/dev/pts/0');
    vi.stubGlobal('fetch', vi.fn(async () => new Response('unauthorized', { status: 401 })));
    const commands: Record<string, any> = {};
    const exec = vi.fn(async () => ({ stdout: '', stderr: '' }));
    piWebExtension({
      exec,
      on: vi.fn(),
      registerFlag: vi.fn(),
      registerCommand: (name: string, options: any) => (commands[name] = options),
    } as any);
    const notify = vi.fn();
    await commands[command].handler(args, {
      hasUI: false,
      ui: { notify },
      sessionManager: { getSessionFile: () => '/s/a.jsonl', getCwd: () => root },
    });
    return notify.mock.calls.map(([text]) => text).join('\n');
  }

  it.each([
    ['web', ''],
    ['remote', ''],
    ['pi-web', 'remote'],
    ['pi-web', 'start'],
    ['pi-web', 'status'],
  ])('/%s %s says a headless pi-web has no pages', async (command, args) => {
    const shown = await run(command, args, true);
    expect(shown).toContain('headless');
    expect(shown).not.toContain('test-token');
    expect(shown).not.toContain('/session?id=');
  });

  it('/web still gives the session URL otherwise', async () => {
    expect(await run('web', '', false)).toContain('https://pirc.x.ts.net/session?id=a.jsonl');
  });
});

// ── which service ──────────────────────────────────────────────────
describe('/pi-web start, stop and restart', () => {
  const root = `${process.cwd()}/.tmp-test-service-${process.pid}`;
  const [own, website] = ['pi-web.service', 'pi-remote-control.service'];
  const [ownAgent, websiteAgent] = ['com.pi-web', 'com.piremotecontrol.pi-web'];
  const platform = process.platform;

  afterEach(() => {
    Object.defineProperty(process, 'platform', { value: platform });
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.useRealTimers();
    rmSync(root, { recursive: true, force: true });
  });

  // `services` are those there are, with their process. 'us' is the pi-web of this agent folder.
  async function run(os: string, args: string, services: Record<string, number | 'us'>, serving = true) {
    Object.defineProperty(process, 'platform', { value: os });
    mkdirSync(`${root}/pi-web`, { recursive: true });
    mkdirSync(`${root}/Library/LaunchAgents`, { recursive: true });
    if (serving) writeFileSync(`${root}/pi-web/pi-web-state.json`, JSON.stringify({ pid: process.pid, host: '127.0.0.1', port: '1' }));
    if (os === 'darwin') for (const name of Object.keys(services)) writeFileSync(`${root}/Library/LaunchAgents/${name}.plist`, '');
    vi.stubEnv('HOME', root);
    vi.stubEnv('PI_CODING_AGENT_DIR', root);
    let healthy = args !== 'start';
    vi.stubGlobal('fetch', vi.fn(async () => {
      if (!healthy) throw new Error('refused');
      return new Response('', { status: 401 });
    }));
    const pidOf = (name: string) => (services[name] === 'us' ? process.pid : (services[name] ?? 0));
    const changes: string[] = [];
    const commands: Record<string, any> = {};
    piWebExtension({
      exec: vi.fn(async (cmd: string, argv: string[]) => {
        if (cmd === 'systemctl' && argv[1] === 'show')
          return { stdout: `MainPID=${pidOf(argv[2])}\nLoadState=${argv[2] in services ? 'loaded' : 'not-found'}\n`, stderr: '', code: 0 };
        if (cmd === 'launchctl') return { stdout: pidOf(argv[1]) ? `{\n\t"PID" = ${pidOf(argv[1])};\n};` : '', stderr: '', code: 0 };
        if (cmd === 'systemctl' || cmd === 'sh') {
          healthy = true;
          changes.push(argv.join(' '));
        }
        if (cmd === 'pkill') changes.push([cmd, ...argv].join(' '));
        return { stdout: '', stderr: '', code: 0 };
      }),
      on: vi.fn(),
      registerFlag: vi.fn(),
      registerCommand: (name: string, options: any) => (commands[name] = options),
    } as any);
    const notify = vi.fn();
    await commands['pi-web'].handler(args, { hasUI: false, cwd: root, ui: { notify } });
    return { changes, shown: notify.mock.calls.map(([text]) => text).join('\n') };
  }

  it.each([
    ['only its own', { [own]: 'us' }, own],
    ["only the website's", { [website]: 'us' }, website],
    ["both, the website's runs it", { [own]: 0, [website]: 'us' }, website],
    ['both, its own runs it', { [own]: 'us', [website]: 0 }, own],
    ["neither is known to run it, the website's is there", { [website]: 0 }, website],
    ['no service', {}, own],
  ] as const)('Linux, %s', async (_name, services, expected) => {
    expect((await run('linux', 'restart', services)).changes).toEqual([`--user restart ${expected}`]);
    // After pi-web itself, which would start another one for the next terminal.
    const terminals = ` keep [^ ]+\\.sock ${root.replaceAll('.', '\\.')}$`;
    expect((await run('linux', 'stop', services)).changes).toEqual([
      `--user stop ${expected}`,
      `pkill -u ${process.getuid!()} -f ${terminals}`,
    ]);
  });

  it.each([
    ["only the website's", { [website]: 0 }, website],
    ['both', { [own]: 0, [website]: 0 }, own],
  ] as const)('Linux, starts the one there is: %s', async (_name, services, expected) => {
    expect((await run('linux', 'start', services, false)).changes).toEqual([`--user start ${expected}`]);
  });

  it('leaves the service of another pi-web alone', async () => {
    const { changes, shown } = await run('linux', 'restart', { [own]: 1 });
    expect(changes).toEqual([]);
    expect(shown).toContain('runs another pi-web');
  });

  it.each([
    [{ [ownAgent]: 'us' }, ownAgent, websiteAgent],
    [{ [websiteAgent]: 'us' }, websiteAgent, ownAgent],
  ] as const)('macOS, %o', async (services, expected, other) => {
    const restarted = (await run('darwin', 'restart', services)).changes;
    expect(restarted).toHaveLength(1);
    expect(restarted[0]).toContain(`label=${expected}\n`);
    const [stopped, ended] = (await run('darwin', 'stop', services)).changes;
    expect(ended).toBe(`pkill -a -u ${process.getuid!()} -f  keep [^ ]+\\.sock ${root.replaceAll('.', '\\.')}$`);
    expect(stopped).toContain(`/${expected}"`);
    expect(restarted[0] + stopped).not.toContain(other);
    rmSync(root, { recursive: true, force: true });
    const started = (await run('darwin', 'start', { [expected]: 0 }, false)).changes[0];
    expect(started).toContain(`${expected}.plist`);
    expect(started).not.toContain(other);
  });
});

// ── uninstall ──────────────────────────────────────────────────────
describe('/pi-web uninstall', () => {
  const root = `${process.cwd()}/.tmp-test-uninstall-${process.pid}`;
  const checkout = process.cwd();
  const scope = (npmRoot: string) => `${npmRoot}/node_modules/@ygncode`;

  beforeEach(() => {
    mkdirSync(scope(`${root}/agent/npm`), { recursive: true });
    mkdirSync(scope(`${root}/project/.pi/npm`), { recursive: true });
    vi.stubEnv('PI_CODING_AGENT_DIR', `${root}/agent`);
    vi.stubGlobal('fetch', vi.fn(async () => new Response('', { status: 401 })));
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    rmSync(root, { recursive: true, force: true });
  });

  async function run({ mode = 'tui', confirmed = true, failing = '', output = '', stuck = false } = {}) {
    const ran: string[] = [];
    const commands: Record<string, any> = {};
    piWebExtension({
      exec: vi.fn(async (cmd: string, args: string[]) => {
        const line = [cmd, ...args].join(' ');
        if (/uninstall|remove|pkill/.test(line)) ran.push(line);
        if (line.includes('pi-remote') && !stuck) {
          const npm = args.includes('-l') ? 'project/.pi/npm' : 'agent/npm';
          rmSync(`${scope(`${root}/${npm}`)}/pi-remote`, { recursive: true });
        }
        const code = failing && line.includes(failing) ? 1 : 0;
        return { stdout: output, stderr: code ? 'it broke' : '', code };
      }),
      on: vi.fn(),
      registerFlag: vi.fn(),
      registerCommand: (name: string, options: any) => (commands[name] = options),
    } as any);
    const notify = vi.fn();
    const confirm = vi.fn(async () => confirmed);
    await commands['pi-web'].handler('uninstall', {
      mode,
      cwd: `${root}/project`,
      ui: { notify, confirm },
    });
    return { ran, confirm, shown: notify.mock.calls.map(([text]) => text).join('\n') };
  }

  const uninstaller = `env npm_package_name=@ygncode/pi-web PI_WEB_TERMINALS_LATER=1 bash ${checkout}/uninstall.sh`;

  it.each([
    ['for the user', 'agent/npm', 'pi-web', 'pi remove npm:@ygncode/pi-web'],
    ['for the project', 'project/.pi/npm', 'pi-web', 'pi remove npm:@ygncode/pi-web -l'],
    ['as pi-remote', 'agent/npm', 'pi-remote', 'pi remove npm:@ygncode/pi-remote'],
  ])('installed %s: stops pi-web before it removes the package', async (_name, npm, folder, remove) => {
    symlinkSync(checkout, `${scope(`${root}/${npm}`)}/${folder}`);
    const { ran, shown } = await run();
    expect(ran).toEqual([uninstaller, remove]);
    expect(shown).toContain('uninstalled');
  });

  it.each([
    ['agent/npm', []],
    ['project/.pi/npm', ['-l']],
  ])('removes a pi-remote beside it too (%s)', async (npm, flags) => {
    symlinkSync(checkout, `${scope(`${root}/agent/npm`)}/pi-web`);
    mkdirSync(`${scope(`${root}/${npm}`)}/pi-remote`);
    expect((await run()).ran).toEqual([
      uninstaller,
      ['pi remove npm:@ygncode/pi-remote', ...flags].join(' '),
      'pi remove npm:@ygncode/pi-web',
    ]);
  });

  it('goes on when the other package has no entry in the settings', async () => {
    symlinkSync(checkout, `${scope(`${root}/agent/npm`)}/pi-web`);
    mkdirSync(`${scope(`${root}/agent/npm`)}/pi-remote`);
    const { ran, shown } = await run({ failing: 'pi-remote' });
    expect(ran.at(-1)).toBe('pi remove npm:@ygncode/pi-web');
    expect(shown).toContain('pi-web is uninstalled');
  });

  it('removes its own package also when the other one stays, and names that', async () => {
    symlinkSync(checkout, `${scope(`${root}/agent/npm`)}/pi-web`);
    mkdirSync(`${scope(`${root}/project/.pi/npm`)}/pi-remote`);
    const { ran, shown } = await run({ failing: 'pi-remote', stuck: true });
    expect(ran.at(-1)).toBe('pi remove npm:@ygncode/pi-web');
    expect(shown).toContain('Try: pi remove npm:@ygncode/pi-remote -l');
    expect(shown).not.toContain('is uninstalled');
  });

  it('ends the terminals last, because it can run in one', async () => {
    symlinkSync(checkout, `${scope(`${root}/agent/npm`)}/pi-web`);
    const { ran } = await run({ output: '→ Removing binary\nterminals to end: keep [^ ]+\\.sock /a$\n' });
    expect(ran).toEqual([
      uninstaller,
      'pi remove npm:@ygncode/pi-web',
      `pkill -u ${process.getuid!()} -f --  keep [^ ]+\\.sock /a$`,
    ]);
  });

  it('ends them on macOS also when it runs in one', async () => {
    symlinkSync(checkout, `${scope(`${root}/agent/npm`)}/pi-web`);
    const platform = vi.spyOn(process, 'platform', 'get').mockReturnValue('darwin');
    const { ran } = await run({ output: 'terminals to end: keep x$\n' }).finally(() => platform.mockRestore());
    expect(ran.at(-1)).toBe(`pkill -a -u ${process.getuid!()} -f --  keep x$`);
  });

  it('mentions the website only when this computer was connected to it', async () => {
    symlinkSync(checkout, `${scope(`${root}/agent/npm`)}/pi-web`);
    expect((await run()).shown).not.toContain('website');
    const { shown } = await run({
      output:
        '\x1b[0;32m→\x1b[0m Removed the key for the piremotecontrol website: /a\n' +
        '→ Removing binary\n\x1b[1;33m⚠\x1b[0m Kept a key for the piremotecontrol website: /b\n' +
        '→ Removed the token of the Telegram bot: /c\n',
    });
    expect(shown).toContain(
      '\nRemoved the key for the piremotecontrol website: /a\nKept a key for the piremotecontrol website: /b\nRemoved the token of the Telegram bot: /c',
    );
    expect(shown).not.toContain('binary');
  });

  it('does nothing until the user confirms', async () => {
    symlinkSync(checkout, `${scope(`${root}/agent/npm`)}/pi-web`);
    const { ran, confirm } = await run({ confirmed: false });
    expect(confirm).toHaveBeenCalledOnce();
    expect(ran).toEqual([]);
  });

  it('does nothing in a pi-web session, which it would end', async () => {
    symlinkSync(checkout, `${scope(`${root}/agent/npm`)}/pi-web`);
    const { ran, confirm, shown } = await run({ mode: 'rpc' });
    expect(confirm).not.toHaveBeenCalled();
    expect(ran).toEqual([]);
    expect(shown).toContain('terminal');
  });

  it('leaves the installed pi-web alone when loaded from a source checkout', async () => {
    mkdirSync(`${scope(`${root}/agent/npm`)}/pi-web`, { recursive: true });
    const { ran, confirm } = await run();
    expect(confirm).not.toHaveBeenCalled();
    expect(ran).toEqual([]);
    expect(packageRemoveArgs(`${root}/project`)).toBeNull();
  });

  it('keeps the package, which has the uninstaller, when the uninstaller fails', async () => {
    symlinkSync(checkout, `${scope(`${root}/agent/npm`)}/pi-web`);
    const { ran, shown } = await run({ failing: 'uninstall.sh' });
    expect(ran).toEqual([uninstaller]);
    expect(shown).toContain('it broke');
  });

  it('gives the command when only the package is left', async () => {
    symlinkSync(checkout, `${scope(`${root}/agent/npm`)}/pi-web`);
    const { shown } = await run({ failing: 'pi remove' });
    expect(shown).toContain('Try: pi remove npm:@ygncode/pi-web');
  });
});
