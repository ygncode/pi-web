// pi-web versions and updates of every machine. The hub runs an update itself,
// so this only starts one and follows it; closing the page does not stop it.
import { getJSON } from '../../shared/api.js';
import { t } from '../../shared/i18n.js';
import { cleanVersion } from '../../shared/version.js';

const POLL_MS = 1500;
// Longer than the hub takes to restart, also on a slow computer.
const HUB_RETURN_MS = 180_000;
const POLL_TIMEOUT_MS = 10_000;
// The hub waits up to 35 seconds for a machine to look for a release.
const VERSIONS_TIMEOUT_MS = 60_000;
const SHOW_RESULT_MS = 60 * 60_000;
const SUCCESSFUL = new Set(['updated', 'up_to_date']);

export class MachineUpdates {
  versions = $state.raw([]);
  run = $state.raw(null);
  checking = $state(false);
  error = $state('');

  active = $derived(!!this.run && !this.run.finishedAt);
  updatable = $derived(this.versions.filter(canUpdate));

  #timer = null;
  #stopped = false;
  #reload;

  constructor({ reload }) {
    this.#reload = reload;
  }

  async start() {
    await Promise.all([this.loadVersions(), this.#follow()]);
  }

  stop() {
    this.#stopped = true;
    clearTimeout(this.#timer);
  }

  // `check` makes every machine look for a new release now.
  async loadVersions({ check = false } = {}) {
    this.checking = true;
    try {
      const { machines } = await getJSON('/api/machines/versions', {
        fetchImpl: (url, init) =>
          fetch(url, {
            ...init,
            method: check ? 'POST' : 'GET',
            signal: AbortSignal.timeout(VERSIONS_TIMEOUT_MS),
          }),
      });
      this.versions = machines;
      this.error = '';
      return true;
    } catch (err) {
      this.error = t('machines.versionsFailed', { error: err.message });
      return false;
    } finally {
      this.checking = false;
    }
  }

  version(id) {
    return this.versions.find((machine) => machine.id === id);
  }

  // `machines` are the versions the user was shown when confirming.
  async update(machines) {
    this.error = '';
    let response, update, error;
    try {
      response = await fetch('/api/machines/update', {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          machines: machines.map(({ id, runningSessions, openTerminals, canRestart }) => ({
            id,
            // The warning names nothing where nothing will be restarted.
            stopSessions: canRestart === false ? [] : runningSessions,
            endTerminals: canRestart === false ? [] : openTerminals,
          })),
        }),
      });
      ({ update, error } = await response.json());
    } catch (err) {
      // The answer was lost, but the update may have started. Never ask twice.
      await this.#follow();
      if (!this.active) throw err;
      return;
    }
    // 409: another tab was faster, so follow its update.
    if (update && (response.ok || response.status === 409)) this.run = update;
    if (!response.ok && !this.active) throw new Error(error || `HTTP ${response.status}`);
    this.#schedule();
  }

  #schedule(lostSince = 0) {
    clearTimeout(this.#timer);
    if (this.active && !this.#stopped) {
      this.#timer = setTimeout(() => this.#follow(lostSince), POLL_MS);
    }
  }

  async #follow(lostSince = 0) {
    const wasActive = this.active;
    const finishedBefore = this.#finishedCount();
    try {
      const { update } = await getJSON('/api/machines/update', {
        fetchImpl: (url, init) =>
          fetch(url, { ...init, signal: AbortSignal.timeout(POLL_TIMEOUT_MS) }),
      });
      this.run = update;
    } catch {
      // Expected while the hub itself restarts.
      const since = lostSince || Date.now();
      if (wasActive && Date.now() - since > HUB_RETURN_MS) this.error = t('machines.updateLost');
      this.#schedule(since);
      return;
    }
    if (this.#stopped) return;
    if (wasActive) this.error = '';
    if (wasActive && !this.active) {
      const hub = this.run?.machines.find((machine) => machine.id === '');
      if (hub?.result === 'updated') {
        this.#reload(); // the page is still the old version's
        return;
      }
      await this.loadVersions();
    } else if (this.#finishedCount() > finishedBefore) {
      await this.loadVersions();
    }
    this.#schedule();
  }

  #finishedCount() {
    return this.run?.machines.filter((machine) => machine.state === 'done').length || 0;
  }

