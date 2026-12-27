import { apiUrl } from '../../shared/machine.js';

// Saves under way, per machine and project. Shared, because the next session
// of the same project loads its notes while the previous one still saves them.
const saves = new Map();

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
  let loading = false;
  let everLoaded = false;
  // A live event during a load: newer than its reply.
  let newer = null;
  const savesKey = JSON.stringify([machineId, projectPath]);
  let lastSaved = textarea ? textarea.value : '';

  function setStatus(text, cls) {
    if (!statusEl) return;
    statusEl.textContent = text;
    statusEl.className = `scratchpad-status ${cls || ''}`.trim();
  }

  async function load() {
    if (!projectPath || !textarea) return;
    if (loading) return;
    if (everLoaded && isDirty()) return save();
    loading = true;
    newer = null;
    const before = everLoaded ? textarea.value : lastSaved;
    let typedMeanwhile = false;
    try {
      if (saves.has(savesKey)) await saves.get(savesKey);
      const res = await fetchImpl(
        apiUrl(`/api/scratchpad?project=${encodeURIComponent(projectPath)}`, machineId),
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const content = newer ?? data.content ?? '';
      typedMeanwhile = textarea.value !== before;
      if (!typedMeanwhile) textarea.value = content;
      // Typed before the notes were ever shown: add to them, never replace them.
      else if (!everLoaded && content) textarea.value = `${content}\n${textarea.value}`;
      lastSaved = content;
      everLoaded = true;
      if (!typedMeanwhile) setStatus('Saved', 'saved');
    } catch {
      setStatus('Load failed', '');
    } finally {
      loading = false;
    }
    if (typedMeanwhile) await save();
  }

  // One request at a time: a slower, older one must not land last.
  function save() {
    const saving = (saves.get(savesKey) || Promise.resolve()).then(saveNow).finally(() => {
      if (saves.get(savesKey) === saving) saves.delete(savesKey);
    });
    saves.set(savesKey, saving);
    return saving;
  }

  async function saveNow() {
    // A save replaces the whole scratchpad, so not before it has been loaded.
    if (!projectPath || !textarea || loading || !isCurrent()) return;
    const content = textarea.value;
    if (content === lastSaved) return;
    setStatus('Saving…', 'saving');
    try {
      const res = await fetchImpl(apiUrl('/api/scratchpad', machineId), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ project: projectPath, content }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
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
    if (loading) newer = content ?? '';
    if (loading || isDirty()) return false;
    const next = content ?? '';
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
      void (everLoaded ? save() : isDirty() && load());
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
