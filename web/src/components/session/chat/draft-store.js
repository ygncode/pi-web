// Unsent composer content, per machine and session. While a composer is open its
// own elements hold the draft; `drafts` keeps it in between, and draft-db.js keeps
// both on this device, for when the page is killed.
//
// Requests outlive the composer that started them. Content that comes back
// after that (a failed send, a queued message taken off for editing) goes to
// the composer open for that session now, or waits here for the next one.
//
// A draft belongs to the window it was typed in, so windows never overwrite each
// other's. Once that window is gone, the next composer opened for the session
// takes the draft over.
import {
  deleteDrafts,
  listDraftKeys,
  readCopies,
  readDraft,
  rescueUnfinishedWrites,
  writeDrafts,
} from './draft-db.js';
import { newClientId } from '../../../shared/client-id.js';

// A killed app gets no last event, so this is how much typing it can lose.
const SAVE_DELAY_MS = 300;
// How long a window that is just closing or reloading may take to let go.
const WINDOW_GONE_TIMEOUT_MS = 5000;
// How long a send waits, see sendInTurn(). Usually it is some ms.
const MAX_WAIT_MS = 1000;
// Trying again copies all of them, and a full storage stays full for a while.
const RETRY_IMAGES_MS = 10_000;
// Reads wait for the writes before them.
const MAX_COPIES_WAIT_MS = 3000;
// The server takes no larger message.
const MAX_IMAGE_BYTES = 32 * 1024 * 1024;

const windowId = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
const windowLock = (id) => `pi-web:draft-window:${id}`;

const drafts = new Map();
const openComposers = new Map();
// What is on the device, per session.
const records = new Map();
const imageBytes = new WeakMap();
let sendCount = 0;

const keyOf = ({ machineId, sessionId }) => JSON.stringify([machineId, sessionId]);

const isEmpty = ({ text = '', files = [], textAttachments = [] }) =>
  !text.trim() && files.length === 0 && textAttachments.length === 0;

// `isCommand`: a text that starts with "!" may run. Only for one text that says so:
// a message that comes back stays a message, and so do two texts put together.
// `mayHaveRun`: a command whose answer got lost is in it, also beside other text.
// Both are stored with the draft.
// `isShown`: the marks are about the text that is in the box already. The browser may
// have put it there, and a fresh box takes it for a command.
function mergeDrafts(first, second) {
  const [only, other] = first.text?.trim() ? [first, second] : [second, first];
  const isCommand = first.isShown
    ? first.isCommand && second.isCommand
    : only.isCommand && !other.text?.trim();
  const both = (key) => [...new Set([...(first[key] || []), ...(second[key] || [])])];
  return {
    text: [first.text, second.text].filter((text) => text?.trim()).join('\n\n'),
    files: both('files'),
    textAttachments: both('textAttachments'),
    ...(isCommand && { isCommand }),
    ...((first.mayHaveRun || second.mayHaveRun) && { mayHaveRun: true }),
  };
}

function recordOf(owner) {
  const key = keyOf(owner);
  if (!records.has(key)) {
    records.set(key, {
      owner,
      dbKey: [owner.machineId, owner.sessionId, windowId],
      timer: 0,
      reading: null,
      saving: null,
      earlierSends: null,
      waitingSends: new Set(),
      unansweredSends: new Set(),
      isStored: false,
      // Those of the last write, once it is known to have worked, else null.
      storedFiles: [],
      // False when some of them could not be read or are too large.
      areImagesStored: true,
      imageWrite: null,
      refusedFiles: [],
      refusedAt: 0,
      // Names of copies on the server whose text is in the draft, see stopped-copies.js.
      copies: new Set(),
      sends: new Set(),
      obsoleteKeys: [],
    });
  }
  return records.get(key);
}

const isSameList = (one, other) =>
  one.length === other.length && one.every((item, index) => item === other[index]);

async function readImage(file) {
  try {
    const { name, type, lastModified } = file;
    imageBytes.set(file, { name, type, lastModified, bytes: await file.arrayBuffer() });
  } catch {
    imageBytes.set(file, null);
  }
}

