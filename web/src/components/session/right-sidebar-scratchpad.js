import { t } from '../../shared/i18n.js';
import { apiUrl } from '../../shared/machine.js';
import { listNotesDrafts, notesDraft, removeNotesDraft } from './notes-drafts.js';
import { changedLines, hasMarks, mergeAfterLostAnswer, mergeNotes } from './notes-merge.js';

// Requests wait for each other, so one that never answers must not hold up the rest.
const REQUEST_LIMIT_MS = 20_000;
const RETRY_MS = 10_000;
// Others can save again and again between our read and our save.
const MAX_SAVE_TRIES = 5;
// A browser finishes a small request also when its page is closed.
const MAX_KEEPALIVE_CHARS = 20_000;

// The last request per machine and project; the next one waits for it. Shared,
// because the next session of the same project opens while the previous one may
// still have to load the notes, add what was typed to them and save.
const lastRequests = new Map();

function afterLastRequest(key, request) {
  const last = lastRequests.get(key);
  const done = (last ? last.then(request) : request()).finally(() => {
    if (lastRequests.get(key) === done) lastRequests.delete(key);
  });
  lastRequests.set(key, done);
  return done;
}

// A textarea has no other line ends, and the comparisons go by line.
const withPlainLineEnds = (text) => (text ?? '').replace(/\r\n?/g, '\n');

/** Shows `text`, and leaves the cursor and what is in view where they are. */
function replaceText(textarea, text) {
  if (textarea.ownerDocument.activeElement !== textarea) {
    const { scrollTop } = textarea;
    textarea.value = text;
    textarea.scrollTop = scrollTop;
    return;
  }
  const lines = textarea.value.split('\n');
  const lineStarts = [0];
  for (const line of lines) lineStarts.push(lineStarts.at(-1) + line.length + 1);
  const length = textarea.value.length;
  for (const { start, end, lines: added } of changedLines(lines, text.split('\n')).reverse()) {
    let from = lineStarts[start];
    let to = lineStarts[end];
    let insert = added.map((line) => `${line}\n`).join('');
    // The last line has no line end of its own.
    if (to > length) {
      to = length;
      insert = insert.slice(0, -1);
      if (from > length || !added.length) {
        from -= 1;
        if (added.length) insert = `\n${insert}`;
      }
      from = Math.max(0, from);
    }
    const isAbove = to <= textarea.selectionStart;
    const height = textarea.scrollHeight;
    textarea.setRangeText(insert, from, to, 'preserve');
    if (isAbove) textarea.scrollTop += textarea.scrollHeight - height;
  }
}

