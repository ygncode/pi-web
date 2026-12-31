// Asks the session's machine what files are, many at once.
import { apiUrl } from '../../shared/machine.js';
import { getJSON } from '../../shared/api.js';

const MAX_AT_ONCE = 40;
const waiting = new Map();

async function send(machineId, sessionId, asked) {
  const params = new URLSearchParams({ id: sessionId });
  for (const { path } of asked) params.append('path', path);
  try {
    const { files } = await getJSON(apiUrl(`/api/shown-files?${params}`, machineId));
    asked.forEach(({ resolve }, index) => resolve(files[index] ?? null));
  } catch {
    // An older pi-web on that machine, or none now. The chat stays as it was.
    for (const { resolve } of asked) resolve(null);
  }
}

/** { state, kind, fullPath, size, modified, width, height }, or null when it cannot be told. */
export function fileInfo({ machineId, sessionId, path }) {
  const key = `${machineId}\n${sessionId}`;
  if (!waiting.has(key)) {
    waiting.set(key, []);
    setTimeout(() => {
      const asked = waiting.get(key);
      waiting.delete(key);
      for (let i = 0; i < asked.length; i += MAX_AT_ONCE)
        void send(machineId, sessionId, asked.slice(i, i + MAX_AT_ONCE));
    }, 20);
  }
  return new Promise((resolve) => waiting.get(key).push({ path, resolve }));
}

/** The first of `paths` that is there, else what is known of one that cannot be shown. */
export async function findFile({ machineId, sessionId, paths, since, until }) {
  const infos = await Promise.all(paths.map((path) => fileInfo({ machineId, sessionId, path })));
  if (infos.every((info) => info === null)) return null;
  const isMade = ({ modified }) => !since || (modified >= since && modified <= until);
  return (
    infos.find((info) => info?.state === 'ok' && isMade(info)) ||
    (since ? null : infos.find((info) => info && info.state !== 'missing')) || { state: 'missing' }
  );
}

export function fileUrl({ machineId, sessionId, path, modified }) {
  const params = new URLSearchParams({ id: sessionId, path });
  // Only makes the address new when the file changes.
  if (modified) params.set('v', modified);
  return apiUrl(`/api/shown-file?${params}`, machineId);
}

export async function fileText(file) {
  const response = await fetch(fileUrl(file));
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.text();
}