function imagesOf(files) {
  const size = files.reduce((total, file) => total + file.size, 0);
  return size > MAX_IMAGE_BYTES ? [] : files;
}

function toStored(
  { text = '', files = [], textAttachments = [], isCommand = false, mayHaveRun = false },
  { sent, copies = [] } = {},
) {
  const imageCount = files.length;
  const savedAt = Date.now();
  return { text, textAttachments, imageCount, isCommand, mayHaveRun, sent, copies, savedAt };
}

// `content` without the messages in front of it that failed without an answer: they
// stay on the device as messages being sent. An edited one is an ordinary draft.
function withoutReturnedSends(record, content) {
  let { text = '', files = [], textAttachments = [], ...marks } = content;
  for (const send of [...record.sends].reverse()) {
    if (!send.isReturned) continue;
    const { draft } = send;
    const rest = text.slice(draft.text.length);
    const isUnchanged =
      text.startsWith(draft.text) &&
      (!draft.text || !rest.trim() || rest.startsWith('\n\n')) &&
      draft.files.every((file) => files.includes(file)) &&
      draft.textAttachments.every((quote) => textAttachments.includes(quote));
    if (!isUnchanged) {
      record.sends.delete(send);
      record.obsoleteKeys.push(send.dbKey);
      continue;
    }
    // They were about both together.
    marks = {};
    text = draft.text ? rest.replace(/^\n\n/, '') : text;
    files = files.filter((file) => !draft.files.includes(file));
    textAttachments = textAttachments.filter((quote) => !draft.textAttachments.includes(quote));
  }
  return { text, files, textAttachments, ...marks };
}

// Everything that changed for a session, in one step. It waits for images that are
// still being read, unless the page is going away.
function save(owner, { isLeaving = false } = {}) {
  const record = recordOf(owner);
  if (record.reading && !isLeaving) return record.reading;
  clearTimeout(record.timer);
  record.timer = 0;

  const key = keyOf(owner);
  const content = withoutReturnedSends(
    record,
    openComposers.get(key)?.read() || drafts.get(key) || {},
  );
  const files = content.files || [];
  const newSends = [...record.sends].filter((send) => !send.isStored);

  const unread = [files, ...newSends.map(({ draft }) => draft.files || [])]
    .flatMap(imagesOf)
    .filter((file) => !imageBytes.has(file));
  if (unread.length) {
    record.reading ??= Promise.all(unread.map(readImage)).then(() => {
      record.reading = null;
      return save(owner);
    });
    record.saving = record.reading;
    if (!isLeaving) return record.reading;
  }

  const bytesOf = (list) =>
    imagesOf(list)
      .map((file) => imageBytes.get(file))
      .filter(Boolean);
  const changes = record.obsoleteKeys.splice(0).map((obsolete) => ({ key: obsolete }));
  for (const send of newSends) {
    send.isStored = !unread.length;
    changes.push({
      key: send.dbKey,
      draft: toStored(send.draft, { sent: send.sent }),
      images: bytesOf(send.draft.files || []),
    });
  }
  const areStored = !!record.storedFiles && isSameList(files, record.storedFiles);
  const wasRefused =
    files.length > 0 &&
    isSameList(files, record.refusedFiles) &&
    Date.now() - record.refusedAt < RETRY_IMAGES_MS;
  const images = wasRefused ? [] : bytesOf(files);
  // Only in one step with all images, or once those are known to be there. Also without a
  // text: it may be sent or deleted before the copies are.
  const hasAllImages = areStored ? record.areImagesStored : images.length === files.length;
  const copies = hasAllImages ? [...record.copies] : [];
  const isKept = !isEmpty(content) || copies.length > 0;
  if (isKept) {
    changes.push({
      key: record.dbKey,
      draft: toStored(content, { copies }),
      images: areStored ? undefined : images,
    });
  } else if (record.isStored) changes.push({ key: record.dbKey });
  const changesImages = isKept ? !areStored : record.isStored;
  record.isStored = isKept;
  if (!changes.length) return undefined;
  const write = {};
  if (changesImages) Object.assign(record, { imageWrite: write, storedFiles: null });
  record.saving = writeDrafts(changes).then((isStored) => {
    if (record.imageWrite !== write) return isStored;
    record.imageWrite = null;
    if (!isStored && images.length) {
      Object.assign(record, { refusedFiles: files.slice(), refusedAt: Date.now() });
    } else if (isStored && !wasRefused && !unread.length) {
      Object.assign(record, { storedFiles: files.slice(), areImagesStored: hasAllImages });
    }
    return isStored;
  });
  return record.saving;
}

