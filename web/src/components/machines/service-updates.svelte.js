// On the piremotecontrol website: updates of the connected machines. Each machine
// updates itself (/api/self-update); this only asks it to and follows it. The website
// has no part in it but passing the requests on.
import { t } from '../../shared/i18n.js';
import { apiUrl } from '../../shared/machine.js';
import { cleanVersion } from '../../shared/version.js';

const POLL_MS = 3000;
// Something else has to finish first, which can take hours.
const WAITING_POLL_MS = 15_000;
const REQUEST_TIMEOUT_MS = 20_000;
// The machine gives a new version 2 minutes, and then needs time to go back.
const RETURN_MS = 5 * 60_000;
const SHOW_RESULT_MS = 60 * 60_000;
const SUCCESSFUL = new Set(['updated', 'up_to_date']);

const TOLD_KEY = 'pi-web:v1:service:updates-told';

/** Whether this browser has said that the website can start updates. */
export function updatesTold() {
  try {
    return localStorage.getItem(TOLD_KEY) === '1';
  } catch {
    return false;
  }
}

export function markUpdatesTold() {
  try {
    localStorage.setItem(TOLD_KEY, '1');
  } catch {} // Said again on the next visit.
}

/** The website says of a connected machine which form of the request it knows. */
export const knowsUpdates = (machine) => machine.status !== 'offline' && machine.update === 1;

const REASONS = {
  pinned: 'service.updateRefused.pinned',
  no_service: 'service.updateRefused.noService',
  service_unknown: 'service.updateRefused.noService',
  installed_elsewhere: 'service.updateRefused.installedElsewhere',
  did_not_start: 'service.updateRefused.didNotStart',
  too_often: 'service.updateRefused.tooOften',
  busy: 'service.updateRefused.busy',
  not_saved: 'service.updateRefused.notSaved',
};

/** Why a machine takes no update from here, in words. */
export const refusedText = (code, version = '') =>
  t(REASONS[code] || 'service.updateRefused.other', { version: cleanVersion(version) });

export class ServiceUpdates {
  // By machine id: what the machine answered last.
  statuses = $state.raw({});
  // By machine id: what this page has to say, such as a lost connection.
  notes = $state.raw({});
  // The machines of "Update all" whose turn has not come.
  queued = $state.raw([]);
  busy = $state(false);

  #timers = {};
  #lostSince = {};
  #stopped = false;
  #fetch;
  #onFinished;

  // `onFinished` is called when an update came to its end.
  constructor({ fetchImpl = (...args) => fetch(...args), onFinished = () => {} } = {}) {
    this.#fetch = fetchImpl;
    this.#onFinished = onFinished;
  }

