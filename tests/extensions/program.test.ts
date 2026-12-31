import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import piWebExtension from '../../.pi/extensions/pi-web.ts';
import {
  findProgramGap,
  installProgram,
  isInstallerDenied,
  isOlderRelease,
  isReplacedByPiWeb,
  packageSource,
} from '../../.pi/extensions/lib/program.ts';

let root: string;
let packageRoot: string;
let program: string;

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'pi-web-program-'));
  packageRoot = join(root, 'npm', 'node_modules', '@ygncode', 'pi-web');
  program = join(root, 'bin', 'pi-web');
  mkdirSync(packageRoot, { recursive: true });
  mkdirSync(join(root, 'bin'));
  writeFileSync(join(root, 'npm', 'package.json'), '{}');
  writeFileSync(join(packageRoot, 'package.json'), '{"version":"0.0.1-beta.49"}');
  vi.stubEnv('PI_WEB_INSTALL_DIR', join(root, 'bin'));
  vi.stubEnv('PI_CODING_AGENT_DIR', root);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  rmSync(root, { recursive: true, force: true });
});

/** `installs` is the version the installer leaves behind. */
function fakePi({ version = '', onPath = '', installs = '', installerCode = 0, piCode = 0 } = {}) {
  let installed = version;
  if (version) writeFileSync(program, '');
  const ran: string[] = [];
  const exec = vi.fn(async (cmd: string, args: string[]) => {
    const result = (stdout: string, code = 0) => ({ stdout, stderr: code ? 'it broke' : '', code });
    if (cmd === 'which') return result(onPath);
    if (cmd === program) return result(`${installed}\n`);
    if (cmd !== 'node' && cmd !== 'pi') return result('');
    ran.push([cmd, ...args].join(' ').replace(packageRoot, 'PACKAGE'));
    if (cmd === 'pi') return result('', piCode);
    if (installs) {
      installed = installs;
      writeFileSync(program, '');
    }
    return result('', installerCode);
  });
  return { exec, ran };
}

const INSTALLER = 'node PACKAGE/scripts/run-lifecycle.mjs';

describe('isOlderRelease', () => {
  it.each([
    ['v0.0.1-beta.48', '0.0.1-beta.49', true],
    ['v0.0.1-beta.9', '0.0.1-beta.10', true],
    ['v0.0.1-beta.49', '0.0.1', true],
    ['v0.0.1-beta.49', '0.0.1-beta.49', false],
    ['v0.0.1-beta.50', '0.0.1-beta.49', false],
    ['v0.0.1-beta.48-3-gabc1234', '0.0.1-beta.49', false],
    ['dev', '0.0.1-beta.49', false],
    ['', '0.0.1-beta.49', false],
  ])('%s before %s: %s', (a, b, older) => {
    expect(isOlderRelease(a, b)).toBe(older);
  });
});

describe('findProgramGap', () => {
  it.each([
    ['no program', {}, { wanted: '0.0.1-beta.49', installed: '' }],
    ['an older program', { version: 'v0.0.1-beta.48' }, { wanted: '0.0.1-beta.49', installed: '0.0.1-beta.48' }],
    ['the same version', { version: 'v0.0.1-beta.49' }, null],
    ['a source build', { version: 'v0.0.1-beta.48-3-gabc1234' }, null],
    ['only a standalone install', { onPath: '/usr/local/bin/pi-web' }, null],
  ])('%s', async (_name, options, gap) => {
    expect(await findProgramGap(fakePi(options) as any, packageRoot)).toEqual(gap);
  });

  it('knows a program in the bin folder of the agent folder', async () => {
    writeFileSync(program, '');
    vi.stubEnv('PI_WEB_INSTALL_DIR', join(root, 'elsewhere'));
    expect(await findProgramGap(fakePi() as any, packageRoot)).toBeNull();
  });

  it('ignores a source checkout', async () => {
    expect(await findProgramGap(fakePi() as any)).toBeNull();
  });
});

describe('installProgram', () => {
  it('runs the installer of the package', async () => {
    const pi = fakePi({ installs: 'v0.0.1-beta.49' });
    await installProgram(pi as any, packageRoot);
    expect(pi.ran).toEqual([INSTALLER]);
  });

  it.each([
    ['fails', { installerCode: 1 }, 'it broke'],
    ['leaves no program', {}, 'not installed'],
    ['leaves the old program', { version: 'v0.0.1-beta.48' }, 'still 0.0.1-beta.48'],
  ])('throws when the installer %s', async (_name, options, message) => {
    await expect(installProgram(fakePi(options) as any, packageRoot)).rejects.toThrow(message);
  });
});

