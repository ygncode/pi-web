import { apiUrl } from '../../shared/machine.js';
import { getJSON, postJSON } from '../../shared/api.js';

export function getDiff(sessionId, { machineId, getImpl = getJSON } = {}) {
  return getImpl(apiUrl(`/api/git/diff?id=${encodeURIComponent(sessionId)}`, machineId));
}

/** The diff of one file with all its unchanged lines. */
export function getFileDiff(
  sessionId,
  { path, previous = '' },
  { machineId, getImpl = getJSON } = {},
) {
  const params = new URLSearchParams({ id: sessionId, file: path });
  if (previous) params.set('previous', previous);
  return getImpl(apiUrl(`/api/git/diff?${params}`, machineId));
}

export function getReviewComments(sessionId, { machineId, getImpl = getJSON } = {}) {
  return getImpl(apiUrl(`/api/diff/reviews?session=${encodeURIComponent(sessionId)}`, machineId));
}

export function saveReviewComment(sessionId, comment, { machineId, postImpl = postJSON } = {}) {
  return postImpl(
    apiUrl(`/api/diff/reviews?session=${encodeURIComponent(sessionId)}`, machineId),
    comment,
  );
}

export function deleteReviewComment(sessionId, id, { machineId, fetchImpl = fetch } = {}) {
  return fetchImpl(
    apiUrl(
      `/api/diff/reviews?session=${encodeURIComponent(sessionId)}&id=${encodeURIComponent(id)}`,
      machineId,
    ),
    { method: 'DELETE', headers: { Accept: 'application/json' } },
  ).then((r) => {
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json();
  });
}

export function explainDiff(sessionId, body, { machineId, signal } = {}) {
  return postJSON(
    apiUrl(`/api/diff/explain?session=${encodeURIComponent(sessionId)}`, machineId),
    body,
    {
      fetchImpl: async (url, options) => {
        const response = await fetch(url, { ...options, signal });
        if (response.status === 400) {
          throw Object.assign(new Error('unavailable explanation'), { status: 400 });
        }
        return response;
      },
    },
  );
}
