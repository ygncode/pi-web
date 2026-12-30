import { apiUrl } from './machine.js';

// EventSource does not expose HTTP response bodies. Probe a normal endpoint
// and recognize only the proxy's error codes, not a session's 404 or hub 401.
export async function machineErrorFromProbe(machineId, { fetchImpl = fetch, signal } = {}) {
  try {
    const response = await fetchImpl(apiUrl('/api/machine-info', machineId), {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
      signal,
    });
    if (response.ok) return '';
    const { code } = await response.json();
    if (response.status === 404 && code === 'machine_unknown') return code;
    if (response.status === 502 && ['machine_offline', 'machine_unauthorized'].includes(code))
      return code;
  } catch {
    // An interrupted request doesn't tell us whether the remote or hub is down.
  }
  return null;
}

export async function parseJSONResponse(response) {
  let payload;
  try {
    payload = await response.json();
  } catch {
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    throw new Error('invalid json response');
  }
  if (!response.ok) {
    const message = payload && payload.error ? payload.error : `HTTP ${response.status}`;
    const error = new Error(message);
    if (payload?.code) error.code = payload.code;
    throw error;
  }
  return payload;
}

export async function getJSON(url, { fetchImpl = fetch } = {}) {
  const response = await fetchImpl(url, { headers: { Accept: 'application/json' } });
  return parseJSONResponse(response);
}

/** `keepalive` lets a small request arrive although the page is closed meanwhile. */
export async function postJSON(url, body, { fetchImpl = fetch, keepalive } = {}) {
  const response = await fetchImpl(url, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    ...(keepalive && { keepalive }),
  });
  return parseJSONResponse(response);
}
