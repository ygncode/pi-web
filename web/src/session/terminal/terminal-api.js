import { apiUrl } from '../../shared/machine.js';

async function request(url, init, fetchImpl) {
  const response = await fetchImpl(url, {
    ...init,
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
  });
  const data = await response.json().catch(() => ({}));
  if (response.ok) return data;
  const error = new Error(data.error || `HTTP ${response.status}`);
  error.code = data.code || '';
  throw error;
}

/** Resolves to every running terminal: [{ id, number, dir, started }]. */
export async function listTerminals({ machineId = '', fetchImpl = fetch } = {}) {
  return (await request(apiUrl('/api/terminals', machineId), {}, fetchImpl)).terminals;
}

export function startTerminal(
  { sessionId, cols, rows },
  { machineId = '', fetchImpl = fetch } = {},
) {
  return request(
    apiUrl('/api/terminals', machineId),
    { method: 'POST', body: JSON.stringify({ sessionId, cols, rows }) },
    fetchImpl,
  );
}

/** A terminal that is already gone counts as ended. */
export async function endTerminal(id, { machineId = '', fetchImpl = fetch } = {}) {
  try {
    const url = apiUrl(`/api/terminals?id=${encodeURIComponent(id)}`, machineId);
    await request(url, { method: 'DELETE' }, fetchImpl);
  } catch (err) {
    if (err.code !== 'unknown') throw err;
  }
}