function saveChanges() {
  for (const { owner, timer, reading } of records.values()) {
    if (timer || reading) save(owner, { isLeaving: true });
  }
  rescueUnfinishedWrites();
}

let started = false;
function start() {
  if (started) return;
  started = true;
  // Held for as long as this window exists, however it ends.
  navigator.locks?.request(windowLock(windowId), () => new Promise(() => {})).catch(() => {});
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') saveChanges();
  });
  window.addEventListener('pagehide', saveChanges);
  // On a reload the other two come too late to write in Chromium and WebKit.
  window.addEventListener('beforeunload', saveChanges);
}

// Runs `use` once the window is gone, and not at all while it stays open. Browsers
// have no locks on a plain http address: there a second window gets a copy.
async function whenWindowIsGone(id, use) {
  if (!navigator.locks) return use();
  const signal = AbortSignal.timeout?.(WINDOW_GONE_TIMEOUT_MS);
  return navigator.locks.request(windowLock(id), { signal }, use).catch(() => {});
}

// A command says by itself that it may have run, see `mayHaveRun`.
const isMessage = (sent) => !!sent && !sent.commandId;

async function takeOverDrafts(owner, composer) {
  const isOpen = () => openComposers.get(keyOf(owner)) === composer;
  const keys = await listDraftKeys(owner.machineId, owner.sessionId);
  await Promise.all(
    keys
      .filter(([, , id]) => id !== windowId)
      .map((key) =>
        whenWindowIsGone(key[2], async () => {
          const stored = await readDraft(key);
          if (!stored) return;
          const { text, textAttachments, imageCount, isCommand, mayHaveRun, sent } = stored.draft;
          const hasContent = !isEmpty({ text, textAttachments }) || imageCount > 0;
          const wasDelivered = !!sent && (await composer.wasDelivered(sent));
          if (!isOpen()) return;
          recordOf(owner).obsoleteKeys.push(key);
          for (const name of stored.draft.copies || []) recordOf(owner).copies.add(name);
          if (!wasDelivered && hasContent) {
            const files = stored.images.map((image) => {
              const file = new File([image.bytes], image.name, image);
              imageBytes.set(file, image);
              return file;
            });
            const isShown = composer.read().text.trim() === text.trim();
            composer.receive(
              {
                text: isShown ? '' : text,
                isShown,
                files,
                textAttachments,
                isCommand,
                mayHaveRun,
              },
              { wasBeingSent: isMessage(sent), lostImages: imageCount - files.length },
            );
          }
          await save(owner);
        }),
      ),
  );
}

// Whether the text given back holds a message that may have arrived.
function aboutReturned(owner, { onlyNew = false } = {}) {
  let wasBeingSent = false;
  for (const send of recordOf(owner).sends) {
    if (isMessage(send.sent) && send.isReturned && (send.isNew || !onlyNew)) wasBeingSent = true;
    send.isNew = false;
  }
  return { wasBeingSent };
}

/**
 * Puts `draft` in front of what the session's composer holds, open or not. Resolves to
 * whether it is stored on the device with all its images. `copies` are the names of its
 * copies on the server, kept in the same step.
 */
export async function returnDraft(owner, draft, { copies = [] } = {}) {
  const record = recordOf(owner);
  for (const name of copies) record.copies.add(name);
  if (!isEmpty(draft)) {
    const key = keyOf(owner);
    const composer = openComposers.get(key);
    if (composer) composer.receive(draft, aboutReturned(owner, { onlyNew: true }));
    else drafts.set(key, mergeDrafts(draft, drafts.get(key) || {}));
  }
  let saving = save(owner);
  let isWritten = await saving;
  // A newer save has the images too, and decides whether they are there.
  while (record.saving && record.saving !== saving) {
    saving = record.saving;
    isWritten = await saving;
  }
  const isStored = !!isWritten && !!record.storedFiles && record.areImagesStored;
  if (!isStored) for (const name of copies) record.copies.delete(name);
  return isStored;
}