describe('/pi-web install', () => {
  it.each([
    ['answers', 401, 'Open it with /web'],
    ['does not answer', 0, 'does not answer. Try /pi-web start'],
  ])('says so when pi-web %s afterwards', async (_name, status, message) => {
    // The version of the package that this extension is in is not known here, so the
    // program gap is given.
    vi.resetModules();
    vi.doMock('../../.pi/extensions/lib/program.ts', async (original) => ({
      ...(await original<object>()),
      findProgramGap: async () => ({ wanted: '0.0.1-beta.49', installed: '' }),
      installProgram: async () => {},
    }));
    vi.stubGlobal('fetch', vi.fn(async () => {
      if (!status) throw new TypeError('refused');
      return new Response('', { status });
    }));
    mkdirSync(join(root, 'pi-web'));
    writeFileSync(join(root, 'pi-web', 'pi-web-state.json'), JSON.stringify({ pid: process.pid, host: '127.0.0.1', port: '4321' }));
    const commands: Record<string, any> = {};
    const notify = vi.fn();
    try {
      (await import('../../.pi/extensions/pi-web.ts')).default({
        exec: fakePi().exec,
        on: vi.fn(),
        registerFlag: vi.fn(),
        registerCommand: (name: string, command: any) => (commands[name] = command),
      } as any);
      await commands['pi-web'].handler('install', { mode: 'tui', hasUI: true, ui: { notify } });
    } finally {
      vi.doUnmock('../../.pi/extensions/lib/program.ts');
      vi.resetModules();
    }
    expect(notify.mock.calls.at(-1)![0]).toContain(message);
  });
});

describe('/pi-web update', () => {
  async function update(options: Parameters<typeof fakePi>[0]) {
    const pi = fakePi(options);
    const commands: Record<string, any> = {};
    vi.stubGlobal('fetch', vi.fn(async () => new Response('', { status: 401 })));
    piWebExtension({
      exec: pi.exec,
      on: vi.fn(),
      registerFlag: vi.fn(),
      registerCommand: (name: string, command: any) => (commands[name] = command),
    } as any);
    const notify = vi.fn();
    const reload = vi.fn();
    await commands['pi-web'].handler('update', { mode: 'tui', ui: { notify }, reload });
    return { ran: pi.ran, reload, shown: notify.mock.calls.map(([text]) => text).join('\n') };
  }
  const PI_INSTALL = 'pi install npm:@ygncode/pi-web@beta';

  it('runs the installer when npm did not', async () => {
    const { ran, shown } = await update({ version: 'v0.0.1-beta.48', installs: 'v0.0.1-beta.49' });
    expect(ran).toEqual([PI_INSTALL, INSTALLER]);
    expect(shown).toContain('pi-web updated');
  });

  it('respects a denial', async () => {
    writeFileSync(join(root, 'npm', 'package.json'), '{"allowScripts":{"@ygncode/pi-web":false}}');
    const { ran, shown } = await update({ version: 'v0.0.1-beta.48', installs: 'v0.0.1-beta.49' });
    expect(ran).toEqual([PI_INSTALL]);
    expect(shown).toContain('denies it');
  });

  it('does not run it again when npm did', async () => {
    const { ran } = await update({ version: 'v0.0.1-beta.49' });
    expect(ran).toEqual([PI_INSTALL]);
  });

  it.each([
    ['pi install fails', { version: 'v0.0.1-beta.48', piCode: 1 }],
    ['the program stays old', { version: 'v0.0.1-beta.48' }],
  ])('reports a failure when %s', async (_name, options) => {
    const { shown, reload } = await update(options);
    expect(shown).toContain('Failed to update pi-web');
    expect(shown).not.toContain('pi-web updated');
    expect(reload).not.toHaveBeenCalled();
  });
});

