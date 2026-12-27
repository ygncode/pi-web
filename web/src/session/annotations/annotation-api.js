/**
 * annotation-api.js — thin client for the /api/annotations endpoint.
 * Annotations are keyed by session id and persisted server-side (SQLite).
 */
import { apiUrl } from '../../shared/machine.js';

export function createAnnotationApi({ sessionId, machineId, fetchImpl = fetch } = {}) {
  const base = apiUrl(`/api/annotations?session=${encodeURIComponent(sessionId)}`, machineId);

  async function list() {
    const res = await fetchImpl(base);
    if (!res.ok) throw new Error(`list annotations: HTTP ${res.status}`);
    const data = await res.json();
    return Array.isArray(data.annotations) ? data.annotations : [];
  }

  async function create(annotation) {
    const res = await fetchImpl(base, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(annotation),
    });
    if (!res.ok) throw new Error(`create annotation: HTTP ${res.status}`);
    const data = await res.json();
    return data.annotation;
  }

  async function remove(id) {
    const res = await fetchImpl(`${base}&id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (!res.ok) throw new Error(`delete annotation: HTTP ${res.status}`);
    return true;
  }

  return { list, create, remove };
}
