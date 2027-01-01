// Runtime glue between the chat-composer DOM and the reactive QueueStore that
// drives <QueuePanel>. Pure JS so it can be unit-tested without Svelte.
//
//   - Steer: the message is sent immediately to /api/chat. Because the worker
//     is already running, the server tags the prompt streamingBehavior:"steer"
//     so pi folds it into the active turn. The steer row in the panel is
//     browser-local and disappears either when the user dismisses it or when
//     the run completes.
//   - Queue: enqueueing goes through POST /api/chat/queue; the autonomous
//     server-side drainer dispatches items to the worker when it becomes idle
//     (or via a kick from the queue API). The browser is just a viewer onto
//     the server-side queue, kept in sync by SSE 'queue' events.
//   - sendNow / edit: both atomically take the queued row off the server
//     (POST /api/chat/queue/take) before acting on it — send via /api/chat
//     (sendNow) or put back into the composer (edit), in front of anything typed
//     there. If the user has left the session meanwhile, `returnDraft` keeps
//     the text for the next visit; so does a send that fails. The take returns the
//     row's images, so both work after a reload when the browser no longer
//     holds the original files. If the take finds nothing, the drainer already
//     dispatched the row and we do nothing rather than send it twice.
//
// `activeRun` is driven solely by the `pi-chat-message-sent` (-> true) and
// `pi-worker-done` (-> false) events, so the first message of a run is never
// mistaken for a steer. Runs this page did not start (drained from the queue,
// or found after a reload) are covered by the event's own `steer` flag.
import { splitRules, withoutSender } from '../../../session/render/session-sender.js';
import { showToast } from '../../../shared/toast.js';
import { t } from '../../../shared/i18n.js';
import { addDraftToComposer } from './draft-store.js';
import { parseCompactCommand } from './slash-command.js';

function imagesToFiles(images = [], FileImpl = File) {
  return images.map((image, index) => {
    const binary = atob(image.data);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    const extension = String(image.mimeType || '').split('/')[1] || 'png';
    return new FileImpl([bytes], `queued-image-${index + 1}.${extension}`, {
      type: image.mimeType,
    });
  });
}

/** What Stop took back from pi: messages for the response that pi had not used yet. */
export function stoppedSteersDraft(steers) {
  return {
    text: steers.map(({ message }) => withoutSender(message.replace(/\r\n?/g, '\n'))).join('\n\n'),
    files: imagesToFiles(steers.flatMap(({ images }) => images || [])),
  };
}

export function extractUserText(content) {
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) {
    return content.map((part) => (typeof part === 'string' ? part : part?.text || '')).join('');
  }
  return '';
}

// Form data turns every line break into CRLF.
export const isSameMessage = (one, other) =>
  one.replace(/\r\n?/g, '\n').trim() === other.replace(/\r\n?/g, '\n').trim();

/** How often the user said `message` after the entry `lastEntryId`, '' for the start. */
export function countSaid(entries, { message, lastEntryId = '' }) {
  const before = entries.findIndex(({ id }) => id === lastEntryId);
  if (lastEntryId && before < 0) return 0;
  return entries
    .slice(before + 1)
    .filter(
      (entry) =>
        entry.type === 'message' &&
        entry.message?.role === 'user' &&
        isSameMessage(splitRules(extractUserText(entry.message.content)).text, message),
    ).length;
}