describe('the package @ygncode/pi-remote', () => {
  let remoteRoot: string;
  let project: string;

  beforeEach(() => {
    remoteRoot = join(root, 'npm', 'node_modules', '@ygncode', 'pi-remote');
    project = join(root, 'project');
    mkdirSync(remoteRoot);
    mkdirSync(join(project, '.pi'), { recursive: true });
    writeFileSync(join(remoteRoot, 'package.json'), '{"version":"0.0.1-beta.49"}');
  });

  const settings = (folder: string, ...packages: unknown[]) =>
    writeFileSync(join(folder, 'settings.json'), JSON.stringify({ packages }));

  it('is what an update of it installs', () => {
    expect(packageSource(remoteRoot)).toBe('npm:@ygncode/pi-remote@beta');
    expect(packageSource(packageRoot)).toBe('npm:@ygncode/pi-web@beta');
    expect(packageSource('/home/me/pi-web')).toBe('npm:@ygncode/pi-web@beta');
  });

  it('notices a missing program, and a denial of its own installer only', async () => {
    expect(await findProgramGap(fakePi() as any, remoteRoot)).toEqual({ wanted: '0.0.1-beta.49', installed: '' });
    writeFileSync(join(root, 'npm', 'package.json'), '{"allowScripts":{"@ygncode/pi-remote":false}}');
    expect(isInstallerDenied(remoteRoot)).toBe(true);
    expect(isInstallerDenied(packageRoot)).toBe(false);
  });

  /** A pi-web in this folder, as pi or the user puts it there. */
  const putPiWeb = (folder: string) => {
    mkdirSync(folder, { recursive: true });
    writeFileSync(join(folder, 'package.json'), '{"name":"@ygncode/pi-web","version":"0.0.1-beta.49"}');
  };

  it.each([
    ['alone', 'npm:@ygncode/pi-remote@beta', false],
    ['with pi-web', 'npm:@ygncode/pi-web@beta', true],
    ['with pi-web without a version', 'npm:@ygncode/pi-web', true],
    ['with a pi-web that has only its skills off', { source: 'npm:@ygncode/pi-web@beta', skills: [] }, true],
    ['with a pi-web whose extensions are off', { source: 'npm:@ygncode/pi-web', extensions: [] }, false],
    ['with a pattern that may match nothing', { source: 'npm:@ygncode/pi-web', extensions: ['x.ts'] }, false],
    ['with a space in the source', 'npm: @ygncode/pi-web', true],
    ['with one that is off by a pattern', { source: 'npm:@ygncode/pi-web', extensions: ['!**/*'] }, false],
    ['with a pi-web that is not loaded', { source: 'npm:@ygncode/pi-web', autoload: false }, false],
    ['with a package of a similar name', 'npm:@ygncode/pi-web-x', false],
    ['with pi-web from git', 'git:github.com/ygncode/pi-web@v0.0.1', true],
    ['with pi-web from git over https', 'https://github.com/ygncode/pi-web.git', true],
    ['with pi-web from git over ssh', 'git:git@github.com:ygncode/pi-web', true],
    ['with a checkout of pi-web', './checkout', true],
    ['with another folder', './project', false],
  ])('%s: replaced by pi-web is %s', (_name, entry, replaced) => {
    putPiWeb(packageRoot);
    putPiWeb(join(root, 'git', 'github.com', 'ygncode', 'pi-web'));
    putPiWeb(join(root, 'checkout'));
    settings(root, 'npm:@ygncode/pi-remote@beta', entry);
    expect(isReplacedByPiWeb(remoteRoot, project)).toBe(replaced);
    expect(isReplacedByPiWeb(packageRoot, project)).toBe(false);
  });

  it('does its work while pi-web is not installed', () => {
    settings(root, 'npm:@ygncode/pi-web');
    rmSync(packageRoot, { recursive: true });
    expect(isReplacedByPiWeb(remoteRoot, project)).toBe(false);
  });

  // Whether pi loads what a project names depends on the user's trust, which is not known yet.
  it('does its work when only a project names pi-web', () => {
    settings(join(project, '.pi'), 'npm:@ygncode/pi-web');
    putPiWeb(join(project, '.pi', 'npm', 'node_modules', '@ygncode', 'pi-web'));
    expect(isReplacedByPiWeb(remoteRoot, project)).toBe(false);
  });

  it.each([
    [{ source: 'npm:@ygncode/pi-web', extensions: [] }, false],
    [{ source: 'npm:@ygncode/pi-web', autoload: false, extensions: ['!**/*'] }, false],
    ['npm:@ygncode/pi-web', true],
    [{ source: 'npm:other', extensions: [] }, true],
  ])('with pi-web of the user and %j in the project: %s', (entry, replaced) => {
    putPiWeb(packageRoot);
    settings(root, 'npm:@ygncode/pi-web');
    settings(join(project, '.pi'), entry);
    expect(isReplacedByPiWeb(remoteRoot, project)).toBe(replaced);
  });

  it.each(['', 'not json', '{}', '{"packages":[null]}'])('works with the settings %j', (content) => {
    writeFileSync(join(root, 'settings.json'), content);
    expect(isReplacedByPiWeb(remoteRoot, project)).toBe(false);
  });

  it.each(['tui', 'rpc'])('registers nothing beside pi-web but a notice (%s)', async (mode) => {
    const argv = process.argv;
    process.argv = ['pi', '--mode', mode];
    vi.resetModules();
    vi.doMock('../../.pi/extensions/lib/program.ts', async (original) => ({
      ...(await original<object>()),
      isReplacedByPiWeb: () => true,
    }));
    const handlers: Record<string, any> = {};
    // Anything else that an extension calls is missing here, and throws.
    const pi = { on: (name: string, handler: any) => (handlers[name] = handler) } as any;
    try {
      (await import('../../.pi/extensions/pi-web.ts')).default(pi);
      (await import('../../.pi/extensions/pi-ask.ts')).default(pi);
    } finally {
      process.argv = argv;
      vi.doUnmock('../../.pi/extensions/lib/program.ts');
      vi.resetModules();
    }
    expect(Object.keys(handlers)).toEqual(['session_start']);
    const ui = { notify: vi.fn(), setStatus: vi.fn() };
    handlers.session_start({}, { mode, ui });
    const shown = mode === 'rpc' ? ui.setStatus.mock.calls[0][1] : ui.notify.mock.calls[0][0];
    expect(shown).toContain('pi remove npm:@ygncode/pi-remote');
  });
});

