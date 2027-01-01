// Messages that Stop took back from pi stay in the session's queue on the server until
// their text is safe on this device. The device keeps the names of those copies together
// with the text, so that a page that reloads before they are deleted does not take the
// text for a second message.
import { copiesOnDevice, forgetCopies, ownCopies } from './draft-store.js';

// Then the other window hangs, and the text twice is better than not at all.
const OTHER_WINDOW_TIMEOUT_MS = 5000;
// Another window can still hold an answer of the server from before the copy was deleted,
// and would take the text a second time if no name said that this one has it.
const KEEP_NAMES_MS = 30_000;

/** With the message: a session that is deleted and made again counts from 1 again. */
export const copyName = (sessionId, { position, message }) =>
  JSON.stringify([sessionId, position, message]);

/** The session's queue without the copies whose text is on this device. Deletes those. */
export async function listWithoutKept(owner, sessionId, queueApi) {
  // Not those that are added while the list is on its way.
  const named = ownCopies(owner).filter((name) => JSON.parse(name)[0] === sessionId);
  const snapshot = await queueApi.list();
  const items = snapshot?.items || [];
  const nameOf = (item) => copyName(sessionId, item);
  const kept = items.some((item) => item.stopped) ? await copiesOnDevice(owner) : new Set();
  const isKept = (item) => item.stopped && kept.has(nameOf(item));
  for (const { position } of items.filter(isKept)) void queueApi.remove(position).catch(() => {});

  const listed = new Set(items.map(nameOf));
  const gone = named.filter((name) => !listed.has(name));
  if (gone.length) setTimeout(() => forgetCopies(owner, gone), KEEP_NAMES_MS);
  return { ...snapshot, items: items.filter((item) => !isKept(item)) };
}

/** Runs `use` in one window after the other. Browsers have no locks on a plain http address. */
export async function oneWindowAtATime(owner, use) {
  if (!navigator.locks) return use();
  let hasBegun = false;
  const begin = () => {
    hasBegun = true;
    return use();
  };
  const name = `pi-web:stopped:${JSON.stringify([owner.machineId, owner.sessionId])}`;
  const signal = AbortSignal.timeout?.(OTHER_WINDOW_TIMEOUT_MS);
  try {
    return await navigator.locks.request(name, { signal }, begin);
  } catch (error) {
    if (hasBegun) throw error;
    return use();
  }
}
