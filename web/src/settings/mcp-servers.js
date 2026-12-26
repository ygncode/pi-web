import { getJSON, postJSON } from '../shared/api.js';
import { apiUrl } from '../shared/machine.js';

const ENDPOINT = '/api/mcp-servers';

export function fetchMcpServers({ machineId, ...opts } = {}) {
  return getJSON(apiUrl(ENDPOINT, machineId), opts);
}

export function saveMcpServer(server, { create = false, machineId, ...opts } = {}) {
  return postJSON(apiUrl(ENDPOINT, machineId), { action: 'save', create, server }, opts);
}

export function removeMcpServer(name, { machineId, ...opts } = {}) {
  return postJSON(apiUrl(ENDPOINT, machineId), { action: 'remove', name }, opts);
}

export function setMcpServerEnabled(name, enabled, { machineId, ...opts } = {}) {
  return postJSON(
    apiUrl(ENDPOINT, machineId),
    { action: 'set-enabled', name, server: { enabled } },
    opts,
  );
}

// Env and headers are edited as one KEY=VALUE per line. Only the first "="
// splits, so values such as "Bearer a=b" survive.
export function pairsToText(pairs) {
  return Object.entries(pairs || {})
    .map(([key, value]) => `${key}=${value}`)
    .join('\n');
}

/** Returns `{ pairs }`, or `{ badLine }` for the first line without a key. */
export function textToPairs(text) {
  const pairs = {};
  for (const rawLine of String(text || '').split('\n')) {
    const line = rawLine.trim();
    if (!line) continue;
    const split = line.indexOf('=');
    const key = split < 0 ? '' : line.slice(0, split).trim();
    if (!key) return { badLine: line };
    pairs[key] = line.slice(split + 1).trim();
  }
  return { pairs };
}

export function linesToList(text) {
  return String(text || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}