describe('the notice at the start of pi', () => {
  async function start(mode: string, options: Parameters<typeof fakePi>[0], setStatus = vi.fn()) {
    const pi = fakePi(options);
    vi.stubGlobal('fetch', vi.fn(async () => new Response('', { status: 401 })));
    vi.resetModules();
    vi.doMock('../../.pi/extensions/lib/program.ts', async (original) => {
      const actual = await original<typeof import('../../.pi/extensions/lib/program.ts')>();
      return { ...actual, findProgramGap: () => actual.findProgramGap(pi as any, packageRoot) };
    });
    const { default: extension } = await import('../../.pi/extensions/pi-web.ts');
    const handlers: Record<string, any> = {};
    extension({
      exec: pi.exec,
      on: (name: string, handler: any) => (handlers[name] = handler),
      registerFlag: vi.fn(),
      registerCommand: vi.fn(),
    } as any);
    const ui = { notify: vi.fn(), setStatus };
    await handlers.session_start(
      { reason: 'startup' },
      { mode, ui, sessionManager: { getSessionFile: () => undefined } },
    );
    await new Promise((resolve) => setTimeout(resolve, 0));
    vi.doUnmock('../../.pi/extensions/lib/program.ts');
    return { ui, ran: pi.ran };
  }

  it('names the command in a terminal and installs nothing by itself', async () => {
    const { ui, ran } = await start('tui', {});
    expect(ui.notify).toHaveBeenCalledWith(expect.stringContaining('Run /pi-web install'), 'warning');
    expect(ran).toEqual([]);
  });

  it('is a status in a browser session', async () => {
    const { ui } = await start('rpc', { version: 'v0.0.1-beta.48' });
    expect(ui.setStatus).toHaveBeenCalledWith('pi-web', expect.stringContaining('in a terminal'));
  });

  it('does not end pi when the session is replaced meanwhile', async () => {
    const unhandled = vi.fn();
    process.on('unhandledRejection', unhandled);
    try {
      await start('rpc', {}, () => {
        throw new Error('This extension ctx is stale');
      });
      await new Promise((resolve) => setTimeout(resolve, 10));
      expect(unhandled).not.toHaveBeenCalled();
    } finally {
      process.off('unhandledRejection', unhandled);
    }
  });

  it('says nothing when the program matches', async () => {
    const { ui } = await start('tui', { version: 'v0.0.1-beta.49' });
    expect(ui.notify).not.toHaveBeenCalled();
  });
});
