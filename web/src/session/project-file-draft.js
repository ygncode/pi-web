import { machineStorageKey } from '../shared/storage.js';

export function fileDraftKey(machineId, sessionId, path) {
  return machineStorageKey(`pi-web:v1:files:draft:${JSON.stringify([sessionId, path])}`, machineId);
}

export function readFileDraft(key, { storage } = {}) {
  try {
    const draft = JSON.parse((storage ?? sessionStorage).getItem(key));
    if (typeof draft?.text === 'string' && /^[0-9a-f]{64}$/.test(draft.revision)) return draft;
  } catch {
    // Draft storage is best effort. The editor reports write failures.
  }
  return null;
}

export function storeFileDraft(key, draft, { storage } = {}) {
  try {
    const target = storage ?? sessionStorage;
    if (draft) target.setItem(key, JSON.stringify(draft));
    else target.removeItem(key);
    return true;
  } catch {
    return false;
  }
}
