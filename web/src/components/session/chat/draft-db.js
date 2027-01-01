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
// Browsers give localStorage about 5 MB, and base64 needs a third more.
const MAX_RESCUED_IMAGE_BYTES = 3 * 1024 * 1024;

let db = null;
let opening = null;
// Writes under way, the newest per key, with the images of those before it.
const unfinished = new Map();
let writeCount = 0;
// A page that goes away rescues up to three times.
const base64Of = new WeakMap();

/**
 * For a page that is going away. A write may not make it then, above all when the
 * database is still opening, so what is under way is put in localStorage, which
 * needs no time. The next page moves it to the database.
 */
export function rescueUnfinishedWrites() {
  // All texts first: an image must not take their room. Without its bytes, the next
  // page may still find the image in the database.
  for (const describe of [describeImage, describeWithBytes]) {
    for (const [id, { draft, images }] of unfinished) {
      if (describe === describeWithBytes && !images?.length) continue;
      try {
        const kept = images?.length ? withoutCopies(draft) : draft;
        const rescued = JSON.stringify({ draft: kept, images: images?.map(describe) });
        localStorage.setItem(RESCUE_PREFIX + id, rescued);
      } catch {
        // Blocked or full. What was there before stays.
      }
    }
  }
}

// Its images may get lost, so the copies on the server must stay.
const withoutCopies = (draft) => draft && { ...draft, copies: [] };

const describeImage = ({ name, type, lastModified, bytes }) => ({
  name,
  type,
  lastModified,
  size: bytes.byteLength,
});

function describeWithBytes(image) {
  const description = describeImage(image);
  if (description.size > MAX_RESCUED_IMAGE_BYTES) return description;
  if (!base64Of.has(image)) {
    const bytes = new Uint8Array(image.bytes);
    let binary = '';
    for (let start = 0; start < bytes.length; start += 0x8000) {
      binary += String.fromCharCode(...bytes.subarray(start, start + 0x8000));
    }
    base64Of.set(image, btoa(binary));
  }
  return { ...description, base64: base64Of.get(image) };
}

function dropRescued(id) {
  try {
    localStorage.removeItem(RESCUE_PREFIX + id);
  } catch {
    // Blocked.
  }
}

function readRescued() {
  try {
    return Object.keys(localStorage)
      .filter((key) => key.startsWith(RESCUE_PREFIX))
      .flatMap((storageKey) => {
        const id = storageKey.slice(RESCUE_PREFIX.length);
        try {
          return { id, key: JSON.parse(id), ...JSON.parse(localStorage.getItem(storageKey)) };
        } catch {
          // Damaged: of no use, and it must not keep the others from coming back.
          dropRescued(id);
          return [];
        }
      });
  } catch {
    // Blocked.
    return [];
  }
}

function moveRescued() {
  const rescued = readRescued();
  if (!rescued.length) return;
  // Two transactions, so that the text is safe when there is no room for the images.
  // Both start now, before anyone can read.
  transact('readwrite', (drafts, images) => moveRescuedImages(rescued, images)).catch(() => {});
  transact('readwrite', (drafts, images) => {
    for (const { key, draft } of rescued) {
      if (draft) drafts.put(draft, key);
      else {
        drafts.delete(key);
        images.delete(key);
      }
    }
  }).then(
    () => rescued.forEach(({ id }) => dropRescued(id)),
    () => {},
  );
}

// The write that was cut off may have been saved all the same, or the image may be
// there under the key it had before the send. Then it needs no rescued bytes.
function moveRescuedImages(rescued, images) {
  const stored = [];
  const find = ({ base64, ...wanted }) => {
    const found = stored.find((image) =>
      Object.entries(describeImage(image)).every(([field, value]) => wanted[field] === value),
    );
    if (found || !base64) return found;
    const { name, type, lastModified } = wanted;
    const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0)).buffer;
    return { name, type, lastModified, bytes };
  };
  rescued.forEach(({ key }, position) => {
    images.get(key).onsuccess = ({ target }) => {
      stored.push(...(target.result || []));
      if (position < rescued.length - 1) return;
      for (const change of rescued) {
        if (!change.images) continue;
        const found = change.images.map(find).filter(Boolean);
        if (found.length) images.put(found, change.key);
        else images.delete(change.key);
      }
    };
  });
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