export function createScratchpadController({
  projectPath = '',
  machineId,
  textarea,
  statusEl,
  fetchImpl = fetch,
  setTimeoutImpl = setTimeout,
  clearTimeoutImpl = clearTimeout,
  saveDelayMs = 1000,
  // False once another computer answers under this machine's id.
  isCurrent = () => true,
  // Gets whether the notes have a place that both sides changed.
  onConflictChange = () => {},
  // Gets the id of the newest text that a save without a version replaced, or 0.
  onReplaced = () => {},
} = {}) {
  let saveTimer = null;
  let retryTimer = null;
  let left = false;
  let loading = false;
  let everLoaded = false;
  // The last live event that came during a load, as { content, version }.
  let announced = null;
  let giveUpLoading;
  const givenUp = new Promise((resolve) => (giveUpLoading = resolve));
  const requestKey = JSON.stringify([machineId, projectPath]);
  const draft = notesDraft(machineId, projectPath);
  // Drafts of earlier pages that are in the text now.
  let takenOver = [];
  // The notes as the server had them, and their version. Undefined for a pi-web that
  // has no versions, and for notes that came with the page.
  let lastSaved = textarea ? textarea.value : '';
  let version;
  // A text that was sent and whose answer has not come, or never came. It may be the
  // notes by now, also when the user has taken that change back meanwhile.
  let sent;
  // Changing the text would break off what an input method is composing.
  let composing = false;

  function setStatus(text, cls) {
    if (!statusEl) return;
    statusEl.textContent = text;
    statusEl.className = `scratchpad-status ${cls || ''}`.trim();
  }

  // Fails after the limit, also while the body is read.
  async function request(url, init) {
    const controller = new AbortController();
    const limit = setTimeout(() => controller.abort(), REQUEST_LIMIT_MS);
    try {
      const res = await fetchImpl(url, { ...init, signal: controller.signal });
      const reply = res.ok || res.status === 409 ? await res.json() : null;
      if (!res.ok && reply?.code !== 'scratchpad_changed') {
        throw Object.assign(new Error(`HTTP ${res.status}`), { status: res.status });
      }
      if (reply?.lastReplaced !== undefined) onReplaced(reply.lastReplaced);
      return { ...reply, isRefused: !res.ok };
    } finally {
      clearTimeout(limit);
    }
  }

  // load() saves instead when there is unsaved text.
  function tryAgainLater() {
    clearTimeout(retryTimer);
    if (!left) retryTimer = setTimeout(() => void load(), RETRY_MS);
  }

  // The marks are in the notes, so the notice is also there after a reload and in
  // another window, until the user has removed them.
  function reportConflict() {
    onConflictChange(hasMarks(textarea.value));
  }

  function load() {
    if (!projectPath || !textarea || loading) return Promise.resolve();
    if (everLoaded && isOpen()) return save();
    loading = true;
    announced = null;
    if (!everLoaded) setStatus(t('session.loadingEarlier'), '');
    return afterLastRequest(requestKey, () => Promise.race([loadNow(), givenUp]));
  }

  function fetchNotes() {
    return request(apiUrl(`/api/scratchpad?project=${encodeURIComponent(projectPath)}`, machineId));
  }

  /** The texts that saves without a version replaced: [{ id, content, replacedAt }]. */
  async function fetchReplaced() {
    const query = `project=${encodeURIComponent(projectPath)}&replaced=1`;
    return (await request(apiUrl(`/api/scratchpad?${query}`, machineId))).replaced || [];
  }

  // `text` was typed on `base`.
  function mergeInto(theirs, base, text, sentText) {
    if (sentText === undefined) return mergeNotes(base, text, theirs).text;
    return mergeAfterLostAnswer(base, sentText, text, theirs).text;
  }

  /** Takes the server's text and version, and keeps what was typed. */
  function receive(reply) {
    const theirs = withPlainLineEnds(reply.content);
    const mine = textarea.value;
    const merged = mergeInto(theirs, lastSaved, mine, sent);
    if (merged !== mine) replaceText(textarea, merged);
    lastSaved = theirs;
    version = reply.version;
    sent = undefined;
    reportConflict();
  }

  /** Text that an earlier page could not save. */
  async function takeOverDrafts() {
    for (const { key, base = '', sent: sentText, text = '' } of await listNotesDrafts(
      machineId,
      projectPath,
    )) {
      const merged = mergeInto(textarea.value, base, text, sentText);
      if (merged === textarea.value) removeNotesDraft(key);
      else {
        replaceText(textarea, merged);
        takenOver.push(key);
      }
    }
    reportConflict();
  }

  async function loadNow() {
    let justRead = false;
    try {
      let reply;
      let seen;
      // An event may be older or newer than the reply; a new reply is neither.
      do {
        seen = announced;
        reply = await fetchNotes();
      } while (announced !== seen && announced.content !== (reply.content ?? ''));
      if (composing) {
        tryAgainLater();
        return;
      }
      receive(reply);
      justRead = true;
      if (!everLoaded) await takeOverDrafts();
      everLoaded = true;
      if (!isOpen()) setStatus('Saved', 'saved');
    } catch {
      setStatus('Load failed', '');
      loading = false;
      if (announced && !isOpen()) show(announced);
      tryAgainLater();
    } finally {
      loading = false;
    }
    if (everLoaded && isOpen()) await saveNow({ justRead });
  }

  function save() {
    return afterLastRequest(requestKey, saveNow);
  }

  // The draft says what the page says. An older one would bring back a change that the
  // user has taken back: the next page would save it, and could empty the notes.
  function updateDraft() {
    if (!textarea || !isCurrent()) return;
    if (isOpen() && !draft.keep({ base: lastSaved, sent, text: textarea.value })) return;
    if (!isOpen()) draft.remove();
    takenOver.splice(0).forEach(removeNotesDraft);
  }

  async function saveNow({ justRead = false } = {}) {
    if (!projectPath || !textarea || !isCurrent() || !isOpen()) return;
    setStatus('Saving…', 'saving');
    updateDraft();
    try {
      for (let tries = 0; isOpen(); tries++) {
        if (tries === MAX_SAVE_TRIES) throw new Error('the notes keep changing');
        // onInput() comes back to this when the input method is done.
        if (composing) return;
        // Look first without a version to compare, and when an earlier save may have
        // arrived. So there is never more than one whose fate is not known.
        if ((!version || sent !== undefined) && !(justRead && tries === 0)) {
          const reply = await fetchNotes();
          if (composing) return;
          receive(reply);
          if (!isOpen()) break;
        }
        const content = textarea.value;
        const body = JSON.stringify({ project: projectPath, content, version });
        sent = content;
        updateDraft();
        const reply = await request(apiUrl('/api/scratchpad', machineId), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body,
          keepalive: body.length < MAX_KEEPALIVE_CHARS,
        });
        if (reply.isRefused) {
          sent = undefined;
          if (composing) return;
          receive(reply);
          updateDraft();
          continue;
        }
        lastSaved = content;
        version = reply.version;
        sent = undefined;
        break;
      }
      takenOver.splice(0).forEach(removeNotesDraft);
      updateDraft();
      // Not when something was typed during the request.
      if (!isOpen()) setStatus('Saved', 'saved');
    } catch (err) {
      updateDraft();
      setStatus('Save failed', '');
      // Too long: only the user can change that.
      if (err.status !== 413) tryAgainLater();
    }
  }

  function onInput() {
    reportConflict();
    updateDraft();
    setStatus('Saving…', 'saving');
    clearTimeoutImpl(saveTimer);
    saveTimer = setTimeoutImpl(() => (everLoaded ? save() : load()), saveDelayMs);
  }

  /** For notes that came with the page. */
  function adoptCurrentValue() {
    everLoaded = true;
    if (!textarea) return;
    lastSaved = textarea.value;
    void takeOverDrafts().then(() => {
      if (takenOver.length) void save();
    });
  }

  function isDirty() {
    return !!(textarea && textarea.value !== lastSaved);
  }

  /** Whether there is something to save, or a save that may have changed the notes. */
  function isOpen() {
    return isDirty() || sent !== undefined;
  }

  function show({ content, version: shown }) {
    everLoaded = true;
    const next = withPlainLineEnds(content);
    // Our own debounced save echoes back over SSE.
    if (textarea.value !== next) replaceText(textarea, next);
    lastSaved = next;
    version = shown;
    reportConflict();
    setStatus('Saved', 'saved');
  }

  // A live event. Returns whether its text is on the page.
  function applyRemote(content, remoteVersion) {
    if (!textarea) return false;
    const next = { content: content ?? '', version: remoteVersion };
    if (loading) {
      announced = next;
      return false;
    }
    if (remoteVersion) {
      if (remoteVersion === version) return true;
      // Our own save, whose answer is still to come.
      if (next.content === sent) return false;
      // It may be late and older than what the server has now, so ask. After a save
      // that is under way, which can bring this version or make the page clean.
      void afterLastRequest(requestKey, async () => {
        if (left || remoteVersion === version) return;
        announced = null;
        await (isOpen() ? saveNow() : loadNow());
      });
      return false;
    }
    if (isOpen() || composing) return false;
    show(next);
    return true;
  }

  function bind() {
    const onCompositionStart = () => (composing = true);
    const onCompositionEnd = () => {
      composing = false;
      onInput();
    };
    const onOnline = () => {
      if (isOpen()) void load();
    };
    // The last chance on a phone, and before a reload or closing.
    const onHidden = () => {
      if (document.visibilityState !== 'hidden' || !isOpen()) return;
      updateDraft();
      if (everLoaded) void save();
    };
    const listeners = [
      [textarea, 'input', onInput],
      [textarea, 'compositionstart', onCompositionStart],
      [textarea, 'compositionend', onCompositionEnd],
      [window, 'online', onOnline],
      [window, 'pagehide', updateDraft],
      [document, 'visibilitychange', onHidden],
    ];
    for (const [target, type, listener] of listeners) target?.addEventListener(type, listener);
    return () => {
      for (const [target, type, listener] of listeners) target?.removeEventListener(type, listener);
      clearTimeoutImpl(saveTimer);
      clearTimeout(retryTimer);
      left = true;
      composing = false;
      updateDraft();
      if (isOpen()) void (everLoaded ? save() : load()).finally(draft.letGo);
      // Nobody waits for these notes any more, so the next page must not either.
      else {
        giveUpLoading();
        draft.letGo();
      }
    };
  }

  return {
    load,
    save,
    setStatus,
    adoptCurrentValue,
    isDirty,
    applyRemote,
    fetchReplaced,
    bind,
  };
}
