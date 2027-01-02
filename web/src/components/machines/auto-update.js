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

const RELEASE = /^v?\d{1,9}\.\d{1,9}\.\d{1,9}(-[0-9A-Za-z.-]{1,40})?$/;
const CLOCK = /^\d\d:\d\d$/;
const CODE = /^[a-z_]{1,40}$/;

const textLike = (value, pattern) =>
  typeof value === 'string' && pattern.test(value) ? value : '';
const dateOf = (value) =>
  typeof value === 'string' && value.length <= 40 && !Number.isNaN(Date.parse(value)) ? value : '';
const numberOf = (value) => (Number.isInteger(value) && value >= 0 && value < 1000 ? value : 0);

function checkedUpdate(last, machineId) {
  const [at, result] = [dateOf(last?.at), textLike(last?.result, CODE)];
  if (!at || !result) return null;
  return {
    at,
    result,
    from: textLike(last.from, RELEASE),
    to: textLike(last.to, RELEASE),
    version: textLike(last.version, RELEASE),
    // On the website the text would be that of a computer which may be a hostile one.
    error: !machineId && typeof last.error === 'string' ? last.error.slice(0, 2000) : '',
  };
}

/**
 * The answer of a computer, with only what the page knows. On the website it can come
 * from a computer that somebody has taken over, and must not touch the others there.
 */
export function checkedAutoUpdate(answer, machineId = '') {
  if (typeof answer?.on !== 'boolean') throw new Error('unexpected answer');
  const last = checkedUpdate(answer.last, machineId);
  return {
    on: answer.on,
    byDefault: answer.on && answer.byDefault === true,
    tell: answer.on && answer.byDefault === true && answer.tell === true,
    toldAt: dateOf(answer.toldAt),
    toldBy: answer.toldBy === 'website' ? 'website' : 'here',
    changedAt: dateOf(answer.changedAt),
    changedBy: ['website', 'hub'].includes(answer.changedBy) ? answer.changedBy : 'here',
    problem: answer.problem ? textLike(answer.problem, CODE) || 'unknown' : '',
    from: textLike(answer.from, CLOCK),
    until: textLike(answer.until, CLOCK),
    releaseHours: numberOf(answer.releaseHours),
    idleMinutes: numberOf(answer.idleMinutes),
    last,
    unread: answer.unread === true && !!last,
    updating: answer.updating === true,
  };
}

export const loadAutoUpdate = async (machineId) =>
  checkedAutoUpdate(await request(machineId, { cache: 'no-store' }), machineId);
/** Sent to this page with { machineId, status } once a computer was switched. */
export const AUTO_UPDATE_SWITCHED = 'pi:auto-update-switched';

export async function switchAutoUpdate(machineId, on) {
  const status = checkedAutoUpdate(await post(machineId, { on }), machineId);
  window.dispatchEvent(new CustomEvent(AUTO_UPDATE_SWITCHED, { detail: { machineId, status } }));
  return status;
}
export const markAutoUpdateRead = (machineId, at) => post(machineId, { read: at });

/** Notes that the notice about the default was 'shown' or 'closed'. */
export const tellAutoUpdateDefault = (machineId, told) => post(machineId, { told });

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
export const autoUpdateProblem = (code) =>
  t(Object.hasOwn(PROBLEMS, code) ? PROBLEMS[code] : 'autoUpdate.problem.other');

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
  const key =
    (Object.hasOwn(OWN_TEXTS, result) && OWN_TEXTS[result]) || `machines.updateResult.${result}`;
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
