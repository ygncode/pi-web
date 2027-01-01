import { apiUrl } from '../shared/machine.js';
import { getJSON, postJSON } from '../shared/api.js';
import { getLocale, t } from '../shared/i18n.js';

export const sessionsCountLabel = (n) =>
  n === 1 ? t('index.sessionCountOne') : t('index.sessionsCount', { count: n });

// pi-web answers with the name of the file when a session has no name and no message yet.
export const shownSessionName = (name, id) => (name && name !== id ? name : t('session.unnamed'));

export function normalizeSession(raw = {}) {
  return {
    id: raw.id || raw.ID || '',
    sessionUUID: raw.sessionUUID || raw.SessionUUID || '',
    project: raw.project || raw.Project || '',
    lastActivity: raw.lastActivity || raw.LastActivity || '',
    name: shownSessionName(raw.name || raw.Name || '', raw.id || raw.ID || ''),
    messageCount: raw.messageCount ?? raw.MessageCount ?? 0,
    tokenTotal: raw.tokenTotal ?? raw.TokenTotal ?? 0,
    costTotal: raw.costTotal ?? raw.CostTotal ?? 0,
    model: raw.model || raw.Model || '',
    modelProvider: raw.modelProvider || raw.ModelProvider || '',
    startedBy: raw.startedBy || '',
    lead: !!raw.lead,
    held: !!raw.held,
    paused: !!raw.paused,
    chatAvailable: raw.chatAvailable ?? raw.ChatAvailable ?? true,
    chatDisabledReason: raw.chatDisabledReason || raw.ChatDisabledReason || '',
  };
}

export function activityMs(session) {
  const ms = Date.parse(session?.lastActivity || session?.LastActivity || '');
  return Number.isFinite(ms) ? ms : Number.NEGATIVE_INFINITY;
}

function relativeTime(count, unit) {
  const options = { numeric: count ? 'always' : 'auto' };
  try {
    return new Intl.RelativeTimeFormat(getLocale(), options).format(-count, unit);
  } catch {
    // The code of a language that the user added can be anything.
    return new Intl.RelativeTimeFormat('en', options).format(-count, unit);
  }
}

export function formatRelativeTime(timestamp, now = Date.now()) {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return '';
  const seconds = Math.max(0, Math.floor((now - date.getTime()) / 1000));
  const units = [
    ['year', 31536000],
    ['month', 2592000],
    ['week', 604800],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ];
  for (const [name, size] of units) {
    const count = Math.floor(seconds / size);
    if (count >= 1) return relativeTime(count, name);
  }
  return relativeTime(0, 'second');
}

export function sessionModelLabel(session = {}) {
  if (!session.model) return '';
  return session.modelProvider ? `${session.modelProvider}/${session.model}` : session.model;
}

const dateBucketOrder = ['today', 'yesterday', 'previous7days', 'previous30days', 'older'];

export function dateBucketFor(ms, now = Date.now()) {
  if (!Number.isFinite(ms)) return 'older';
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  const day = 86400000;
  const today = startOfToday.getTime();
  if (ms >= today) return 'today';
  if (ms >= today - day) return 'yesterday';
  if (ms >= today - 7 * day) return 'previous7days';
  if (ms >= today - 30 * day) return 'previous30days';
  return 'older';
}

export function groupSessionsByDate(sessions = [], now = Date.now()) {
  const sorted = [...sessions].sort((a, b) => activityMs(b) - activityMs(a));
  const byBucket = new Map();
  for (const session of sorted) {
    const bucket = dateBucketFor(activityMs(session), now);
    let group = byBucket.get(bucket);
    if (!group) {
      group = { bucket, sessions: [] };
      byBucket.set(bucket, group);
    }
    group.sessions.push(session);
  }
  return dateBucketOrder
    .filter((bucket) => byBucket.has(bucket))
    .map((bucket) => byBucket.get(bucket));
}

export function defaultFetchSessions({ limit, offset, query, project } = {}, machineId) {
  const params = new URLSearchParams();
  if (Number.isFinite(limit) && limit > 0) params.set('limit', String(limit));
  if (Number.isFinite(offset) && offset > 0) params.set('offset', String(offset));
  if (query) params.set('q', query);
  if (project) params.set('project', project);
  const qs = params.toString();
  return getJSON(apiUrl('/api/sessions' + (qs ? '?' + qs : ''), machineId));
}
export function defaultFetchRecent(machineId) {
  return getJSON(apiUrl('/api/recent-locations', machineId));
}
export function defaultCreateSession(path, machineId, options = {}) {
  return postJSON(apiUrl('/api/new-session', machineId), { path, ...options });
}
export function defaultFetchProjects(machineId) {
  return getJSON(apiUrl('/api/projects', machineId));
}
export function defaultUpdateProject(path, action, machineId) {
  return postJSON(apiUrl('/api/projects', machineId), { path, action });
}
