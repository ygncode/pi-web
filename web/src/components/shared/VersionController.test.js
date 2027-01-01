import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/svelte';
import VersionController from './VersionController.svelte';
import { machinesStore } from '../../shared/machines-store.svelte.js';
import { openVersionModal } from '../../shared/version.js';

function jsonResponse(body, ok = true, status = 200) {
  return Promise.resolve({ ok, status, json: () => Promise.resolve(body) });
}

beforeEach(() => {
  document.body.innerHTML =
    '<button data-version-row data-action="version"><span>pi-web</span><span class="version-status" data-version-status>…</span></button>';
});

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

describe('VersionController', () => {
  it('populates the status label from /api/version', async () => {
    const fetchImpl = vi.fn(() =>
      jsonResponse({ current: '1.0.0', latest: '1.1.0', hasUpdate: true }),
    );
    render(VersionController, { props: { fetchImpl } });
    await waitFor(() =>
      expect(document.querySelector('[data-version-status]').textContent).toBe('v1.0.0 → v1.1.0'),
    );
    expect(document.querySelector('[data-version-status]').classList.contains('has-update')).toBe(
      true,
    );
  });

  it('opens a dev-build modal through the shared bridge', async () => {
    const fetchImpl = vi.fn(() =>
      jsonResponse({
        current: 'v0.0.1-beta.24-3-gd7e8bf2-dirty',
        isDev: true,
        hasUpdate: false,
        latest: '0.0.1-beta.24',
      }),
    );
    render(VersionController, { props: { fetchImpl } });
    await waitFor(() =>
      expect(document.querySelector('[data-version-status]').textContent).toBe('v0.0.1-beta.24'),
    );
    openVersionModal();
    expect(await screen.findByText(/local development build/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Check for updates' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Update & Restart' })).not.toBeInTheDocument();
  });

  it('shows an inline loading state while a manual check is in flight', async () => {
    let resolveCheck;
    const fetchImpl = vi.fn((url) => {
      if (String(url).includes('check-update'))
        return new Promise((resolve) => {
          resolveCheck = resolve;
        });
      return jsonResponse({ current: '1.0.0', latest: '1.0.0', hasUpdate: false });
    });
    render(VersionController, { props: { fetchImpl, minCheckMs: 0 } });
    await waitFor(() =>
      expect(document.querySelector('[data-version-status]').textContent).toBe('v1.0.0'),
    );
    openVersionModal();
    const checkBtn = await screen.findByRole('button', { name: 'Check for updates' });
    await fireEvent.click(checkBtn);
    expect(checkBtn).toHaveClass('is-loading');
    expect(checkBtn).toHaveTextContent('Checking…');
    expect(checkBtn).toBeDisabled();
    expect(document.querySelector('.version-modal-status').hidden).toBe(true);
    resolveCheck({
      ok: true,
      status: 200,
      json: () => Promise.resolve({ current: '1.0.0', latest: '1.0.0', hasUpdate: false }),
    });
  });

  it('renders an update modal with an Update button', async () => {
    const fetchImpl = vi.fn(() =>
      jsonResponse({ current: '1.0.0', latest: '1.1.0', hasUpdate: true, changelog: '- new' }),
    );
    render(VersionController, { props: { fetchImpl } });
    await waitFor(() =>
      expect(document.querySelector('[data-version-status]').textContent).toContain('v1.1.0'),
    );
    openVersionModal();
    expect(await screen.findByRole('button', { name: 'Update & Restart' })).toBeInTheDocument();
  });
});