export const ownCopies = (owner) => [...recordOf(owner).copies];

/** The names in all drafts of the session on this device, also those of other windows. */
export async function copiesOnDevice({ machineId, sessionId }) {
  let names = [];
  const read = readCopies(machineId, sessionId).then((found) => (names = found));
  await atMost(MAX_COPIES_WAIT_MS, read);
  return new Set(names);
}

/** For copies that are no longer on the server. */
export function forgetCopies(owner, names) {
  if (!names.length) return;
  for (const name of names) recordOf(owner).copies.delete(name);
  void save(owner);
}

/**
 * Registers the open composer. `read()` returns its content. `receive(draft, about)`
 * gets the kept draft now and any returned later; `about` says whether it holds a
 * message that may have arrived, and how many images are missing. `wasDelivered(sent)`
 * says whether a message that was being sent then has arrived, see startSend().
 *
 * Call `changed(hasContent)` on every change, and `close()` while `read()` still works.
 */
export function openDraft(owner, { read, receive, wasDelivered = () => false }) {
  start();
  const key = keyOf(owner);
  const composer = { read, receive, wasDelivered, isForgotten: false };
  openComposers.set(key, composer);
  const kept = drafts.get(key);
  drafts.delete(key);
  if (kept) receive(kept, aboutReturned(owner));
  void takeOverDrafts(owner, composer);
  return {
    changed: (hasContent) => {
      if (composer.isForgotten) return;
      const record = recordOf(owner);
      if (!hasContent) save(owner);
      else record.timer ||= setTimeout(() => save(owner), SAVE_DELAY_MS);
    },
    close: () => {
      if (openComposers.get(key) === composer) openComposers.delete(key);
      if (!composer.isForgotten) returnDraft(owner, read());
    },
  };
}

/**
 * Keeps `draft` on the device while its message is on the way, apart from what is
 * typed meanwhile. `sent` is given to `wasDelivered` if the app dies before the
 * answer. Call it before clearing the composer, and the returned function once the
 * request has ended, before giving back a draft that failed.
 *
 * Without an answer nobody knows whether the message arrived, and a page that is
 * reloaded sees its own request fail like that. With `mayHaveArrived` the draft
 * therefore stays marked on the device for as long as it is given back unchanged.
 */
export function startSend(owner, draft, sent) {
  const record = recordOf(owner);
  const send = {
    dbKey: [...record.dbKey, (sendCount += 1)],
    draft: { files: [], textAttachments: [], ...draft },
    sent,
    isStored: false,
    isReturned: false,
  };
  record.sends.add(send);
  // Later in this task, so that emptying the composer is saved in the same step.
  queueMicrotask(() => save(owner));
  return ({ mayHaveArrived = false } = {}) => {
    if (mayHaveArrived) {
      send.isReturned = send.isNew = true;
      return;
    }
    record.sends.delete(send);
    recordOf(owner).obsoleteKeys.push(send.dbKey);
    queueMicrotask(() => save(owner));
  };
}

/**
 * Makes the request of a send, after startSend(), and returns its result.
 *
 * It first waits until the device knows of the send. Browsers save one change after the
 * other, so on a slow disk the message could arrive while the device still has its text
 * as unsent. If the app died then, the text would come back without a warning.
 *
 * It also waits for the answer to the sends before it: they may have waited for the same
 * save, and would now leave at once and arrive in any order. Neither wait is longer than
 * a second.
 *
 * holdBackSends() ends the wait: this then throws an error with `isHeldBack`, and the
 * request is never made. Not so with `staysOnStop`.
 *
 * `request` gets an id for the server, by which a Stop can name it.
 */