export function setupSteerQueue({
  windowImpl = window,
  store,
  textarea,
  attachments = {
    files: () => [],
    textAttachments: () => [],
    composeMessage: (typed) => typed,
    clear: () => {},
    restore: () => {},
  },
  sendChatMessage = async () => false,
  autoResizeTextarea = () => {},
  updateSendEnabled = () => {},
  queueApi = null,
  getLiveEntries = null,
  // Why a compaction cannot start right now ('' when it can).
  compactBlocked = () => '',
  notify = (message) => showToast(message, { duration: 4000 }),
  FileImpl = File,
  // Keeps content in case the app dies before the answer, see draft-store.js.
  startSend = () => () => {},
  // Makes a request once it may leave, see draft-store.js.
  sendInTurn = (request) => request(),
  // Finds out whether a message without an answer arrived, see message-delivery.js.
  trackDelivery = () => async () => false,
  // Takes back content that was not sent, also after this composer is gone.
  returnDraft = (draft) =>
    addDraftToComposer(draft, { textarea, attachments, autoResizeTextarea, updateSendEnabled }),
} = {}) {
  if (!store) throw new Error('setupSteerQueue: store is required');

  let activeRun = false;

  function enqueueFromComposer() {
    const typed = textarea ? textarea.value.trim() : '';
    const message = attachments.composeMessage(typed);
    const files = (attachments.files?.() || []).slice();
    const textAttachments = (attachments.textAttachments?.() || []).slice();
    if (!message && files.length === 0) return false;
    const draft = { text: typed, files, textAttachments };
    const endSend = startSend(draft, message);
    const hasArrived = trackDelivery(message);
    // Clear the composer synchronously so a rapid second submit can read
    // fresh content from the textarea before our POST round-trips. The store
    // mutation lands later when api.add resolves.
    if (textarea) textarea.value = '';
    attachments.clear?.();
    autoResizeTextarea();
    updateSendEnabled();
    if (textarea && typeof textarea.focus === 'function') textarea.focus();
    // Stop ends the response, not what waits for after it.
    const adding = sendInTurn(() => store.enqueueQueued({ message, displayText: typed, files }), {
      staysOnStop: true,
    });
    return adding.then(
      (item) => {
        endSend();
        return item;
      },
      async (error) => {
        const mayHaveArrived = !error?.isRefusal;
        if (mayHaveArrived && (await hasArrived())) {
          endSend();
          void store.refresh();
          return null;
        }
        endSend({ mayHaveArrived });
        returnDraft(draft);
        notify(t('composer.queueAddFailed', { error: error?.message || String(error) }));
        return null;
      },
    );
  }

  // Take a queued row off the server (with its images). Returns null when the
  // row is already gone — usually the drainer dispatched it a moment ago — so
  // the caller must not act on it.
  async function takeQueued(focused) {
    if (!queueApi || !Number.isInteger(focused.position)) {
      store.takeLocalById(focused.id);
      return { message: focused.text, displayText: focused.displayText, files: [] };
    }
    let taken;
    try {
      taken = await queueApi.take(focused.position);
    } catch {
      void store.refresh();
      return null;
    }
    store.takeLocalById(focused.id);
    return {
      message: String(taken.message ?? ''),
      displayText: String(taken.displayText ?? ''),
      files: imagesToFiles(taken.images, FileImpl),
    };
  }

  async function sendNow(id) {
    const focused = store.items.find((it) => it.id === id);
    if (!focused || focused.kind !== 'queued') return;
    // A queued "/compact …" cannot be steered into a response: it compacts or
    // it waits. Leave the row where it is while it cannot start, rather than
    // taking it off the server and then having nothing to run.
    const isCompact = parseCompactCommand(focused.text) !== null;
    if (isCompact) {
      const reason = compactBlocked();
      if (reason) {
        notify(reason);
        return;
      }
    }
    const taken = await takeQueued(focused);
    if (!taken) return;
    // The row is already off the server.
    const draft = { text: taken.message, files: taken.files };
    const endSend = startSend(draft, taken.message);
    let mayHaveArrived = false;
    let isDone = await sendChatMessage(taken.message, taken.files, {
      onNoAnswer: () => (mayHaveArrived = true),
    });
    if (!isDone && isCompact) {
      // Refused after all (the server saw something this tab had not yet).
      isDone = await store.enqueueQueued(taken).then(
        () => true,
        () => false,
      );
    }
    endSend({ mayHaveArrived: mayHaveArrived && !isDone });
    if (!isDone) returnDraft(draft);
  }

  async function edit(id) {
    const focused = store.items.find((it) => it.id === id);
    if (!focused || focused.kind !== 'queued') return;
    const taken = await takeQueued(focused);
    if (!taken) return;
    // The message, not displayText: that one leaves out quoted text.
    returnDraft({ text: withoutSender(taken.message || taken.displayText), files: taken.files });
    textarea?.focus?.();
  }

  async function pause() {
    try {
      await store.setPaused(true);
    } catch (error) {
      notify(t('composer.queuePauseFailed', { error: error?.message || String(error) }));
    }
  }

  // The server-side drainer kicks itself on PATCH, so no client-side dispatch is needed.
  async function resume() {
    try {
      await store.setPaused(false);
    } catch (error) {
      notify(t('composer.queueResumeFailed', { error: error?.message || String(error) }));
    }
  }

  const onMessageSent = (event) => {
    const message = event?.detail?.message;
    if (activeRun || event?.detail?.steer) {
      store.pushSteer({ text: message });
    }
    activeRun = true;
  };

  // Without this the row or the run of a message that was never sent would stay.
  const onMessageFailed = ({ detail: { message, steer } }) => {
    if (!steer) activeRun = false;
    const row = store.items.findLast((item) => item.kind === 'steer' && item.text === message);
    if (row) store.removeById(row.id);
  };

  const onWorkerDone = () => {
    activeRun = false;
    store.clearSteers();
    // Server drainer dispatches the next queued message; SSE 'queue' event
    // will refresh the panel so the head item disappears from the list.
  };

  // When pi folds a steer into the active turn it appends a user entry to the
  // session JSONL. The live reload fires `pi-session-reload`; we then drop the
  // matching steer chip so it disappears as soon as the steer is observably
  // picked up, instead of waiting until the whole run completes.
  //
  // Strategy: first try a text match (most precise). If we can't match by
  // text — pi could decorate the stored content in ways we don't recognise —
  // fall back to a FIFO clear keyed on "did user messages land after the entry that
  // was last at the previous reload?" (older ones can load in front). Either path is safe because steer chips are
  // only ever added while `activeRun` is true; the next run begins via
  // pi-worker-done's clearSteers().
  const newestId = (entries) => entries.findLast((entry) => entry?.id)?.id;

  function countUserMessagesAfter(entries, id) {
    const index = id ? entries.findIndex((entry) => entry?.id === id) : -1;
    if (id && index < 0) return 0;
    return entries
      .slice(index + 1)
      .filter((entry) => entry?.type === 'message' && entry.message?.role === 'user').length;
  }

  // Seed at attach time so we don't treat existing entries as fresh steer pickups
  // on the first reload.
  let lastEntryId = getLiveEntries ? newestId(getLiveEntries() || []) : undefined;

  function reconcileSteersAgainstEntries() {
    if (!getLiveEntries) return;
    const entries = getLiveEntries() || [];
    let newUserMessages = countUserMessagesAfter(entries, lastEntryId);
    lastEntryId = newestId(entries);
    if (store.steerCount === 0) return;

    // 1) Precise text match.
    if (newUserMessages > 0) {
      const recent = new Set();
      let scanned = 0;
      for (let i = entries.length - 1; i >= 0 && scanned < 25; i -= 1) {
        const entry = entries[i];
        if (!entry || entry.type !== 'message') continue;
        if (entry.message?.role !== 'user') continue;
        const text = extractUserText(entry.message.content).trim();
        if (text) recent.add(text);
        scanned += 1;
      }
      const matched = store.items.filter(
        (item) => item.kind === 'steer' && recent.has(String(item.text || '').trim()),
      );
      for (const item of matched) {
        store.removeById(item.id);
        newUserMessages -= 1;
        if (newUserMessages <= 0) return;
      }
    }

    // 2) FIFO fallback. If pi's stored content doesn't match our captured chip
    // text exactly (decorated user entries, etc.) we still pop one steer chip
    // per newly arrived user message, oldest first.
    while (newUserMessages > 0 && store.steerCount > 0) {
      const head = store.items.find((item) => item.kind === 'steer');
      if (!head) break;
      store.removeById(head.id);
      newUserMessages -= 1;
    }
  }

  store.actions.sendNow = sendNow;
  store.actions.edit = edit;
  store.actions.pause = pause;
  store.actions.resume = resume;

  windowImpl.addEventListener('pi-chat-message-sent', onMessageSent);
  windowImpl.addEventListener('pi-chat-message-failed', onMessageFailed);
  windowImpl.addEventListener('pi-worker-done', onWorkerDone);
  windowImpl.addEventListener('pi-session-reload', reconcileSteersAgainstEntries);

  return {
    enqueueFromComposer,
    sendNow,
    edit,
    resume,
    queuedCount: () => store.queuedCount,
    steerCount: () => store.steerCount,
    dispose: () => {
      windowImpl.removeEventListener('pi-chat-message-sent', onMessageSent);
      windowImpl.removeEventListener('pi-chat-message-failed', onMessageFailed);
      windowImpl.removeEventListener('pi-worker-done', onWorkerDone);
      windowImpl.removeEventListener('pi-session-reload', reconcileSteersAgainstEntries);
    },
  };
}
