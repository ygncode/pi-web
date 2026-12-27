import { describe, expect, it, vi } from 'vitest';
import { JSDOM } from 'jsdom';
import {
  isEditableTarget,
  setupSessionKeyboardShortcuts,
  setupSessionSearchAndFilters,
} from './search-filters.js';

function dom() {
  return new JSDOM(`<body>
    <input id="tree-search" />
    <button class="filter-btn active" data-filter="default"></button>
    <button class="filter-btn" data-filter="all"></button>
  </body>`);
}

describe('session search/filter UI', () => {
  it('clears the search and returns to the current leaf', () => {
    const jsdom = dom();
    const setSearchQuery = vi.fn();
    const navigateTo = vi.fn();
    const controls = setupSessionSearchAndFilters({
      documentImpl: jsdom.window.document,
      getLeafId: () => 'leaf',
      setSearchQuery,
      navigateTo,
    });
    const input = jsdom.window.document.getElementById('tree-search');
    input.value = 'needle';

    controls.clearAndNavigateBottom();
    expect(input.value).toBe('');
    expect(setSearchQuery).toHaveBeenCalledWith('');
    expect(navigateTo).toHaveBeenCalledWith('leaf', 'bottom');
  });

  it('detects editable targets', () => {
    const jsdom = new JSDOM('<input><div contenteditable="true"><span></span></div><p></p>');
    expect(isEditableTarget(jsdom.window.document.querySelector('input'))).toBe(true);
    expect(isEditableTarget(jsdom.window.document.querySelector('span'))).toBe(true);
    expect(isEditableTarget(jsdom.window.document.querySelector('p'))).toBe(false);
  });

  it('wires keyboard shortcuts outside editable targets', () => {
    const jsdom = new JSDOM('<body><p tabindex="0"></p></body>');
    const clearSearch = vi.fn();
    const toggleActivityView = vi.fn();
    const toggleThinking = vi.fn();
    const toggleToolsVisibility = vi.fn();
    const toggleToolOutputs = vi.fn();
    setupSessionKeyboardShortcuts({
      documentImpl: jsdom.window.document,
      clearSearch,
      toggleActivityView,
      toggleThinking,
      toggleToolsVisibility,
      toggleToolOutputs,
    });

    jsdom.window.document.dispatchEvent(
      new jsdom.window.KeyboardEvent('keydown', { key: 'Escape' }),
    );
    jsdom.window.document.dispatchEvent(new jsdom.window.KeyboardEvent('keydown', { key: 't' }));
    jsdom.window.document.dispatchEvent(new jsdom.window.KeyboardEvent('keydown', { key: 'o' }));
    jsdom.window.document.dispatchEvent(new jsdom.window.KeyboardEvent('keydown', { key: 'p' }));

    expect(clearSearch).toHaveBeenCalled();
    expect(toggleActivityView).not.toHaveBeenCalled();
    jsdom.window.document.dispatchEvent(new jsdom.window.KeyboardEvent('keydown', { key: 'a' }));
    // Cmd/Ctrl+A stays the browser's select all.
    jsdom.window.document.dispatchEvent(
      new jsdom.window.KeyboardEvent('keydown', { key: 'a', ctrlKey: true }),
    );
    expect(toggleActivityView).toHaveBeenCalledTimes(1);
    expect(toggleThinking).toHaveBeenCalled();
    expect(toggleToolOutputs).toHaveBeenCalledTimes(1);
    jsdom.window.document.dispatchEvent(
      new jsdom.window.KeyboardEvent('keydown', { key: 'p', metaKey: true }),
    );
    expect(toggleToolOutputs).toHaveBeenCalledTimes(1);
    expect(toggleToolsVisibility).toHaveBeenCalled();
    expect(toggleToolOutputs).toHaveBeenCalled();
  });

  it('works while a line or a step has the focus, but not in another button', () => {
    const jsdom = new JSDOM(
      '<body><button class="activity-line"></button><button class="step-toggle"></button><button id="other"></button></body>',
    );
    const { document, KeyboardEvent } = jsdom.window;
    const toggleActivityView = vi.fn();
    setupSessionKeyboardShortcuts({
      documentImpl: document,
      clearSearch: vi.fn(),
      toggleActivityView,
    });
    const press = (selector, key) => {
      const button = document.querySelector(selector);
      button.focus();
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
      button.dispatchEvent(event);
      return event;
    };
    press('.activity-line', 'a');
    press('.step-toggle', 'a');
    expect(toggleActivityView).toHaveBeenCalledTimes(2);
    expect(press('.activity-line', 'Enter').defaultPrevented).toBe(false);
    expect(press('.activity-line', ' ').defaultPrevented).toBe(false);
    press('#other', 'a');
    expect(toggleActivityView).toHaveBeenCalledTimes(2);
  });

  it('keyboard shortcut dispose removes the document keydown listener', () => {
    const jsdom = new JSDOM('<body></body>');
    const clearSearch = vi.fn();
    const dispose = setupSessionKeyboardShortcuts({
      documentImpl: jsdom.window.document,
      clearSearch,
      toggleActivityView: vi.fn(),
      toggleThinking: vi.fn(),
      toggleToolsVisibility: vi.fn(),
      toggleToolOutputs: vi.fn(),
    });
    dispose();
    jsdom.window.document.dispatchEvent(
      new jsdom.window.KeyboardEvent('keydown', { key: 'Escape' }),
    );
    expect(clearSearch).not.toHaveBeenCalled();
  });
});
