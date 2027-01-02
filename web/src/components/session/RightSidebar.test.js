import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { tick } from 'svelte';
import { render, cleanup } from '@testing-library/svelte';
import { marked } from 'marked';
import RightSidebar from './RightSidebar.svelte';
import { ActivityView } from '../../session/activity/activity-view.svelte.js';
import { SessionDataModel } from '../../session/data/session-data.svelte.js';
import { previewPanel } from '../../session/preview/preview-panel.svelte.js';
import { applyShortcutSetting } from '../../shared/keybindings.js';
import { escapeHtml } from '../../shared/escape.js';
import { configureSessionMarkdown } from '../../session/render/markdown.js';
import { sessionRuntime, resetSessionRuntime } from '../../session/session-runtime.js';

afterEach(() => {
  cleanup();
  document.body.className = '';
  document.documentElement.removeAttribute('style');
  localStorage.clear();
  resetSessionRuntime();
});

beforeEach(() => {
  document.body.className = '';
  localStorage.clear();
});

describe('RightSidebar tabs', () => {
  it('switches panes and aria state on tab click', async () => {
    render(RightSidebar);
    document.querySelector('[data-pane="artifacts"]').click();
    await tick();

    expect(document.querySelector('[data-pane="artifacts"]').classList.contains('active')).toBe(
      true,
    );
    expect(document.querySelector('[data-pane="artifacts"]').getAttribute('aria-selected')).toBe(
      'true',
    );
    expect(document.querySelector('[data-pane="scratchpad"]').getAttribute('aria-selected')).toBe(
      'false',
    );
    expect(document.getElementById('right-pane-artifacts').hasAttribute('hidden')).toBe(false);
    expect(document.getElementById('right-pane-scratchpad').hasAttribute('hidden')).toBe(true);
  });

  it('persists the active tab and restores it on the next mount', async () => {
    render(RightSidebar);
    document.querySelector('[data-pane="artifacts"]').click();
    await tick();
    expect(localStorage.getItem('pi-web:v1:right-sidebar-tab')).toBe('artifacts');
    cleanup();

    render(RightSidebar);
    await tick();
    expect(document.getElementById('right-pane-artifacts').hasAttribute('hidden')).toBe(false);
    expect(document.querySelector('[data-pane="artifacts"]').classList.contains('active')).toBe(
      true,
    );
  });

  it('marks the active tab on the sidebar for tab-scoped chrome', async () => {
    render(RightSidebar);
    expect(document.getElementById('right-sidebar').dataset.activeTab).toBe('scratchpad');
    document.querySelector('[data-pane="artifacts"]').click();
    await tick();
    expect(document.getElementById('right-sidebar').dataset.activeTab).toBe('artifacts');
  });

  it('ignores activation for an unknown pane name via the window bridge', () => {
    render(RightSidebar);
    sessionRuntime.rightSidebar.activateTab('nonexistent');
    expect(document.querySelector('[data-pane="scratchpad"]').classList.contains('active')).toBe(
      true,
    );
  });
});

describe('RightSidebar visibility controls', () => {
  it('exposes toggle/open/collapse on the window bridge that drive body classes', () => {
    document.body.classList.add('right-sidebar-collapsed');
    render(RightSidebar);

    sessionRuntime.rightSidebar.open();
    expect(document.body.classList.contains('right-sidebar-collapsed')).toBe(false);

    sessionRuntime.rightSidebar.collapse();
    expect(document.body.classList.contains('right-sidebar-collapsed')).toBe(true);

    sessionRuntime.rightSidebar.toggle();
    expect(document.body.classList.contains('right-sidebar-collapsed')).toBe(false);
  });

  it('tells the button in the header whether the sidebar is shown', async () => {
    document.body.classList.add('right-sidebar-collapsed');
    const button = document.createElement('button');
    button.id = 'toggle-right-sidebar-btn';
    document.body.append(button);
    render(RightSidebar);
    await tick();
    expect(button.getAttribute('aria-expanded')).toBe('false');

    button.click();
    await tick();
    expect(button.getAttribute('aria-expanded')).toBe('true');

    document.getElementById('close-right-sidebar').click();
    await tick();
    expect(button.getAttribute('aria-expanded')).toBe('false');
    button.remove();
  });

  it('close button hides the sidebar and exits expand mode', async () => {
    document.body.classList.add('right-sidebar-expanded');
    render(RightSidebar);
    document.getElementById('close-right-sidebar').click();
    await tick();
    expect(document.body.classList.contains('right-sidebar-collapsed')).toBe(true);
    expect(document.body.classList.contains('right-sidebar-expanded')).toBe(false);
  });
});

