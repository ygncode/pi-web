// Tiny HTTP client for the per-session chat queue (/api/chat/queue).
// QueueStore depends on this for hydration + mutations; the runtime glue
// (steer-queue.js) calls through it for the user actions that mutate the
// queue (enqueue, remove, pause).
//
// add() posts multipart (the /api/chat fields `message` + `images`, plus
// `displayText`) when files are attached and JSON otherwise. take() atomically
// pulls one item off the server queue *with* its images (base64), which is
// what send-now and edit need after a reload, when the browser no longer holds
// the original files.
//
// All methods return a Promise; failures throw (with `isRefusal` when the server said
// no, so that it certainly did nothing) so callers can fall back to
// "best-effort" behaviour (the UI shows an error toast but the panel stays
// usable).

import { apiUrl } from '../../../shared/machine.js';

export function createQueueApi({ sessionId, machineId, fetchImpl = fetch } = {}) {
  if (!sessionId) throw new Error('createQueueApi: sessionId is required');
  const base = apiUrl(`/api/chat/queue?id=${encodeURIComponent(sessionId)}`, machineId);

  async function readJSON(resp) {
    if (!resp.ok) {
      let detail = '';
      try {
        const body = await resp.json();
        detail = body?.error || '';
      } catch {
        /* ignore */
      }
      const error = new Error(detail || `chat queue request failed (${resp.status})`);
      throw Object.assign(error, { isRefusal: true });
    }
    return resp.json();
  }

  return {
    async list() {
      return readJSON(await fetchImpl(base, { headers: { Accept: 'application/json' } }));
    },
    async add(message, displayText, files = []) {
      if (files.length > 0) {
        const body = new FormData();
        body.set('message', message);
        body.set('displayText', displayText);
        for (const file of files) body.append('images', file);
        return readJSON(
          await fetchImpl(base, { method: 'POST', headers: { Accept: 'application/json' }, body }),
        );
      }
      return readJSON(
        await fetchImpl(base, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ message, displayText }),
        }),
      );
    },
    async take(position) {
      const url = apiUrl(
        `/api/chat/queue/take?id=${encodeURIComponent(sessionId)}&position=${encodeURIComponent(position)}`,
        machineId,
      );
      return readJSON(
        await fetchImpl(url, { method: 'POST', headers: { Accept: 'application/json' } }),
      );
    },
    async remove(position) {
      const url = `${base}&position=${encodeURIComponent(position)}`;
      return readJSON(await fetchImpl(url, { method: 'DELETE' }));
    },
    async setPaused(paused) {
      return readJSON(
        await fetchImpl(base, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ paused: !!paused }),
        }),
      );
    },
  };
}