export async function sendInTurn(
  owner,
  request,
  { staysOnStop = false, id = newClientId('send') } = {},
) {
  const record = recordOf(owner);
  const { earlierSends } = record;
  let finish;
  const finished = new Promise((resolve) => (finish = resolve));
  record.earlierSends = Promise.all([earlierSends, finished]);
  let holdBack;
  const heldBack = new Promise((resolve, reject) => {
    holdBack = () => reject(Object.assign(new Error('held back'), { isHeldBack: true }));
  });
  if (!staysOnStop) record.waitingSends.add(holdBack);
  const waitForTurn = async () => {
    // startSend() saves later in its task.
    await Promise.resolve();
    await atMost(MAX_WAIT_MS, record.saving);
    await atMost(MAX_WAIT_MS, earlierSends);
  };
  try {
    await Promise.race([waitForTurn(), heldBack]);
    record.waitingSends.delete(holdBack);
    if (!staysOnStop) record.unansweredSends.add(id);
    return await request(id);
  } finally {
    record.waitingSends.delete(holdBack);
    record.unansweredSends.delete(id);
    finish();
  }
}

async function atMost(ms, promise) {
  let timer;
  const tooLate = new Promise((resolve) => {
    timer = setTimeout(resolve, ms);
  });
  await Promise.race([promise, tooLate]);
  clearTimeout(timer);
}

/**
 * For Stop: what has not left yet does not leave. Returns the ids of those that have left
 * and have no answer: Stop can reach the server before them, which then refuses them.
 */
export function holdBackSends(owner) {
  const { waitingSends, unansweredSends } = recordOf(owner);
  for (const holdBack of waitingSends) holdBack();
  return [...unansweredSends];
}

/** For the status request, which says which of them have arrived. */
export const unansweredSends = (owner) => [...recordOf(owner).unansweredSends];

/**
 * The answer of a message can get lost, or take minutes to fail. Without `arrived` the
 * server is an older one and cannot say.
 */
export function noteArrivedSends(owner, asked, arrived = asked) {
  for (const id of arrived) recordOf(owner).unansweredSends.delete(id);
}

/** While true, a server that says "idle" may only not have the message yet. */
export function hasUnansweredSends(owner) {
  const { waitingSends, unansweredSends } = recordOf(owner);
  return waitingSends.size + unansweredSends.size > 0;
}

/** For deleted sessions, with their btw chats. */
export function forgetDrafts(machineId, sessionIds) {
  const ids = new Set(sessionIds.flatMap((id) => [id, `btw:${id}`]));
  for (const sessionId of ids) {
    const key = keyOf({ machineId, sessionId });
    const composer = openComposers.get(key);
    if (composer) composer.isForgotten = true;
    openComposers.delete(key);
    drafts.delete(key);
    clearTimeout(records.get(key)?.timer);
    records.delete(key);
  }
  return deleteDrafts(([machine, session]) => machine === machineId && ids.has(session));
}

/** Drops the drafts of machines that are no longer in the hub's list. */
export function keepDraftsOfMachines(machineIds) {
  const isGone = (machineId) => !!machineId && !machineIds.includes(machineId);
  for (const [key, { owner }] of records) {
    if (!isGone(owner.machineId) || openComposers.has(key)) continue;
    drafts.delete(key);
    records.delete(key);
  }
  return deleteDrafts(([machineId]) => isGone(machineId));
}

export function addDraftToComposer(
  draft,
  {
    textarea,
    attachments,
    autoResizeTextarea = () => {},
    updateSendEnabled = () => {},
    getDraftMode = () => ({}),
    setDraftMode = () => {},
  },
) {
  const typed = textarea.value;
  const { selectionStart, selectionEnd } = textarea;
  const merged = mergeDrafts(draft, {
    text: typed,
    files: attachments.files(),
    textAttachments: attachments.textAttachments(),
    ...getDraftMode(),
  });
  textarea.value = merged.text;
  setDraftMode(merged);
  if (typed.trim()) {
    const shift = merged.text.length - typed.length;
    textarea.setSelectionRange(selectionStart + shift, selectionEnd + shift);
  }
  if (draft.files?.length || draft.textAttachments?.length) {
    attachments.restore({ files: merged.files, textAttachments: merged.textAttachments });
  }
  autoResizeTextarea();
  updateSendEnabled();
}
