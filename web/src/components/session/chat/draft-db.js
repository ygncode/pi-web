// The drafts on this device, in IndexedDB. localStorage is no alternative: it is
// too small for images, and browsers write it to disk late, so a killed app loses
// what was typed last.
//
// A key is [machineId, sessionId, windowId], plus a number for a message being
// sent. Images have their own store: they are written once, not on every save.
// Where storage is blocked or full nothing here fails; drafts then only last as
// long as the page.
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;
const MAX_DRAFTS = 50;

const RESCUE_PREFIX = 'pi-web:draft-rescue:';

let db = null;
let opening = null;
// Writes under way, the newest per key.
const unfinished = new Map();

/**
 * For a page that is going away. A write may not make it then, above all when the
 * database is still opening, so what is under way is put in localStorage, which
 * needs no time. The next page moves it to the database. Text and quotes only.
 */
export function rescueUnfinishedWrites() {
  for (const [id, { draft, images }] of unfinished) {
    try {
      const rescued = { draft, imagesChanged: !!images };
      localStorage.setItem(RESCUE_PREFIX + id, JSON.stringify(rescued));
    } catch {
      // Blocked or full.
    }
  }
}

function dropRescued(id) {
  try {
    localStorage.removeItem(RESCUE_PREFIX + id);
  } catch {
    // Blocked.
  }
}

function moveRescued() {
  let ids = [];
  try {
    ids = Object.keys(localStorage)
      .filter((key) => key.startsWith(RESCUE_PREFIX))
      .map((key) => key.slice(RESCUE_PREFIX.length));
  } catch {
    // Blocked.
  }
  if (!ids.length) return;
  transact('readwrite', (drafts, images) => {
    for (const id of ids) {
      const { draft, imagesChanged } = JSON.parse(localStorage.getItem(RESCUE_PREFIX + id));
      const key = JSON.parse(id);
      if (draft) drafts.put(draft, key);
      else drafts.delete(key);
      if (!draft || imagesChanged) images.delete(key);
    }
  }).then(
    () => ids.forEach(dropRescued),
    () => {},
  );
}

function openDatabase() {
  opening ??= new Promise((resolve) => {
    let request;
    try {
      request = globalThis.indexedDB.open('pi-web-drafts', 1);
    } catch {
      resolve();
      return;
    }
    request.onupgradeneeded = () => {
      request.result.createObjectStore('drafts');
      request.result.createObjectStore('images');
    };
    request.onsuccess = () => {
      db = request.result;
      db.onclose = disconnect;
      moveRescued();
      transact('readwrite', removeOld).catch(() => {});
      resolve();
    };
    request.onerror = () => resolve();
  });
  return opening;
}

function disconnect() {
  db = null;
  opening = null;
}

// `run(drafts, images, done)` makes its requests; `done(value)` sets the result.
function transact(mode, run) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['drafts', 'images'], mode);
    let result;
    transaction.oncomplete = () => resolve(result);
    transaction.onabort = () => reject(transaction.error);
    run(
      transaction.objectStore('drafts'),
      transaction.objectStore('images'),
      (value) => (result = value),
      transaction,
    );
  });
}

// iOS drops the connection of an app that was in the background for a while.
async function transactOrReconnect(mode, run) {
  if (!db) await openDatabase();
  if (!db) return undefined;
  try {
    return await transact(mode, run);
  } catch {
    db?.close();
    disconnect();
    await openDatabase();
    return db ? transact(mode, run) : undefined;
  }
}

function removeOld(drafts, images) {
  const kept = [];
  drafts.openCursor().onsuccess = ({ target: { result: cursor } }) => {
    if (cursor) {
      kept.push({ key: cursor.key, savedAt: cursor.value.savedAt });
      cursor.continue();
      return;
    }
    kept.sort((a, b) => b.savedAt - a.savedAt);
    kept.forEach(({ key, savedAt }, position) => {
      if (position < MAX_DRAFTS && Date.now() - savedAt < MAX_AGE_MS) return;
      drafts.delete(key);
      images.delete(key);
    });
  };
}

/** The keys of a session's drafts, newest first. */
export async function listDraftKeys(machineId, sessionId) {
  const range = () =>
    IDBKeyRange.bound([machineId, sessionId], [machineId, sessionId, []], true, true);
  const found = await transactOrReconnect('readonly', (drafts, images, done) => {
    const entries = [];
    done(entries);
    drafts.openCursor(range()).onsuccess = ({ target: { result: cursor } }) => {
      if (!cursor) return;
      entries.push({ key: cursor.key, savedAt: cursor.value.savedAt });
      cursor.continue();
    };
  }).catch(() => undefined);
  return (found || []).sort((a, b) => b.savedAt - a.savedAt).map(({ key }) => key);
}

/** `{ draft, images }`, or undefined when it is gone. */
export function readDraft(key) {
  return transactOrReconnect('readonly', (drafts, images, done) => {
    drafts.get(key).onsuccess = ({ target: { result: draft } }) => {
      if (!draft) return;
      images.get(key).onsuccess = ({ target }) => done({ draft, images: target.result || [] });
    };
  }).catch(() => undefined);
}

/**
 * Applies all `changes` or none. `{ key, draft, images }` saves, without `images`
 * it leaves the stored ones alone, and `{ key }` deletes. Starts at once when the
 * database is open: a page that is going away gets no second chance.
 */
export async function writeDrafts(changes) {
  for (const change of changes) unfinished.set(JSON.stringify(change.key), change);
  const write = (withImages) => (drafts, images, done, transaction) => {
    for (const change of changes) {
      if (!change.draft) {
        drafts.delete(change.key);
        images.delete(change.key);
        continue;
      }
      drafts.put(change.draft, change.key);
      if (!change.images) continue;
      if (withImages && change.images.length) images.put(change.images, change.key);
      else images.delete(change.key);
    }
    transaction.commit?.();
  };
  try {
    await transactOrReconnect('readwrite', write(true));
  } catch {
    // Too large, most likely: the text matters more than the images.
    await transactOrReconnect('readwrite', write(false)).catch(() => {});
  }
  for (const change of changes) {
    const id = JSON.stringify(change.key);
    if (unfinished.get(id) !== change) continue;
    unfinished.delete(id);
    dropRescued(id);
  }
}

export async function deleteDrafts(matches) {
  await transactOrReconnect('readwrite', (drafts, images) => {
    drafts.getAllKeys().onsuccess = ({ target: { result: keys } }) => {
      for (const key of keys.filter(matches)) {
        drafts.delete(key);
        images.delete(key);
      }
    };
  }).catch(() => {});
}
