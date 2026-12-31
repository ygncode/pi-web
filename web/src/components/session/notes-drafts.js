// Notes that were not saved, kept on this device until they are: { base, sent, text }.
// `base` is the saved text they were typed on, `sent` one whose answer is missing.
const PREFIX = 'pi-web:v1:notes-draft:';

const keysWhere = (matches) => {
  try {
    return Object.keys(localStorage).filter((key) => {
      if (!key.startsWith(PREFIX)) return false;
      const [machineId, projectPath] = JSON.parse(key.slice(PREFIX.length));
      return matches(machineId, projectPath);
    });
  } catch {
    return []; // storage is blocked
  }
};

export function removeNotesDraft(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // storage is blocked
  }
}

/** Each open page has a draft of its own, so that two windows never overwrite each other's. */
export function notesDraft(machineId, projectPath) {
  const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  const key = PREFIX + JSON.stringify([machineId, projectPath, id]);
  // Held while the page is open, however it ends. Browsers have no locks on a plain http
  // address: there another window may add a text that this one still saves itself.
  let letGo = () => {};
  const open = new Promise((resolve) => (letGo = resolve));
  navigator.locks?.request(key, () => open).catch(() => {});
  return {
    /** Returns whether it is kept. Not when storage is blocked or full. */
    keep(draft) {
      try {
        localStorage.setItem(key, JSON.stringify(draft));
        return true;
      } catch {
        return false;
      }
    },
    remove: () => removeNotesDraft(key),
    letGo,
  };
}

/** The drafts of a project whose page is gone, as [{ key, base, sent, text }]. */
export async function listNotesDrafts(machineId, projectPath) {
  const keys = keysWhere((machine, project) => machine === machineId && project === projectPath);
  if (!keys.length) return [];
  const { held = [] } = (await navigator.locks?.query().catch(() => null)) || {};
  const openPages = new Set(held.map(({ name }) => name));
  return keys
    .filter((key) => !openPages.has(key))
    .flatMap((key) => {
      try {
        return [{ key, ...JSON.parse(localStorage.getItem(key)) }];
      } catch {
        return [];
      }
    });
}

/** Drops the drafts of machines that are no longer in the hub's list. */
export function keepNotesDraftsOfMachines(machineIds) {
  keysWhere((machineId) => machineId && !machineIds.includes(machineId)).forEach(removeNotesDraft);
}
