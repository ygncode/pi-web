import { apiUrl } from '../../shared/machine.js';
import { getJSON, postJSON } from '../../shared/api.js';

export function getGitInfo(sessionId, { machineId, getImpl = getJSON } = {}) {
  return getImpl(apiUrl(`/api/git/info?id=${encodeURIComponent(sessionId)}`, machineId));
}

export function renameBranch(sessionId, name, { machineId, postImpl = postJSON } = {}) {
  return postImpl(apiUrl(`/api/git/rename-branch?id=${encodeURIComponent(sessionId)}`, machineId), {
    name,
  });
}