  stop() {
    this.#stopped = true;
    for (const timer of Object.values(this.#timers)) clearTimeout(timer);
  }

  async load(machines) {
    await Promise.all(
      machines
        .filter((machine) => knowsUpdates(machine) && !this.statuses[machine.id])
        .map(({ id }) => this.#refresh(id)),
    );
  }

  canUpdate(id) {
    const status = this.statuses[id];
    return !!status?.hasUpdate && !status.refused && !this.isActive(id);
  }

  isActive(id) {
    const job = this.statuses[id]?.job;
    return !!job && job.state !== 'done';
  }

  /** Asks again, for a dialog that names what runs. */
  async refreshNow(id) {
    await this.#refresh(id);
    return this.statuses[id];
  }

  // `status` is what the user was shown: only that may be stopped.
  async update(id, when, status) {
    this.#note(id, '');
    const stops = when === 'now';
    try {
      const { ok, body } = await this.#request(id, 'POST', {
        when,
        stopSessions: stops ? status.runningSessions.map((session) => session.id) : [],
        endTerminals: stops ? status.openTerminals : [],
      });
      this.#keep(id, body);
      if (!ok) this.#note(id, this.#refusal(body), true);
      return ok;
    } catch {
      // The answer was lost, but the update may have started. Never ask twice.
      await this.#refresh(id);
      if (this.isActive(id)) return true;
      this.#note(id, t('service.updateNoAnswer'), true);
      return false;
    }
  }

  async cancelWait(id) {
    try {
      const { body } = await this.#request(id, 'DELETE');
      this.#keep(id, body);
    } catch {
      this.#note(id, t('service.updateNoAnswer'), true);
    }
  }

  /**
   * One machine after the other: the next only once the one before is back on the new
   * version. A failure, or leaving the page, stops the rest.
   */
  async updateAll(targets, when) {
    this.busy = true;
    this.queued = targets.map(({ id }) => id);
    try {
      for (const { id, status } of targets) {
        this.queued = this.queued.filter((other) => other !== id);
        const started = await this.update(id, when, status);
        const isDone = started && (await this.#finished(id));
        if (this.#stopped) return;
        if (!isDone) {
          for (const other of this.queued) {
            this.#note(other, t('machines.updateResult.not_started'), true);
          }
          return;
        }
      }
    } finally {
      this.queued = [];
      this.busy = false;
    }
  }

  /** What to say about a machine, or null. */
  progress(id) {
    if (this.queued.includes(id)) return { text: t('machines.updateStep.waiting'), busy: true };
    if (this.notes[id]) return this.notes[id];
    const job = this.statuses[id]?.job;
    if (!job) return null;
    const values = {
      version: cleanVersion((job.result === 'updated' && job.version) || job.to),
      current: cleanVersion(job.version),
    };
    if (job.state === 'waiting') {
      return { text: this.#waitingText(id), busy: true, waits: true };
    }
    if (job.state !== 'done') {
      const step = job.state === 'installing' && !job.to ? 'checking' : job.state;
      return { text: t(`machines.updateStep.${step}`, values), busy: true };
    }
    if (Date.now() - Date.parse(job.finishedAt) > SHOW_RESULT_MS) return null;
    const text =
      job.result === 'not_idle'
        ? t('service.updateNotIdle')
        : t(`machines.updateResult.${job.result}`, values);
    return {
      // A code that this page does not know yet.
      text: text.startsWith('machines.') ? refusedText(job.result, job.to) : text,
      error: !SUCCESSFUL.has(job.result),
    };
  }

  #waitingText(id) {
    return [t('service.updateWaits'), ...whatRuns(this.statuses[id])].join('\n');
  }

  #refusal(body) {
    const key = `machines.updateResult.${body?.code}`;
    if (['sessions_running', 'terminal_opened'].includes(body?.code)) return t(key);
    return refusedText(body?.code, body?.latest);
  }

  async #request(id, method, body) {
    const response = await this.#fetch(apiUrl('/api/self-update', id), {
      method,
      headers: { Accept: 'application/json', ...(body && { 'Content-Type': 'application/json' }) },
      ...(body && { body: JSON.stringify(body) }),
      cache: 'no-store',
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    const answer = await response.json();
    // Only the machine itself answers with its version. The rest is the website.
    if (typeof answer?.version !== 'string') throw new Error(`HTTP ${response.status}`);
    return { ok: response.ok, body: answer };
  }

  #keep(id, status) {
    delete this.#lostSince[id];
    const wasActive = this.isActive(id);
    this.statuses = { ...this.statuses, [id]: status };
    if (wasActive && !this.isActive(id)) this.#onFinished();
    this.#schedule(id);
  }

  #note(id, text, error = false) {
    this.notes = { ...this.notes, [id]: text ? { text, error } : null };
  }

  async #refresh(id) {
    try {
      const { body } = await this.#request(id, 'GET');
      this.#keep(id, body);
    } catch {
      // Expected while it restarts. Without an update going on there is nothing to say.
      if (!this.isActive(id)) return;
      const since = this.#lostSince[id] || Date.now();
      this.#lostSince[id] = since;
      if (Date.now() - since > RETURN_MS) {
        this.statuses = { ...this.statuses, [id]: null };
        this.#note(id, t('machines.updateResult.no_return'), true);
        return;
      }
      this.#schedule(id);
    }
  }

  // Never while nothing goes on: an open page must not keep the website busy.
  #schedule(id) {
    clearTimeout(this.#timers[id]);
    if (this.#stopped || !this.isActive(id)) return;
    const isWaiting = this.statuses[id].job.state === 'waiting';
    const ask = () => {
      if (document.visibilityState === 'hidden') {
        this.#timers[id] = setTimeout(ask, POLL_MS);
        return;
      }
      this.#refresh(id);
    };
    this.#timers[id] = setTimeout(ask, isWaiting ? WAITING_POLL_MS : POLL_MS);
  }

  async #finished(id) {
    while (this.isActive(id) && !this.#stopped) {
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
    return SUCCESSFUL.has(this.statuses[id]?.job?.result);
  }
}

/** One line for each kind of thing that a restart would end. */
export function whatRuns({ runningSessions, openTerminals, backgroundJobs }) {
  const lines = [];
  if (runningSessions.length) {
    const names = runningSessions.map(({ name }) => name || t('service.unnamedSession'));
    lines.push(t('service.updateSessions', { names: names.join(', ') }));
  }
  if (openTerminals.length) {
    lines.push(t('service.updateTerminals', { count: openTerminals.length }));
  }
  // Left out by a version that does not count them.
  if (backgroundJobs) lines.push(t('service.updateJobs', { count: backgroundJobs }));
  return lines;
}