describe('RightSidebar scratchpad', () => {
  it('auto-loads /api/scratchpad when the prop is empty (SPA-nav path)', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ content: 'fetched notes' }),
    });
    vi.stubGlobal('fetch', fetchMock);

    render(RightSidebar, { props: { projectPath: '/proj' } });
    await vi.waitFor(() =>
      expect(document.getElementById('scratchpad-textarea').value).toBe('fetched notes'),
    );
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/scratchpad?project=%2Fproj',
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );
    expect(document.getElementById('scratchpad-status').textContent).toBe('Saved');

    vi.unstubAllGlobals();
  });

  it('does not say "Saved" before the notes have been loaded', () => {
    vi.stubGlobal('fetch', () => new Promise(() => {}));
    render(RightSidebar, { props: { projectPath: '/slow' } });
    expect(document.getElementById('scratchpad-status').textContent).toBe('Loading…');
    vi.unstubAllGlobals();
  });

  it('debounce-saves edits to /api/scratchpad', async () => {
    vi.useFakeTimers();
    const fetchMock = vi.fn(async () => Response.json({ content: 'seed', version: 'v1' }));
    vi.stubGlobal('fetch', fetchMock);

    // Non-empty `scratchpad` keeps RightSidebar on the adopt-baseline path so
    // this test focuses on debounce-save, not the network-path auto-load.
    render(RightSidebar, { props: { projectPath: '/proj', scratchpad: 'seed' } });
    const textarea = document.getElementById('scratchpad-textarea');
    textarea.value = 'hello notes';
    textarea.dispatchEvent(new Event('input'));

    const saves = () => fetchMock.mock.calls.filter(([, init]) => init?.method === 'POST');
    expect(saves()).toEqual([]);
    await vi.advanceTimersByTimeAsync(1000);

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/scratchpad',
      expect.objectContaining({ method: 'POST' }),
    );
    expect(saves()).toHaveLength(1);
    const body = JSON.parse(saves()[0][1].body);
    expect(body).toEqual({ project: '/proj', content: 'hello notes', version: 'v1' });

    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('tells about text that was overwritten, shows it, and stays quiet once closed', async () => {
    let lastReplaced = 3;
    const texts = [{ id: 3, content: 'the lost text', replacedAt: '2026-12-31T00:00:00Z' }];
    vi.stubGlobal('fetch', async (url) =>
      Response.json({
        content: 'seed',
        version: 'v1',
        lastReplaced,
        ...(String(url).includes('replaced=1') && { replaced: texts }),
      }),
    );
    const notice = () => document.querySelector('.scratchpad-replaced');
    const open = () => render(RightSidebar, { projectPath: '/replaced', scratchpad: 'seed' });
    // Also on a page that got its notes with the document.
    open();
    await vi.waitFor(() => expect(notice()).not.toBeNull());
    const [show] = notice().querySelectorAll('button');
    show.click();
    await vi.waitFor(() => expect(notice().textContent).toContain('the lost text'));
    [...notice().querySelectorAll('button')].at(-1).click();
    await vi.waitFor(() => expect(notice()).toBeNull());
    cleanup();

    open();
    await vi.waitFor(() =>
      expect(document.getElementById('scratchpad-status').textContent).toBe('Saved'),
    );
    await tick();
    expect(notice()).toBeNull();
    cleanup();

    lastReplaced = 4;
    open();
    await vi.waitFor(() => expect(notice()).not.toBeNull());
    vi.unstubAllGlobals();
  });
});

