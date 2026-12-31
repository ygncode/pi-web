// Updates that a pi-web makes by itself at night (/api/auto-update). That computer
// keeps the switch and does everything; the pages only show and change it.
import { getJSON } from '../../shared/api.js';
import { t } from '../../shared/i18n.js';
import { apiUrl } from '../../shared/machine.js';
import { cleanVersion } from '../../shared/version.js';

const TIMEOUT_MS = 20_000;

const request = (machineId, init) =>
  getJSON(apiUrl('/api/auto-update', machineId), {
    fetchImpl: (url, defaults) =>
      fetch(url, { ...defaults, ...init, signal: AbortSignal.timeout(TIMEOUT_MS) }),
  });

const post = (machineId, body) =>
  request(machineId, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

export const loadAutoUpdate = (machineId) => request(machineId, { cache: 'no-store' });
export const switchAutoUpdate = (machineId, on) => post(machineId, { on });
export const markAutoUpdateRead = (machineId, at) => post(machineId, { read: at });

/** The website says of a connected machine which form of the request it knows. */
export const knowsAutoUpdate = (machine) =>
  machine.status !== 'offline' && machine.autoUpdate === 1;

const PROBLEMS = {
  platform: 'autoUpdate.problem.windows',
  no_service: 'autoUpdate.problem.noService',
  service_unknown: 'autoUpdate.problem.noService',
  pinned: 'autoUpdate.problem.pinned',
  npm_command: 'autoUpdate.problem.npmCommand',
  installed_elsewhere: 'autoUpdate.problem.installedElsewhere',
  dev_build: 'autoUpdate.problem.devBuild',
};

/** Why a computer cannot update itself, in words. */
export const autoUpdateProblem = (code) => t(PROBLEMS[code] || 'autoUpdate.problem.other');

export const formatWhen = (at) =>
  new Date(at).toLocaleString(document.documentElement.lang || undefined, {
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  });

// These end with the version from before running, and are tried again.
const TRIED_AGAIN = new Set(['install_failed', 'too_slow']);

// This release is not tried again.
const GIVEN_UP = new Set(['rolled_back', 'sessions_running', 'terminal_opened', 'other_release']);

const OWN_TEXTS = {
  too_slow: 'autoUpdate.tooSlow',
  blocked: 'autoUpdate.blocked',
  sessions_running: 'autoUpdate.neverQuiet',
  terminal_opened: 'autoUpdate.neverQuiet',
  other_release: 'autoUpdate.otherRelease',
};

/**
 * What became of an automatic update: { title, lines, failed }. `name` is the computer,
 * where the title has to say which one.
 */
export function describeAutoUpdate({ result, from, to, version, at }, name = '') {
  if (result === 'updated') {
    const values = { name, version: cleanVersion(version || to), when: formatWhen(at) };
    const title = t(name ? 'autoUpdate.doneOn' : 'autoUpdate.done', values);
    return { title, lines: [t('autoUpdate.doneWhen', values)] };
  }
  const key = OWN_TEXTS[result] || `machines.updateResult.${result}`;
  const values = { name, version: cleanVersion(to), current: cleanVersion(version || from) };
  const text = t(key, values);
  return {
    failed: true,
    title: t(name ? 'autoUpdate.failedOn' : 'autoUpdate.failed', values),
    lines: [
      // A result that this page does not know yet.
      text === key ? t('machines.updateResult.install_failed') : text,
      TRIED_AGAIN.has(result) && t('autoUpdate.triedAgain', values),
      GIVEN_UP.has(result) && t('autoUpdate.notTriedAgain', values),
    ].filter(Boolean),
  };
}
