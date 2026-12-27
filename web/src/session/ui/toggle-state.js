export const TOGGLE_STATE_STORAGE_KEY = 'pi.sessionDetail.toggleState';
export const TOGGLE_DEFAULT_SETTING_KEYS = {
  activityView: 'pi-web:v1:toggle:activity',
  thinkingExpanded: 'pi-web:v1:toggle:thinking',
  toolsVisible: 'pi-web:v1:toggle:tools',
  toolOutputsExpanded: 'pi-web:v1:toggle:tool-outputs',
};
export const toggleStateDefaults = {
  activityView: true,
  thinkingExpanded: true,
  toolsVisible: true,
  toolOutputsExpanded: false,
};

function readBoolSetting(storage, key, fallback) {
  try {
    const raw = storage?.getItem(key);
    if (raw === 'true') return true;
    if (raw === 'false') return false;
  } catch (_) {}
  return fallback;
}

// Read the persisted per-session map. Older builds stored a single flat state
// object at this key (one shared override for every session); that shape is
// discarded here so the configured Session Display defaults apply going
// forward instead of being shadowed by a stale global toggle.
function readSessionMap(storage) {
  try {
    const raw = storage?.getItem(TOGGLE_STATE_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    if (
      'thinkingExpanded' in parsed ||
      'toolsVisible' in parsed ||
      'toolOutputsExpanded' in parsed
    ) {
      // Old flat-state shape — treat as no overrides.
      return {};
    }
    return parsed;
  } catch (_) {
    return {};
  }
}

/** The key of a session's saved toggles; the same session id can exist on two machines. */
export const toggleSessionKey = (machineId, sessionId) =>
  machineId ? JSON.stringify([machineId, sessionId]) : sessionId;

// loadToggleState builds the initial header-toggle state in three layers:
// 1. Hardcoded defaults (toggleStateDefaults).
// 2. Server-backed per-user defaults (TOGGLE_DEFAULT_SETTING_KEYS), already
//    mirrored into localStorage by the settings hydration on page load.
// 3. The per-session override for `sessionId`, if any — set when the user
//    toggled a header button in that specific session, so the next time they
//    open the SAME session it remembers their last choice. Other sessions are
//    not affected, so changing a default in /settings takes effect everywhere
//    the user hasn't explicitly overridden it.
export function loadToggleState({ sessionId = '', storage = globalThis.localStorage } = {}) {
  const state = { ...toggleStateDefaults };
  for (const [stateKey, settingKey] of Object.entries(TOGGLE_DEFAULT_SETTING_KEYS)) {
    state[stateKey] = readBoolSetting(storage, settingKey, state[stateKey]);
  }
  if (!sessionId) return state;
  const saved = readSessionMap(storage)[sessionId];
  if (saved && typeof saved === 'object') {
    // Records saved before the activity view existed have no activityView, so
    // the configured default applies to those sessions.
    if (typeof saved.activityView === 'boolean') state.activityView = saved.activityView;
    if (typeof saved.thinkingExpanded === 'boolean')
      state.thinkingExpanded = saved.thinkingExpanded;
    if (typeof saved.toolsVisible === 'boolean') state.toolsVisible = saved.toolsVisible;
    if (typeof saved.toolOutputsExpanded === 'boolean')
      state.toolOutputsExpanded = saved.toolOutputsExpanded;
  }
  return state;
}

export function saveToggleState(state, { sessionId = '', storage = globalThis.localStorage } = {}) {
  if (!sessionId) return;
  try {
    const map = readSessionMap(storage);
    map[sessionId] = {
      activityView: state.activityView,
      thinkingExpanded: state.thinkingExpanded,
      toolsVisible: state.toolsVisible,
      toolOutputsExpanded: state.toolOutputsExpanded,
    };
    storage?.setItem(TOGGLE_STATE_STORAGE_KEY, JSON.stringify(map));
  } catch (_) {}
}

// The activity view replaces the other three toggles: while it is on, nodes are
// rendered as if they had these values. The stored values stay untouched, so
// turning the activity view off brings the user's own choice back.
function effectiveToggleState(state) {
  if (!state.activityView) return state;
  return { ...state, thinkingExpanded: true, toolsVisible: true, toolOutputsExpanded: false };
}

export function applyToggleStateToNode(node, toggleState) {
  if (!node) return;
  const state = effectiveToggleState(toggleState);
  node.querySelectorAll('.thinking-text').forEach((el) => {
    el.style.display = state.thinkingExpanded ? '' : 'none';
  });
  node.querySelectorAll('.thinking-collapsed').forEach((el) => {
    el.style.display = state.thinkingExpanded ? 'none' : 'block';
  });
  // Question cards wait on the user's answer, so hiding tool calls must not
  // hide them.
  node.querySelectorAll('.tool-execution:not(.ask-question-tool), .compaction').forEach((el) => {
    el.style.display = state.toolsVisible ? '' : 'none';
  });
  // Mirrors the .thinking-text / .thinking-collapsed pair: show a "Tool: <name>
  // ..." placeholder so a hidden tool call still has a visible marker (and an
  // assistant message whose only content is a tool call isn't a stranded
  // timestamp). The placeholder lives next to each .tool-execution in
  // ToolCall.svelte.
  node.querySelectorAll('.tool-call-collapsed').forEach((el) => {
    el.style.display = state.toolsVisible ? 'none' : 'block';
  });
  node.querySelectorAll('.tool-output.expandable').forEach((el) => {
    el.classList.toggle('expanded', state.toolOutputsExpanded);
  });
  node.querySelectorAll('.compaction').forEach((el) => {
    el.classList.toggle('expanded', state.toolOutputsExpanded);
  });
}

export function syncToggleButtons(documentImpl, state) {
  const activityBtn = documentImpl.querySelector('[data-action="toggle-activity"]');
  const buttons = [
    [activityBtn, state.activityView],
    [documentImpl.querySelector('[data-action="toggle-thinking"]'), state.thinkingExpanded],
    [documentImpl.querySelector('[data-action="toggle-tools"]'), state.toolsVisible],
    [documentImpl.querySelector('[data-action="toggle-tool-output"]'), state.toolOutputsExpanded],
  ];
  buttons.forEach(([btn, isActive]) => {
    if (!btn) return;
    if (btn !== activityBtn) btn.hidden = !!state.activityView;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
  });
  const otherTogglesHint = documentImpl.querySelector('.help-hint-other-toggles');
  if (otherTogglesHint) otherTogglesHint.hidden = !!state.activityView;
  // The tool-output toggle has no visible effect while tool calls are hidden,
  // since the output blocks live inside the .tool-execution wrapper that's
  // already display:none. Disable it (and its keyboard shortcut, see
  // createToggleController.toggleToolOutputs) so the control doesn't claim to
  // do something it can't until tools are turned back on.
  const toolOutputBtn = documentImpl.querySelector('[data-action="toggle-tool-output"]');
  if (toolOutputBtn) {
    toolOutputBtn.disabled = !state.toolsVisible;
  }
}

export function createToggleController({
  documentImpl = document,
  storage = globalThis.localStorage,
  sessionId = '',
  initialState = loadToggleState({ sessionId, storage }),
  onActivityView = () => {},
} = {}) {
  const state = initialState;
  const applyToNode = (node) => applyToggleStateToNode(node, state);
  const syncButtons = () => syncToggleButtons(documentImpl, state);
  const save = () => saveToggleState(state, { sessionId, storage });
  const toggle = (key) => {
    state[key] = !state[key];
    save();
    applyToNode(documentImpl);
    syncButtons();
  };
  // The activity view ignores the other three toggles, so their buttons and
  // keyboard shortcuts do nothing while it is on.
  const toggleOutsideActivityView = (key) => {
    if (!state.activityView) toggle(key);
  };

  return {
    state,
    get activityView() {
      return state.activityView;
    },
    get thinkingExpanded() {
      return state.thinkingExpanded;
    },
    get toolsVisible() {
      return state.toolsVisible;
    },
    get toolOutputsExpanded() {
      return state.toolOutputsExpanded;
    },
    applyToNode,
    syncButtons,
    toggleActivityView: () => {
      toggle('activityView');
      onActivityView(state.activityView);
    },
    toggleThinking: () => toggleOutsideActivityView('thinkingExpanded'),
    toggleToolsVisibility: () => toggleOutsideActivityView('toolsVisible'),
    toggleToolOutputs: () => {
      // Hidden tool calls have no visible output to expand or collapse — no-op
      // so the P shortcut and a disabled button click both stay quiet.
      if (!state.toolsVisible) return;
      toggleOutsideActivityView('toolOutputsExpanded');
    },
    // Re-read storage and re-apply. Used by the session runtime once
    // hydrateSettings() resolves so a cold-cache first paint (no server-backed
    // toggle keys in localStorage yet) catches up to the user's configured
    // defaults instead of being stuck on toggleStateDefaults.
    reload() {
      const next = loadToggleState({ sessionId, storage });
      const activityViewChanged = state.activityView !== next.activityView;
      state.activityView = next.activityView;
      state.thinkingExpanded = next.thinkingExpanded;
      state.toolsVisible = next.toolsVisible;
      state.toolOutputsExpanded = next.toolOutputsExpanded;
      applyToNode(documentImpl);
      syncButtons();
      if (activityViewChanged) onActivityView(state.activityView);
    },
    attachHeaderHandlers() {
      documentImpl
        .querySelector('[data-action="toggle-activity"]')
        ?.addEventListener('click', this.toggleActivityView);
      documentImpl
        .querySelector('[data-action="toggle-thinking"]')
        ?.addEventListener('click', this.toggleThinking);
      documentImpl
        .querySelector('[data-action="toggle-tools"]')
        ?.addEventListener('click', this.toggleToolsVisibility);
      documentImpl
        .querySelector('[data-action="toggle-tool-output"]')
        ?.addEventListener('click', this.toggleToolOutputs);
      syncButtons();
    },
  };
}