/** The `copies` of all drafts of a session, in one step: a draft can move to another key. */
export async function readCopies(machineId, sessionId) {
  const found = await transactOrReconnect('readonly', (drafts, images, done) => {
    const copies = [];
    done(copies);
    const range = IDBKeyRange.bound([machineId, sessionId], [machineId, sessionId, []], true, true);
    drafts.openCursor(range).onsuccess = ({ target: { result: cursor } }) => {
      if (!cursor) return;
      copies.push(...(cursor.value.copies || []));
      cursor.continue();
    };
  }).catch(() => undefined);
  return found || [];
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

// Another write under way may have failed, or still fail, while this one deletes or replaces
// what its text came from. So the texts of all others are put here too, each under its own
// key. Whether one is there already is read from the database: browsers can tell its end
// later than this.
function keepOthers(others, withImages, drafts, images) {
  for (const { key, draft, images: otherImages } of others) {
    drafts.get(key).onsuccess = ({ target: { result: stored } }) => {
      if (stored?.writeId === draft.writeId) return;
      drafts.put({ ...withoutCopies(draft), writeId: 0 }, key);
      if (withImages && otherImages?.length) images.put(otherImages, key);
    };
  }
}

/**
 * Applies all changes in `wanted` or none. `{ key, draft, images }` saves, without `images`
 * it leaves the stored ones alone, and `{ key }` deletes. Starts at once when the
 * database is open: a page that is going away gets no second chance. Resolves to whether
 * everything is stored.
 */
export async function writeDrafts(wanted) {
  const writeId = (writeCount += 1);
  const changes = wanted.map((change) =>
    change.draft ? { ...change, draft: { ...change.draft, writeId } } : change,
  );
  const underWay = changes.map((change) => {
    const id = JSON.stringify(change.key);
    const newest = change.draft
      ? {
          key: change.key,
          draft: change.draft,
          images: change.images ?? unfinished.get(id)?.images,
        }
      : {};
    unfinished.set(id, newest);
    return { id, newest };
  });
  let isRetry = false;
  const write = (withImages) => (drafts, images, done, transaction) => {
    const isAgain = isRetry;
    isRetry = true;
    let isComplete = true;
    for (const [index, change] of changes.entries()) {
      const { id, newest } = underWay[index];
      // A newer write was made, also while this one waited for the database.
      if (unfinished.get(id) !== newest) {
        isComplete = false;
        continue;
      }
      if (!change.draft) {
        drafts.delete(change.key);
        images.delete(change.key);
        continue;
      }
      drafts.put(withImages ? change.draft : withoutCopies(change.draft), change.key);
      if (!change.images) continue;
      if (withImages && change.images.length) images.put(change.images, change.key);
      else images.delete(change.key);
    }
    done(isComplete);
    const own = underWay.map(({ newest }) => newest);
    const others = [...unfinished.values()].filter((other) => other.draft && !own.includes(other));
    // The images of others must not make a first try fail.
    if (others.length) keepOthers(others, withImages && isAgain, drafts, images);
    else transaction.commit?.();
  };
  let isStored = false;
  try {
    isStored = !!(await transactOrReconnect('readwrite', write(true)));
  } catch {
    // Too large, most likely: the text matters more than the images.
    await transactOrReconnect('readwrite', write(false)).catch(() => {});
  }
  for (const { id, newest } of underWay) {
    if (unfinished.get(id) !== newest) continue;
    unfinished.delete(id);
    dropRescued(id);
  }
  return isStored;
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