describe('what an update stops', () => {
  const UPDATE = { current: '1.0.0', latest: '1.1.0', hasUpdate: true, canRestart: true };
  let running; // session ids, or null when the count cannot be read
  let terminals; // that end with pi-web, or null when it does not say
  let survives; // whether a keeper holds the sessions
  let jobs; // background jobs of an idle session
  let writes;
  let onInstall;
  let version;

  const fetchImpl = (url, { method } = {}) => {
    if (method === 'POST') writes.push(url);
    if (url === '/api/metrics') {
      if (!running) return jsonResponse({ error: 'made up' }, false, 500);
      const survives_restart = survives || undefined;
      const workers = running.map((id) => ({ session_id: id, state: 'running', survives_restart }));
      const quiet = {
        session_id: 'quiet',
        state: 'idle',
        survives_restart,
        ...(jobs && { background_jobs: jobs }),
      };
      return jsonResponse({ workers: [...workers, quiet], ...(terminals && { terminals }) });
    }
    if (url === '/api/update') onInstall();
    if (url === '/api/restart') return jsonResponse({ error: 'end of test' }, false, 409);
    return jsonResponse(version);
  };

  beforeEach(() => {
    running = [];
    jobs = 0;
    terminals = [];
    survives = false;
    writes = [];
    onInstall = () => {};
    version = UPDATE;
    machinesStore.self = { name: 'mini' };
    machinesStore.machines = [];
    machinesStore.loaded = true;
  });

  afterEach(() => {
    machinesStore.self = { name: '' };
    machinesStore.machines = [];
    machinesStore.loaded = false;
  });

  const updateButton = () => screen.getByRole('button', { name: 'Update & Restart' });
  const restartButton = () => screen.getByRole('button', { name: 'Restart' });
  const BACKGROUND = 'Programs that pi started in the background may end too.';
  // What it says besides the sentence that is always there.
  const notice = () =>
    document.querySelector('.version-update-notice').textContent.replace(BACKGROUND, '').trim();

  async function openWindow() {
    render(VersionController, { props: { fetchImpl } });
    await waitFor(() =>
      expect(document.querySelector('[data-version-status]').textContent).toContain('v1.1.0'),
    );
    openVersionModal();
    await waitFor(() => expect(updateButton()).toBeEnabled());
  }

  it('says only that background programs may end with one machine and nothing running', async () => {
    await openWindow();
    expect(notice()).toBe('');
    expect(updateButton()).toHaveAccessibleDescription(BACKGROUND);
  });

  it('counts the running sessions, without a name when there is one machine', async () => {
    running = ['a', 'b'];
    await openWindow();
    expect(notice()).toBe('Running sessions that will be stopped: 2.');
    expect(updateButton()).toHaveAccessibleDescription(expect.stringContaining(notice()));
  });

  it('does not name what goes on while pi-web restarts', async () => {
    running = ['a', 'b'];
    jobs = 2;
    survives = true;
    await openWindow();
    expect(notice()).toBe('');
    running = ['a', 'b', 'started meanwhile'];
    await fireEvent.click(updateButton());
    await waitFor(() => expect(writes).toEqual(['/api/update', '/api/restart']));
  });

  it('counts the background jobs, and updates all the same', async () => {
    jobs = 2;
    await openWindow();
    expect(notice()).toBe('Background jobs that may end: 2.');
    await fireEvent.click(updateButton());
    await waitFor(() => expect(writes).toEqual(['/api/update', '/api/restart']));
  });

  it('names this pi-web when there are several machines', async () => {
    machinesStore.machines = [{ id: 'pirc', name: 'pirc' }];
    await openWindow();
    expect(notice()).toBe('Update pi-web on mini?');

    running = ['a'];
    await fireEvent.click(screen.getByRole('button', { name: 'Later' }));
    openVersionModal();
    await waitFor(() =>
      expect(notice()).toMatch(
        /^Update pi-web on mini\?\s*Running sessions that will be stopped: 1\.$/,
      ),
    );
  });

  it.each([
    [
      'no service runs pi-web',
      false,
      /^pi-web does not run as a service\. After the restart it stays off/,
    ],
    ['it is unknown whether one does', undefined, /^If you started pi-web by hand, it stays off/],
  ])('warns that pi-web stays off when %s', async (_, canRestart, warning) => {
    version = { ...UPDATE, canRestart };
    await openWindow();
    expect(notice()).toMatch(warning);
    expect(updateButton()).toHaveAccessibleDescription(warning);
  });

  it('warns about the sessions and the missing service together', async () => {
    version = { ...UPDATE, canRestart: false };
    running = ['a'];
    await openWindow();
    expect(notice()).toMatch(/will be stopped: 1\.\s*pi-web does not run as a service\./);
  });

  it('says so when the count cannot be read, and can still update', async () => {
    running = null;
    await openWindow();
    expect(notice()).toMatch(/^Could not check for running sessions/);
    await fireEvent.click(updateButton());
    await waitFor(() => expect(writes).toEqual(['/api/update', '/api/restart']));
  });

  it('cannot be started before the count is known', async () => {
    let answer;
    const slowMetrics = (url, init) =>
      url === '/api/metrics' ? new Promise((resolve) => (answer = resolve)) : fetchImpl(url, init);
    render(VersionController, { props: { fetchImpl: slowMetrics } });
    openVersionModal();
    expect(await screen.findByRole('button', { name: 'Update & Restart' })).toBeDisabled();
    answer(await jsonResponse({ workers: [], terminals: [] }));
    await waitFor(() => expect(updateButton()).toBeEnabled());
  });

  it('says that it is checking while a count takes long', async () => {
    let answer;
    let isSlow = false;
    const slow = (url, init) =>
      isSlow && url === '/api/metrics'
        ? new Promise((resolve) => (answer = resolve))
        : fetchImpl(url, init);
    render(VersionController, { props: { fetchImpl: slow } });
    openVersionModal();
    await screen.findByRole('button', { name: 'Update & Restart' });
    await waitFor(() => expect(updateButton()).toBeEnabled());
    isSlow = true;
    await fireEvent.click(updateButton());
    expect(await screen.findByText('Checking…')).toBeVisible();
    isSlow = false;
    answer(await jsonResponse({ workers: [], terminals: [] }));
    await waitFor(() => expect(writes).toEqual(['/api/update', '/api/restart']));
    expect(screen.queryByText('Checking…')).not.toBeInTheDocument();
  });

  it('does not stop a session that started after the warning', async () => {
    running = ['a'];
    await openWindow();
    running = ['a', 'new'];
    await fireEvent.click(updateButton());
    expect(await screen.findByText(/^Not updated: a session started/)).toBeInTheDocument();
    expect(notice()).toBe('Running sessions that will be stopped: 2.');
    expect(writes).toEqual([]);

    await fireEvent.click(updateButton());
    await waitFor(() => expect(writes).toEqual(['/api/update', '/api/restart']));
  });

  it('does not update when the count can no longer be read', async () => {
    await openWindow();
    running = null;
    await fireEvent.click(updateButton());
    expect(await screen.findByText(/^Could not check for running sessions/)).toBeInTheDocument();
    expect(writes).toEqual([]);
  });

  it.each([
    ['a session starts', ['new'], /^v1\.1\.0 is installed, but pi-web was not restarted/],
    ['the count is lost', null, /^v1\.1\.0 is installed, but pi-web did not restart/],
  ])('does not restart when %s during the install', async (_, afterInstall, message) => {
    onInstall = () => (running = afterInstall);
    await openWindow();
    await fireEvent.click(updateButton());
    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(writes).toEqual(['/api/update']);

    // Installed already, so the next press only restarts.
    await fireEvent.click(restartButton());
    expect(await screen.findByText(/^v1\.1\.0 is installed, but the restart failed/)).toBeVisible();
    expect(writes).toEqual(['/api/update', '/api/restart']);
  });

  it('counts the open terminals, below the sessions', async () => {
    terminals = ['t1', 't2', 't3'];
    await openWindow();
    expect(notice()).toBe('Open terminals that will be ended: 3.');
    expect(updateButton()).toHaveAccessibleDescription(expect.stringContaining(notice()));

    running = ['a'];
    await fireEvent.click(screen.getByRole('button', { name: 'Later' }));
    openVersionModal();
    await waitFor(() =>
      expect(notice()).toMatch(/will be stopped: 1\.\s*Open terminals that will be ended: 3\.$/),
    );
  });

  it('says so when the terminals cannot be read, and can still update', async () => {
    terminals = null;
    await openWindow();
    expect(notice()).toMatch(/^Could not check for open terminals/);
    await fireEvent.click(updateButton());
    await waitFor(() => expect(writes).toEqual(['/api/update', '/api/restart']));
  });

  it('does not end a terminal that was opened after the warning', async () => {
    terminals = ['t1'];
    await openWindow();
    terminals = ['t2'];
    await fireEvent.click(updateButton());
    expect(await screen.findByText(/^Not updated: a terminal was opened/)).toBeInTheDocument();
    expect(notice()).toBe('Open terminals that will be ended: 1.');
    expect(writes).toEqual([]);

    await fireEvent.click(updateButton());
    await waitFor(() => expect(writes).toEqual(['/api/update', '/api/restart']));
  });

  it('does not restart when a terminal is opened during the install', async () => {
    onInstall = () => (terminals = ['t1']);
    await openWindow();
    await fireEvent.click(updateButton());
    expect(
      await screen.findByText(/^v1\.1\.0 is installed, .*: a terminal was opened meanwhile/),
    ).toBeVisible();
    expect(writes).toEqual(['/api/update']);
    await fireEvent.click(restartButton());
    await waitFor(() => expect(writes).toEqual(['/api/update', '/api/restart']));
  });

  async function installWithoutRestart() {
    onInstall = () => (running = ['new']);
    await openWindow();
    await fireEvent.click(updateButton());
    await screen.findByText(/^v1\.1\.0 is installed, but pi-web was not restarted/);
  }

  async function reopen() {
    await fireEvent.click(screen.getByRole('button', { name: 'Later' }));
    openVersionModal();
    await waitFor(() => expect(screen.getByRole('button', { name: /Restart$/ })).toBeEnabled());
  }

  it('checks the sessions before it only restarts', async () => {
    await installWithoutRestart();
    running = ['new', 'newer'];
    await fireEvent.click(restartButton());
    await waitFor(() => expect(notice()).toBe('Running sessions that will be stopped: 2.'));
    expect(
      await screen.findByText(/^v1\.1\.0 is installed, but pi-web was not restarted/),
    ).toBeVisible();
    expect(writes).toEqual(['/api/update']);
  });

  it('asks to restart the named machine, not to update it', async () => {
    machinesStore.machines = [{ id: 'pirc', name: 'pirc' }];
    await installWithoutRestart();
    expect(notice()).toMatch(/^Restart pi-web on mini\?/);
  });

  it('still says that the version is installed after closing the window', async () => {
    await installWithoutRestart();
    await reopen();
    expect(screen.getByText(/^v1\.1\.0 is installed, but pi-web did not restart/)).toBeVisible();
    await fireEvent.click(restartButton());
    await waitFor(() => expect(writes).toEqual(['/api/update', '/api/restart']));
  });

  it('shows an error when it cannot check for updates', async () => {
    const failingCheck = (url, init) =>
      url === '/api/check-update' ? jsonResponse({}, false, 502) : fetchImpl(url, init);
    version = { current: '1.1.0', latest: '1.1.0', hasUpdate: false };
    render(VersionController, { props: { fetchImpl: failingCheck, minCheckMs: 0 } });
    openVersionModal();
    await fireEvent.click(await screen.findByRole('button', { name: 'Check for updates' }));
    expect(await screen.findByText('Could not check for updates.')).toHaveClass('error');
  });

  it('installs again when a newer version is out', async () => {
    await installWithoutRestart();
    version = { ...UPDATE, latest: '1.2.0' };
    await reopen();
    await screen.findByText('v1.0.0 → v1.2.0', { selector: 'strong' });
    await fireEvent.click(updateButton());
    await waitFor(() => expect(writes).toEqual(['/api/update', '/api/update', '/api/restart']));
  });

  it('forgets the install once pi-web runs that version', async () => {
    await installWithoutRestart();
    version = { current: '1.1.0', latest: '1.1.0', hasUpdate: false };
    await fireEvent.click(screen.getByRole('button', { name: 'Later' }));
    openVersionModal();
    expect(await screen.findByText("You're on the latest version.")).toBeVisible();
    await waitFor(() => expect(screen.queryByText(/is installed, but/)).not.toBeInTheDocument());
  });
});
