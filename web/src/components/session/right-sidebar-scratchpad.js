import { t } from '../../shared/i18n.js';
import { apiUrl } from '../../shared/machine.js';

// Requests wait for each other, so one that never answers must not hold up the rest.
const REQUEST_LIMIT_MS = 20_000;
const LOAD_RETRY_MS = 10_000;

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
} = {}) {
  let saveTimer = null;
  let retryTimer = null;
  let left = false;
  let loading = false;
  let everLoaded = false;
  // The last live event that came during a load, as { content }.
  let announced = null;
  let giveUpLoading;
  const givenUp = new Promise((resolve) => (giveUpLoading = resolve));
  const requestKey = JSON.stringify([machineId, projectPath]);
  let lastSaved = textarea ? textarea.value : '';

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
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } finally {
      clearTimeout(limit);
    }
  }

  // Only loads are tried again by themselves. A save could replace what somebody
  // else wrote meanwhile, so unsaved text waits for the next key press or leaving;
  // load() would save it.
  function loadAgainLater() {
    clearTimeout(retryTimer);
    if (left) return;
    retryTimer = setTimeout(() => {
      if (!everLoaded || !isDirty()) void load();
    }, LOAD_RETRY_MS);
  }

  function load() {
    if (!projectPath || !textarea || loading) return Promise.resolve();
    if (everLoaded && isDirty()) return save();
    loading = true;
    announced = null;
    if (!everLoaded) setStatus(t('session.loadingEarlier'), '');
    const before = everLoaded ? textarea.value : lastSaved;
    return afterLastRequest(requestKey, () => Promise.race([loadNow(before), givenUp]));
  }

  async function fetchNotes() {
    const data = await request(
      apiUrl(`/api/scratchpad?project=${encodeURIComponent(projectPath)}`, machineId),
    );
    return data.content ?? '';
  }

  async function loadNow(before) {
    let typedMeanwhile = false;
    try {
      let content;
      let seen;
      // An event may be older or newer than the reply; a new reply is neither.
      do {
        seen = announced;
        content = await fetchNotes();
      } while (announced !== seen && announced.content !== content);
      typedMeanwhile = textarea.value !== before;
      if (!typedMeanwhile) textarea.value = content;
      // Typed before the notes were ever shown: add to them, never replace them.
      else if (!everLoaded && content) textarea.value = `${content}\n${textarea.value}`;
      lastSaved = content;
      everLoaded = true;
      if (!typedMeanwhile) setStatus('Saved', 'saved');
    } catch {
      setStatus('Load failed', '');
      loading = false;
      if (announced) applyRemote(announced.content);
      loadAgainLater();
    } finally {
      loading = false;
    }
    if (typedMeanwhile) await saveNow();
  }

  function save() {
    return afterLastRequest(requestKey, saveNow);
  }

  async function saveNow() {
    if (!projectPath || !textarea || !isCurrent()) return;
    const content = textarea.value;
    if (content === lastSaved) return;
    setStatus('Saving…', 'saving');
    try {
      await request(apiUrl('/api/scratchpad', machineId), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ project: projectPath, content }),
      });
      lastSaved = content;
      setStatus('Saved', 'saved');
    } catch {
      setStatus('Save failed', '');
    }
  }

  function onInput() {
    setStatus('Saving…', 'saving');
    clearTimeoutImpl(saveTimer);
    saveTimer = setTimeoutImpl(() => (everLoaded ? save() : load()), saveDelayMs);
  }

  function adoptCurrentValue() {
    everLoaded = true;
    if (textarea) lastSaved = textarea.value;
  }

  function isDirty() {
    return !!(textarea && textarea.value !== lastSaved);
  }

  function applyRemote(content) {
    if (!textarea) return false;
    const next = content ?? '';
    if (loading) announced = { content: next };
    if (loading || isDirty()) return false;
    everLoaded = true;
    // Our own debounced save echoes back over SSE; reassigning value would
    // move the caret for no reason.
    if (textarea.value === next) return true;
    textarea.value = next;
    lastSaved = next;
    setStatus('Saved', 'saved');
    return true;
  }

  function bind() {
    textarea?.addEventListener('input', onInput);
    return () => {
      textarea?.removeEventListener('input', onInput);
      clearTimeoutImpl(saveTimer);
      clearTimeout(retryTimer);
      left = true;
      if (isDirty()) void (everLoaded ? save() : load());
      // Nobody waits for these notes any more, so the next page must not either.
      else giveUpLoading();
    };
  }

  return {
    load,
    save,
    setStatus,
    adoptCurrentValue,
    isDirty,
    applyRemote,
    bind,
  };
}
