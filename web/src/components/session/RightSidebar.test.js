import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { tick } from 'svelte';
import { render, cleanup } from '@testing-library/svelte';
import RightSidebar from './RightSidebar.svelte';
import { ActivityView } from '../../session/activity/activity-view.svelte.js';
import { SessionDataModel } from '../../session/data/session-data.svelte.js';
import { previewPanel } from '../../session/preview/preview-panel.svelte.js';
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
