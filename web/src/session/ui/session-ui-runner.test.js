import { afterEach, describe, expect, it, vi } from 'vitest';
import { JSDOM } from 'jsdom';
import { setupSessionUi } from './session-ui-runner.js';
import * as searchFiltersApi from './search-filters.js';
import * as sidebarApi from './sidebar.js';
import * as toggleStateApi from './toggle-state.js';
import { sessionRuntime, resetSessionRuntime } from '../session-runtime.js';

afterEach(() => resetSessionRuntime());

const RUNNER_DOM =
  '<body><button id="hamburger"></button><button id="tree-toggle"></button><div id="sidebar"></div><div id="sidebar-overlay"></div><div id="sidebar-resizer"></div><button id="hide-sidebar" class="hide-sidebar"></button><input id="tree-search"><button class="filter-btn" data-filter="all"></button></body>';

function runUi(dom, overrides = {}) {
  dom.window.matchMedia = () => ({ matches: false });
  return setupSessionUi({
    documentImpl: dom.window.document,
    windowImpl: dom.window,
    storage: { getItem: () => null, setItem: vi.fn() },
    marked: {},
    hljs: {},
    escapeHtml: String,
    markdownApi: { configureSessionMarkdown: vi.fn(), safeMarkedParse: vi.fn() },
    searchFiltersApi,
    sidebarApi,
    toggleStateApi,
    getLeafId: () => 'leaf',
    setSearchQuery: vi.fn(),
    navigateTo: vi.fn(),
    ...overrides,
  });
}

describe('session UI runner', () => {
  it('leaves the sidebar chrome alone', () => {
    const dom = new JSDOM(RUNNER_DOM);
    const storage = { getItem: () => 'false', setItem: vi.fn() };
    const setSearchQuery = vi.fn();
    const ui = runUi(dom, { storage, setSearchQuery });
    const doc = dom.window.document;

    doc.getElementById('hide-sidebar').click();
    doc.getElementById('tree-toggle').click();
    doc.querySelector('.filter-btn').click();
    doc.getElementById('tree-search').dispatchEvent(new dom.window.Event('input'));
    doc.getElementById('sidebar-overlay').click();
    expect(storage.setItem).not.toHaveBeenCalled();
    expect(setSearchQuery).not.toHaveBeenCalled();
    // The layout helpers are still offered to the host.
    expect(typeof ui.isMobileLayout).toBe('function');
    expect(typeof ui.closeSidebar).toBe('function');
    ui.dispose();
  });

  it('switches the activity view with the A key and tells the host', () => {
    const dom = new JSDOM(RUNNER_DOM);
    const onActivityView = vi.fn();
    const ui = runUi(dom, { onActivityView });
    const press = () =>
      dom.window.document.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'a' }));

    press();
    press();
    expect(onActivityView.mock.calls).toEqual([[false], [true]]);
    ui.dispose();
    press();
    expect(onActivityView).toHaveBeenCalledTimes(2);
  });

  it('sets up markdown, sidebar, and toggles', () => {
    const dom = new JSDOM(
      '<body><button id="hamburger"></button><div id="sidebar"></div><div id="sidebar-overlay"></div><div id="sidebar-resizer"></div><button id="hide-sidebar" class="hide-sidebar"></button><input id="tree-search"><button class="filter-btn" data-filter="all"></button></body>',
    );
    dom.window.matchMedia = () => ({ matches: false });
    const markdownApi = {
      configureSessionMarkdown: vi.fn(),
      safeMarkedParse: vi.fn((text) => `<p>${text}</p>`),
    };
    const result = setupSessionUi({
      documentImpl: dom.window.document,
      windowImpl: dom.window,
      storage: { getItem: () => null, setItem: vi.fn() },
      marked: {},
      hljs: {},
      escapeHtml: String,
      markdownApi,
      searchFiltersApi,
      sidebarApi,
      toggleStateApi,
      getLeafId: () => 'leaf',
      setSearchQuery: vi.fn(),
      navigateTo: vi.fn(),
    });
    expect(markdownApi.configureSessionMarkdown).toHaveBeenCalled();
    expect(result.safeMarkedParse('x')).toBe('<p>x</p>');
    expect(sessionRuntime.toggleState).toBeTruthy();
    expect(typeof result.attachHeaderHandlers).toBe('function');
  });
});
