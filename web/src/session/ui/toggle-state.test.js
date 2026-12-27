import { describe, expect, it, vi } from 'vitest';
import { JSDOM } from 'jsdom';
import {
  applyToggleStateToNode,
  createToggleController,
  loadToggleState,
  saveToggleState,
  syncToggleButtons,
  TOGGLE_DEFAULT_SETTING_KEYS,
  TOGGLE_STATE_STORAGE_KEY,
} from './toggle-state.js';

function makeStorage(initial = {}) {
  const data = { ...initial };
  return {
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => {
      data[k] = String(v);
    },
    removeItem: (k) => {
      delete data[k];
    },
    _data: data,
  };
}

describe('toggle state helpers', () => {
  it('returns the hardcoded defaults when nothing is stored', () => {
    expect(loadToggleState({ storage: makeStorage() })).toEqual({
      activityView: true,
      thinkingExpanded: true,
      toolsVisible: true,
      toolOutputsExpanded: false,
    });
  });

  it('reads configured defaults from settings storage before falling back to hardcoded defaults', () => {
    const storage = makeStorage({
      [TOGGLE_DEFAULT_SETTING_KEYS.thinkingExpanded]: 'false',
      [TOGGLE_DEFAULT_SETTING_KEYS.toolOutputsExpanded]: 'true',
      // toolsVisible left unset → falls back to hardcoded default (true).
    });
    expect(loadToggleState({ storage })).toEqual({
      activityView: true,
      thinkingExpanded: false,
      toolsVisible: true,
      toolOutputsExpanded: true,
    });
  });

  it('per-session override wins over configured setting defaults, scoped to that session id', () => {
    const storage = makeStorage({
      [TOGGLE_DEFAULT_SETTING_KEYS.thinkingExpanded]: 'false',
      [TOGGLE_STATE_STORAGE_KEY]: JSON.stringify({
        'sess-a': { thinkingExpanded: true },
      }),
    });
    expect(loadToggleState({ sessionId: 'sess-a', storage })).toEqual({
      activityView: true,
      thinkingExpanded: true,
      toolsVisible: true,
      toolOutputsExpanded: false,
    });
    // Another session has no override, so the configured default applies.
    expect(loadToggleState({ sessionId: 'sess-b', storage })).toEqual({
      activityView: true,
      thinkingExpanded: false,
      toolsVisible: true,
      toolOutputsExpanded: false,
    });
  });

  it('discards the old global flat-state blob so the configured default applies', () => {
    // Simulate the pre-migration shape: a single flat state object at the key.
    // Without the migration, this would have shadowed every session.
    const storage = makeStorage({
      [TOGGLE_DEFAULT_SETTING_KEYS.toolOutputsExpanded]: 'false',
      [TOGGLE_STATE_STORAGE_KEY]: JSON.stringify({
        thinkingExpanded: true,
        toolsVisible: true,
        toolOutputsExpanded: true,
      }),
    });
    expect(loadToggleState({ sessionId: 'sess-a', storage })).toEqual({
      activityView: true,
      thinkingExpanded: true,
      toolsVisible: true,
      toolOutputsExpanded: false,
    });
  });

  it('saves state under the session id; no-ops without one', () => {
    const storage = makeStorage();
    saveToggleState(
      {
        activityView: false,
        thinkingExpanded: false,
        toolsVisible: true,
        toolOutputsExpanded: true,
      },
      { sessionId: 'sess-a', storage },
    );
    expect(JSON.parse(storage.getItem(TOGGLE_STATE_STORAGE_KEY))).toEqual({
      'sess-a': {
        activityView: false,
        thinkingExpanded: false,
        toolsVisible: true,
        toolOutputsExpanded: true,
      },
    });

    // Saving for a different session preserves the first one's entry.
    saveToggleState(
      {
        activityView: true,
        thinkingExpanded: true,
        toolsVisible: false,
        toolOutputsExpanded: false,
      },
      { sessionId: 'sess-b', storage },
    );
    expect(JSON.parse(storage.getItem(TOGGLE_STATE_STORAGE_KEY))).toEqual({
      'sess-a': {
        activityView: false,
        thinkingExpanded: false,
        toolsVisible: true,
        toolOutputsExpanded: true,
      },
      'sess-b': {
        activityView: true,
        thinkingExpanded: true,
        toolsVisible: false,
        toolOutputsExpanded: false,
      },
    });

    // Missing sessionId → no write (export view has no useful id).
    const empty = makeStorage();
    saveToggleState(
      { thinkingExpanded: false, toolsVisible: false, toolOutputsExpanded: true },
      { storage: empty },
    );
    expect(empty.getItem(TOGGLE_STATE_STORAGE_KEY)).toBeNull();
  });

  it('applies state to rendered nodes and buttons', () => {
    const dom = new JSDOM(`<div>
      <div class="thinking-text"></div><div class="thinking-collapsed"></div>
      <div class="tool-call-collapsed"></div><div class="tool-execution"></div><div class="tool-output expandable"></div><div class="compaction"></div>
      <button data-action="toggle-thinking"></button><button data-action="toggle-tools"></button><button data-action="toggle-tool-output"></button>
    </div>`);
    const state = { thinkingExpanded: false, toolsVisible: false, toolOutputsExpanded: true };
    applyToggleStateToNode(dom.window.document, state);
    syncToggleButtons(dom.window.document, state);

    expect(dom.window.document.querySelector('.thinking-text').style.display).toBe('none');
    expect(dom.window.document.querySelector('.thinking-collapsed').style.display).toBe('block');
    expect(dom.window.document.querySelector('.tool-execution').style.display).toBe('none');
    // Mirror placeholder appears when tools are hidden so a tool-only assistant
    // message keeps a visible marker instead of just a stranded timestamp.
    expect(dom.window.document.querySelector('.tool-call-collapsed').style.display).toBe('block');
    expect(dom.window.document.querySelector('.tool-output').classList.contains('expanded')).toBe(
      true,
    );
    expect(
      dom.window.document
        .querySelector('[data-action="toggle-thinking"]')
        .getAttribute('aria-pressed'),
    ).toBe('false');
    expect(
      dom.window.document
        .querySelector('[data-action="toggle-tool-output"]')
        .getAttribute('aria-pressed'),
    ).toBe('true');
  });

  it('disables the tool-output button when tools are hidden, re-enables when they reappear', () => {
    const dom = new JSDOM(
      `<button data-action="toggle-thinking"></button><button data-action="toggle-tools"></button><button data-action="toggle-tool-output"></button>`,
    );
    const toolOutputBtn = dom.window.document.querySelector('[data-action="toggle-tool-output"]');

    syncToggleButtons(dom.window.document, {
      thinkingExpanded: true,
      toolsVisible: false,
      toolOutputsExpanded: false,
    });
    expect(toolOutputBtn.disabled).toBe(true);

    syncToggleButtons(dom.window.document, {
      thinkingExpanded: true,
      toolsVisible: true,
      toolOutputsExpanded: false,
    });
    expect(toolOutputBtn.disabled).toBe(false);
  });

  it('toggleToolOutputs is a no-op while tools are hidden so the P shortcut stays quiet', () => {
    const dom = new JSDOM(
      `<button data-action="toggle-thinking"></button><button data-action="toggle-tools"></button><button data-action="toggle-tool-output"></button>`,
    );
    const storage = makeStorage();
    const controller = createToggleController({
      documentImpl: dom.window.document,
      storage,
      sessionId: 'sess-a',
      initialState: {
        thinkingExpanded: true,
        toolsVisible: false,
        toolOutputsExpanded: false,
      },
    });
    controller.toggleToolOutputs();
    expect(controller.toolOutputsExpanded).toBe(false);
    // Nothing was persisted, since no state change happened.
    expect(storage.getItem(TOGGLE_STATE_STORAGE_KEY)).toBeNull();

    // Re-enable tools, then the toggle works normally.
    controller.toggleToolsVisibility();
    controller.toggleToolOutputs();
    expect(controller.toolOutputsExpanded).toBe(true);
  });

  it('leaves question cards visible when tool calls are hidden', () => {
    const dom = new JSDOM(
      `<div><div class="tool-execution"></div><div class="tool-execution ask-question-tool"></div></div>`,
    );
    applyToggleStateToNode(dom.window.document, { toolsVisible: false });
    const [ordinary, question] = dom.window.document.querySelectorAll('.tool-execution');
    expect(ordinary.style.display).toBe('none');
    expect(question.style.display).toBe('');
  });

  it('hides the tool-call placeholder when tools are visible', () => {
    const dom = new JSDOM(
      `<div><div class="tool-call-collapsed"></div><div class="tool-execution"></div></div>`,
    );
    applyToggleStateToNode(dom.window.document, {
      thinkingExpanded: true,
      toolsVisible: true,
      toolOutputsExpanded: false,
    });
    expect(dom.window.document.querySelector('.tool-call-collapsed').style.display).toBe('none');
    expect(dom.window.document.querySelector('.tool-execution').style.display).toBe('');
  });

  it('controller reload picks up settings written after creation (cold-cache first paint)', () => {
    // Simulate the cold-cache case: the controller is created before
    // hydrateSettings() has populated localStorage with the server-backed
    // defaults, so loadToggleState falls back to the hardcoded defaults. Once
    // hydration completes and the keys appear, reload() must re-read storage
    // and re-apply to the rendered DOM + buttons.
    const dom = new JSDOM(
      `<div class="thinking-text"></div><div class="thinking-collapsed"></div>` +
        `<button data-action="toggle-thinking"></button>` +
        `<button data-action="toggle-tools"></button>` +
        `<button data-action="toggle-tool-output"></button>`,
    );
    const storage = makeStorage({ [TOGGLE_DEFAULT_SETTING_KEYS.activityView]: 'false' });
    const controller = createToggleController({
      documentImpl: dom.window.document,
      storage,
      sessionId: 'sess-a',
    });
    controller.attachHeaderHandlers();
    // The other three start from their hardcoded defaults (true/true/false).
    expect(controller.thinkingExpanded).toBe(true);
    expect(
      dom.window.document
        .querySelector('[data-action="toggle-thinking"]')
        .getAttribute('aria-pressed'),
    ).toBe('true');

    // Hydration writes the server defaults under the user-setting keys.
    storage.setItem(TOGGLE_DEFAULT_SETTING_KEYS.thinkingExpanded, 'false');
    storage.setItem(TOGGLE_DEFAULT_SETTING_KEYS.toolsVisible, 'false');

    controller.reload();
    expect(controller.thinkingExpanded).toBe(false);
    expect(controller.toolsVisible).toBe(false);
    // Re-applied to the DOM: thinking text hidden, collapsed placeholder shown.
    expect(dom.window.document.querySelector('.thinking-text').style.display).toBe('none');
    expect(dom.window.document.querySelector('.thinking-collapsed').style.display).toBe('block');
    // Header button reflects the new state.
    expect(
      dom.window.document
        .querySelector('[data-action="toggle-thinking"]')
        .getAttribute('aria-pressed'),
    ).toBe('false');
  });

  it('controller persists toggles under its session id and other sessions are unaffected', () => {
    const dom = new JSDOM(
      `<button data-action="toggle-thinking"></button><div class="thinking-text"></div><div class="thinking-collapsed"></div>`,
    );
    const storage = makeStorage({ [TOGGLE_DEFAULT_SETTING_KEYS.activityView]: 'false' });
    const controller = createToggleController({
      documentImpl: dom.window.document,
      storage,
      sessionId: 'sess-a',
    });
    controller.attachHeaderHandlers();

    dom.window.document.querySelector('[data-action="toggle-thinking"]').click();

    expect(controller.thinkingExpanded).toBe(false);
    expect(JSON.parse(storage.getItem(TOGGLE_STATE_STORAGE_KEY))).toEqual({
      'sess-a': {
        activityView: false,
        thinkingExpanded: false,
        toolsVisible: true,
        toolOutputsExpanded: false,
      },
    });

    // A fresh load for a different session ignores sess-a's override.
    expect(loadToggleState({ sessionId: 'sess-b', storage })).toEqual({
      activityView: false,
      thinkingExpanded: true,
      toolsVisible: true,
      toolOutputsExpanded: false,
    });
  });

  describe('activity view', () => {
    const buttonsHtml = ['activity', 'thinking', 'tools', 'tool-output']
      .map((name) => `<button data-action="toggle-${name}"></button>`)
      .join('');
    const button = (dom, name) =>
      dom.window.document.querySelector(`[data-action="toggle-${name}"]`);
    const setup = (initial = {}) => {
      const dom = new JSDOM(
        `${buttonsHtml}<div class="thinking-text"></div><div class="thinking-collapsed"></div>` +
          `<div class="tool-execution"></div><div class="tool-call-collapsed"></div>` +
          `<div class="tool-output expandable"></div>`,
      );
      const storage = makeStorage(initial);
      const onActivityView = vi.fn();
      const controller = createToggleController({
        documentImpl: dom.window.document,
        storage,
        sessionId: 'sess-a',
        onActivityView,
      });
      controller.attachHeaderHandlers();
      return { dom, storage, controller, onActivityView };
    };
    const oldViewChoice = {
      thinkingExpanded: false,
      toolsVisible: false,
      toolOutputsExpanded: true,
    };

    it('follows the configured default, also for sessions saved before it existed', () => {
      const saved = { [TOGGLE_STATE_STORAGE_KEY]: JSON.stringify({ 'sess-a': oldViewChoice }) };
      const load = (initial) =>
        loadToggleState({ sessionId: 'sess-a', storage: makeStorage(initial) });
      expect(load(saved)).toEqual({ activityView: true, ...oldViewChoice });
      expect(load({ ...saved, [TOGGLE_DEFAULT_SETTING_KEYS.activityView]: 'false' })).toEqual({
        activityView: false,
        ...oldViewChoice,
      });
    });

    it('a session keeps its own choice over the configured default', () => {
      const storage = makeStorage({
        [TOGGLE_STATE_STORAGE_KEY]: JSON.stringify({ 'sess-a': { activityView: false } }),
      });
      expect(loadToggleState({ sessionId: 'sess-a', storage }).activityView).toBe(false);
      expect(loadToggleState({ sessionId: 'sess-b', storage }).activityView).toBe(true);
    });

    it('overrides the other three without changing them, and gives them back', () => {
      const { dom, storage, controller } = setup({
        [TOGGLE_STATE_STORAGE_KEY]: JSON.stringify({ 'sess-a': oldViewChoice }),
      });
      const find = (selector) => dom.window.document.querySelector(selector);
      controller.applyToNode(dom.window.document);
      expect(find('.thinking-text').style.display).toBe('');
      expect(find('.thinking-collapsed').style.display).toBe('none');
      expect(find('.tool-execution').style.display).toBe('');
      expect(find('.tool-call-collapsed').style.display).toBe('none');
      expect(find('.tool-output').classList.contains('expanded')).toBe(false);

      button(dom, 'activity').click();
      expect(find('.thinking-text').style.display).toBe('none');
      expect(find('.tool-execution').style.display).toBe('none');
      expect(find('.tool-output').classList.contains('expanded')).toBe(true);
      expect(JSON.parse(storage.getItem(TOGGLE_STATE_STORAGE_KEY))['sess-a']).toEqual({
        activityView: false,
        ...oldViewChoice,
      });
    });

    it('hides the other three buttons and makes their actions do nothing', () => {
      const { dom, storage, controller } = setup();
      const hidden = () =>
        ['activity', 'thinking', 'tools', 'tool-output'].map((name) => button(dom, name).hidden);
      expect(hidden()).toEqual([false, true, true, true]);
      expect(button(dom, 'activity').getAttribute('aria-pressed')).toBe('true');

      const before = { ...controller.state };
      controller.toggleThinking();
      controller.toggleToolsVisibility();
      controller.toggleToolOutputs();
      expect(controller.state).toEqual(before);
      expect(storage.getItem(TOGGLE_STATE_STORAGE_KEY)).toBeNull();

      controller.toggleActivityView();
      expect(hidden()).toEqual([false, false, false, false]);
      expect(button(dom, 'activity').getAttribute('aria-pressed')).toBe('false');
      controller.toggleThinking();
      expect(controller.thinkingExpanded).toBe(false);
    });

    it('reports changes from the toggle and from reload, but not an unchanged reload', () => {
      const { storage, controller, onActivityView } = setup();
      controller.reload();
      expect(onActivityView).not.toHaveBeenCalled();

      storage.setItem(TOGGLE_DEFAULT_SETTING_KEYS.activityView, 'false');
      controller.reload();
      expect(onActivityView.mock.calls).toEqual([[false]]);
      expect(controller.activityView).toBe(false);

      controller.toggleActivityView();
      expect(onActivityView.mock.calls).toEqual([[false], [true]]);
    });
  });
});