describe('RightSidebar scratchpad preview', () => {
  let stored;
  let events;

  beforeEach(() => {
    stored = '';
    configureSessionMarkdown({ marked, hljs: null, escapeHtml });
    vi.stubGlobal('fetch', async (url, init) => {
      if (init?.method === 'POST') stored = JSON.parse(init.body).content;
      return Response.json({ content: stored, version: `v:${stored}` });
    });
    events = [];
    vi.stubGlobal(
      'EventSource',
      class extends EventTarget {
        constructor() {
          super();
          events.push(this);
        }
        close() {}
      },
    );
  });
  afterEach(() => vi.unstubAllGlobals());

  const textarea = () => document.getElementById('scratchpad-textarea');
  const preview = () => document.getElementById('scratchpad-preview');
  const mode = () => document.getElementById('scratchpad-mode');
  const boxes = () => [...preview().querySelectorAll('input')];
  let project = 0;
  const open = async (text) => {
    stored = text;
    render(RightSidebar, { projectPath: `/preview-${++project}` });
    await vi.waitFor(() =>
      expect(document.getElementById('scratchpad-status').textContent).toBe('Saved'),
    );
    await tick();
  };
  const writeElsewhere = async (text) => {
    stored = text;
    const data = JSON.stringify({
      project: `/preview-${project}`,
      content: text,
      version: `v:${text}`,
    });
    for (const source of events) source.dispatchEvent(new MessageEvent('scratchpad', { data }));
    await vi.waitFor(() => expect(textarea().value).toBe(text));
    await tick();
  };

  it('shows text rendered, and the text itself after Edit', async () => {
    await open('# Plan\n\n<img src=x onerror=alert(1)> [x](javascript:alert(1))');
    expect(preview().querySelector('h1').textContent).toBe('Plan');
    expect(preview().querySelector('img, a')).toBeNull();
    expect(textarea().hidden).toBe(true);

    mode().click();
    await tick();
    expect(preview()).toBeNull();
    expect(textarea().hidden).toBe(false);
    expect(document.activeElement).toBe(textarea());

    mode().click();
    await tick();
    expect(preview()).not.toBeNull();
  });

  it('opens empty notes for writing, and stays there while the user types', async () => {
    await open('');
    expect(textarea().hidden).toBe(false);
    expect(mode()).toBeNull();
    textarea().focus();
    textarea().value = 'a';
    textarea().dispatchEvent(new Event('input'));
    await tick();
    expect(textarea().hidden).toBe(false);
    expect(mode().textContent).toContain('Preview');
  });

  it('shows what others write, and does not take the textarea away', async () => {
    await open('');
    await writeElsewhere('*from pi*');
    expect(preview().querySelector('em').textContent).toBe('from pi');
    mode().click();
    await writeElsewhere('*from pi*, again');
    expect(preview()).toBeNull();
    mode().click();
    await tick();
    expect(preview().textContent).toContain('again');
  });

  it('stays with a cursor in empty notes while another window is in front', async () => {
    await open('');
    textarea().focus();
    textarea().dispatchEvent(new FocusEvent('blur'));
    await writeElsewhere('from pi');
    expect(textarea().hidden).toBe(false);
  });

  it('shows what others write in empty notes that the user has left', async () => {
    await open('');
    textarea().focus();
    textarea().blur();
    await writeElsewhere('from pi');
    expect(textarea().hidden).toBe(true);
  });

  const press = async (key, init = {}) => {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
    document.activeElement.dispatchEvent(event);
    await tick();
    return event.defaultPrevented;
  };

  it('Escape shows the preview, and i goes back to the cursor', async () => {
    await open('one\ntwo\nthree');
    mode().click();
    textarea().setSelectionRange(5, 5);
    expect(mode().querySelector('kbd').textContent).toBe('Esc');
    expect(await press('Escape')).toBe(true);
    expect(document.activeElement).toBe(preview());
    expect(mode().querySelector('kbd').textContent).toBe('I');

    // Pi writes above the cursor meanwhile.
    await writeElsewhere('zero\none\ntwo\nthree');
    expect(await press('i')).toBe(true);
    expect(document.activeElement).toBe(textarea());
    expect(textarea().selectionStart).toBe(10);
    // From here on it is a letter.
    expect(await press('i')).toBe(false);
  });

  it('i works from the button and a task, but not with Ctrl or on another tab', async () => {
    await open('- [ ] milk');
    for (const element of [mode(), boxes()[0]]) {
      element.focus();
      expect(await press('i', { ctrlKey: true })).toBe(false);
      expect(await press('I', { shiftKey: true })).toBe(false);
      expect(await press('i')).toBe(true);
      await press('Escape');
    }
    const tab = document.getElementById('right-tab-notes');
    tab.click();
    await tick();
    tab.focus();
    expect(await press('i')).toBe(false);
  });

  it('i is left alone outside the sidebar', async () => {
    await open('text');
    document.activeElement.blur();
    expect(await press('i')).toBe(false);
    const other = document.body.appendChild(document.createElement('input'));
    other.focus();
    expect(await press('i')).toBe(false);
    expect(document.activeElement).toBe(other);
    other.remove();
  });

  it('follows a changed shortcut', async () => {
    applyShortcutSetting('{"edit-notes":"w"}');
    await open('text');
    preview().focus();
    expect(mode().title).toBe('Edit (W)');
    expect(await press('i')).toBe(false);
    expect(await press('w')).toBe(true);
    applyShortcutSetting('');
  });

  it('Escape leaves empty notes in the textarea, and an input method its key', async () => {
    await open('');
    textarea().focus();
    expect(await press('Escape')).toBe(true);
    expect(textarea().hidden).toBe(false);
    expect(document.activeElement).toBe(document.body);

    await writeElsewhere('text');
    mode().click();
    expect(await press('Escape', { isComposing: true })).toBe(false);
    expect(await press('Escape', { keyCode: 229 })).toBe(false);
    expect(document.activeElement).toBe(textarea());
  });

  it('ticks a task in the text, saves it and keeps the focus on it', async () => {
    await open('- [ ] milk\n- [x] bread');
    expect(boxes().map((box) => [box.checked, box.disabled, box.ariaLabel])).toEqual([
      [false, false, 'milk'],
      [true, false, 'bread'],
    ]);
    boxes()[0].click();
    await tick();
    expect(textarea().value).toBe('- [x] milk\n- [x] bread');
    expect(boxes()[0].checked).toBe(true);
    expect(document.activeElement).toBe(boxes()[0]);
    await vi.waitFor(() => expect(stored).toBe('- [x] milk\n- [x] bread'), { timeout: 3000 });
  });

  it('ticks nothing in a text it does not show yet', async () => {
    await open('- [ ] milk');
    textarea().value = 'changed\n- [ ] milk';
    boxes()[0].click();
    expect(textarea().value).toBe('changed\n- [ ] milk');
    expect(boxes()[0].checked).toBe(false);
  });
});

