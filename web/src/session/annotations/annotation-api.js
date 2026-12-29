/**
 * annotation-api.js — thin client for the /api/annotations endpoint.
 * Annotations are keyed by session id and persisted server-side (SQLite).
 */
import { parseJSONResponse } from '../../shared/api.js';
import { apiUrl } from '../../shared/machine.js';
import { machineStorageKey } from '../../shared/storage.js';
import { createUnsavedNotes } from './unsaved-notes.js';

// Without an answer for this long a request counts as failed.
const REQUEST_LIMIT_MS = 20_000;

export function createAnnotationApi({ sessionId, machineId, fetchImpl = fetch } = {}) {
  const base = apiUrl(`/api/annotations?session=${encodeURIComponent(sessionId)}`, machineId);

  async function request(url, init) {
    const signal = AbortSignal.timeout?.(REQUEST_LIMIT_MS);
    return parseJSONResponse(await fetchImpl(url, { ...init, signal }));
  }

  async function list() {
    const data = await request(base);
    return Array.isArray(data.annotations) ? data.annotations : [];
  }

  async function create(annotation) {
    const data = await request(base, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(annotation),
    });
    return data.annotation;
  }

  async function remove(id) {
    await request(`${base}&id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    return true;
  }

  const unsaved = createUnsavedNotes(
    machineStorageKey(`pi-web:v1:unsaved-notes:${sessionId}`, machineId),
  );
  return { list, create, remove, unsaved };
}