  // What to say about a machine in the current or a recent update.
  progress(id) {
    const machine = this.run?.machines.find((entry) => entry.id === id);
    if (!machine) return null;
    // A machine can come back with a release even newer than the one expected.
    const installed = machine.result === 'updated' && machine.version;
    const values = {
      version: cleanVersion(installed || machine.to),
      current: cleanVersion(machine.version),
    };
    if (machine.state !== 'done') {
      return { text: t(`machines.updateStep.${machine.state}`, values), busy: true };
    }
    if (!this.active) {
      const isOld = Date.now() - Date.parse(this.run.finishedAt) > SHOW_RESULT_MS;
      // It can come back, or be restarted by hand, after the update gave up.
      const version = this.version(id);
      const solved = !!version?.latest && !version.hasUpdate && !version.isDev && !version.error;
      if (isOld || (solved && !SUCCESSFUL.has(machine.result))) return null;
    }
    const key =
      machine.installed && ['sessions_running', 'terminal_opened'].includes(machine.result)
        ? `${machine.result}_installed`
        : machine.result;
    return {
      text: [t(`machines.updateResult.${key}`, values), machine.error].filter(Boolean).join('\n'),
      error: !SUCCESSFUL.has(machine.result) && machine.result !== 'restart_needed',
    };
  }
}

const UNREACHABLE = new Set(['offline', 'unauthorized', 'unsupported']);

export function canUpdate(version) {
  return !!version?.hasUpdate && !version.isDev && !UNREACHABLE.has(version.error);
}

// Why "Update all" leaves a machine out, or '' when it has nothing to update.
function skipReason(version) {
  if (version.isDev) return t('machines.devBuild');
  if (version.error === 'unsupported') return t('machines.status.outdated');
  if (version.error === 'check_failed') return t('version.couldNotCheck');
  return version.error ? t(`machines.status.${version.error}`) : '';
}

// The text of the confirmation, one fact per paragraph.
export function updateWarning(targets, skipped = []) {
  const ordered = [...targets.filter(({ id }) => id), ...targets.filter(({ id }) => !id)];
  const names = ordered.map(({ name }) => name).join(', ');
  const lines = [`${t('machines.confirmRestart')} ${t('machines.confirmBackground')}`];
  if (targets.length > 1) lines.unshift(t('machines.confirmOrder', { names }));
  for (const { name, runningSessions, openTerminals, backgroundJobs, canRestart } of ordered) {
    if (canRestart === false) continue;
    if (runningSessions.length) {
      lines.push(t('machines.confirmSessions', { name, count: runningSessions.length }));
    }
    // Left out by a version that does not report them.
    if (openTerminals?.length) {
      lines.push(t('machines.confirmTerminals', { name, count: openTerminals.length }));
    }
    if (backgroundJobs) lines.push(t('machines.confirmJobs', { name, count: backgroundJobs }));
  }
  const namesWhere = (value) =>
    ordered
      .filter(({ canRestart }) => canRestart === value)
      .map(({ name }) => name)
      .join(', ');
  const [notServices, unknown] = [namesWhere(false), namesWhere(undefined)];
  if (notServices) lines.push(t('machines.confirmNoService', { names: notServices }));
  if (unknown) lines.push(t('machines.confirmServiceUnknown', { names: unknown }));
  for (const version of skipped) {
    const reason = skipReason(version);
    if (reason) lines.push(t('machines.confirmSkipped', { name: version.name, reason }));
  }
  return lines.join('\n\n');
}