describe('RightSidebar preview', () => {
  const list = document.createElement('div');
  list.id = 'sidebar';

  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json({ on: true, previews: [] })),
    );
    Object.assign(previewPanel, { on: true, list: [], chosen: null, sheetOpen: false });
    document.body.append(list);
  });
  afterEach(() => {
    previewPanel.on = false;
    list.remove();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const open = async (pane) => {
    document.querySelector(`[data-pane="${pane}"]`).click();
    await tick();
  };
  const isWide = () => document.body.classList.contains('right-sidebar-wide');
  const listIsHidden = () => document.body.classList.contains('sidebar-collapsed');

  it('has no tab while previews are off', async () => {
    previewPanel.on = false;
    localStorage.setItem('pi-web:v1:right-sidebar-tab', 'preview');
    render(RightSidebar);
    await tick();
    expect(document.querySelector('[data-pane="preview"]')).toBeNull();
    expect(document.getElementById('right-sidebar').dataset.activeTab).toBe('scratchpad');
  });

  it('is wide only while it shows, and keeps the app for later', async () => {
    render(RightSidebar);
    await open('preview');
    expect(isWide()).toBe(true);
    await open('artifacts');
    expect(isWide()).toBe(false);
    expect(document.querySelector('#right-pane-preview .preview-panel')).not.toBeNull();
    await open('preview');
    sessionRuntime.rightSidebar.collapse();
    await tick();
    expect(isWide()).toBe(false);
  });

  it('hides the project list when there is little room, and brings it back', async () => {
    vi.spyOn(list, 'getBoundingClientRect').mockReturnValue({ width: 300 });
    window.innerWidth = 1080;
    render(RightSidebar);
    await open('preview');
    expect(listIsHidden()).toBe(true);
    expect(localStorage.getItem('pi-share:v1:sidebar-collapsed')).toBeNull();
    await open('artifacts');
    expect(listIsHidden()).toBe(false);

    window.innerWidth = 1480;
    await open('preview');
    expect(listIsHidden()).toBe(false);
  });

  it('counts the edges to drag on as well', async () => {
    vi.spyOn(list, 'getBoundingClientRect').mockReturnValue({ width: 280 });
    window.innerWidth = 1092;
    render(RightSidebar);
    await open('preview');
    expect(listIsHidden()).toBe(false);
    window.innerWidth = 1091;
    window.dispatchEvent(new Event('resize'));
    expect(listIsHidden()).toBe(true);
  });

  it('leaves a project list hidden that the user had hidden', async () => {
    vi.spyOn(list, 'getBoundingClientRect').mockReturnValue({ width: 0 });
    document.body.classList.add('sidebar-collapsed');
    render(RightSidebar);
    await open('preview');
    await open('artifacts');
    expect(listIsHidden()).toBe(true);
  });

  it('hides the project list when the window gets smaller', async () => {
    vi.spyOn(list, 'getBoundingClientRect').mockReturnValue({ width: 300 });
    window.innerWidth = 1480;
    render(RightSidebar);
    await open('preview');
    expect(listIsHidden()).toBe(false);
    window.innerWidth = 1000;
    window.dispatchEvent(new Event('resize'));
    expect(listIsHidden()).toBe(true);
  });

  it('moves between the tab and the sheet when an iPad is turned', async () => {
    let turn;
    const query = { matches: false, addEventListener: (_, listener) => (turn = listener) };
    vi.stubGlobal('matchMedia', () => query);
    const activity = new ActivityView(new SessionDataModel({}), { enabled: true });
    render(RightSidebar, { activity });
    await open('preview');

    query.matches = true;
    turn();
    await tick();
    expect(previewPanel.sheetOpen).toBe(true);
    expect(document.body.classList.contains('right-sidebar-collapsed')).toBe(true);

    query.matches = false;
    turn();
    await tick();
    expect(previewPanel.sheetOpen).toBe(false);
    expect(document.body.classList.contains('right-sidebar-collapsed')).toBe(false);
    expect(document.getElementById('right-sidebar').dataset.activeTab).toBe('preview');

    // Also when another tab was chosen before the sheet opened.
    await open('artifacts');
    query.matches = true;
    turn();
    await tick();
    expect(previewPanel.sheetOpen).toBe(false);
    previewPanel.sheetOpen = true;
    query.matches = false;
    turn();
    await tick();
    expect(document.getElementById('right-sidebar').dataset.activeTab).toBe('preview');
    activity.dispose();
  });
});
