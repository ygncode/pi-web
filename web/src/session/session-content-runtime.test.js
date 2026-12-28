import { afterEach, describe, expect, it, vi } from 'vitest';
import { wireSessionContentRuntime } from './session-content-runtime.js';
import { confirmRequest, settleConfirm } from '../shared/confirm-dialog.svelte.js';
import { resetSessionModals, sessionModals } from './session-modals.svelte.js';
import { resetSessionRuntime } from './session-runtime.js';

describe('wireSessionContentRuntime', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    resetSessionModals();
    resetSessionRuntime();
    vi.restoreAllMocks();
  });

  it('removes delegated listeners and restores downloadSessionJson on dispose', () => {
    document.body.innerHTML =
      '<div id="messages"><button class="label-btn" data-entry-id="e1"></button></div>';
    const previousDownload = vi.fn();
    const add = vi.spyOn(document, 'addEventListener');
    const remove = vi.spyOn(document, 'removeEventListener');
    window.downloadSessionJson = previousDownload;

    const { dispose } = wireSessionContentRuntime({
      windowImpl: window,
      documentImpl: document,
      model: {
        entries: [],
        header: {},
        toolCallMap: new Map(),
        labelMap: new Map(),
      },
      sessionId: 's.jsonl',
      machineId: '',
      contentRuntime: { afterRender: null },
      applyLazyHighlighting: vi.fn(),
    });

    expect(add).toHaveBeenCalledWith('click', expect.any(Function));
    expect(window.downloadSessionJson).not.toBe(previousDownload);

    dispose();

    expect(remove.mock.calls).toEqual(add.mock.calls);
    expect(window.downloadSessionJson).toBe(previousDownload);
  });

  it('downloads the stored session file instead of rebuilding from model.entries', () => {
    document.body.innerHTML = '<div id="messages"></div>';
    const previousCreateObjectURL = window.URL.createObjectURL;
    const createObjectURL = vi.fn();
    window.URL.createObjectURL = createObjectURL;
    let clicked = null;
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function () {
      clicked = { href: this.getAttribute('href'), download: this.download };
    });

    const { dispose } = wireSessionContentRuntime({
      windowImpl: window,
      documentImpl: document,
      model: {
        entries: [{ type: 'message', id: 'e1' }],
        header: { id: 'sid' },
        toolCallMap: new Map(),
        labelMap: new Map(),
      },
      sessionId: '2026 a&b.jsonl',
      machineId: '',
      contentRuntime: { afterRender: null },
      applyLazyHighlighting: vi.fn(),
    });

    window.downloadSessionJson();
    dispose();

    expect(clicked).toEqual({
      href: '/api/session/raw?id=2026%20a%26b.jsonl',
      download: '2026 a&b.jsonl',
    });
    expect(createObjectURL).not.toHaveBeenCalled();
    window.URL.createObjectURL = previousCreateObjectURL;
  });

  it('copies the message text when its copy button is clicked', async () => {
    document.body.innerHTML =
      '<div id="messages"><div id="entry-a"><button class="copy-message-btn" data-entry-id="a"></button></div></div>';
    const writeText = vi.fn(() => Promise.resolve());
    const entry = {
      type: 'message',
      id: 'a',
      message: {
        role: 'assistant',
        content: [
          { type: 'thinking', thinking: 'hidden' },
          { type: 'text', text: 'Copy me' },
        ],
      },
    };
    const windowImpl = Object.create(window, {
      navigator: { value: { clipboard: { writeText } } },
    });

    const { dispose } = wireSessionContentRuntime({
      windowImpl,
      documentImpl: document,
      model: {
        entries: [entry],
        byId: new Map([['a', entry]]),
        header: {},
        toolCallMap: new Map(),
        labelMap: new Map(),
      },
      sessionId: 's.jsonl',
      machineId: '',
      contentRuntime: { afterRender: null },
      applyLazyHighlighting: vi.fn(),
    });

    document.querySelector('.copy-message-btn').click();
    await vi.waitFor(() => expect(writeText).toHaveBeenCalledWith('Copy me'));
    dispose();
  });

  it('ignores a tap that began before its button was there', async () => {
    document.body.innerHTML =
      '<div id="messages"><span id="time"></span><button class="copy-message-btn" data-entry-id="a">x</button></div>';
    const writeText = vi.fn(() => Promise.resolve());
    const entry = { id: 'a', type: 'message', message: { role: 'user', content: 'Copy me' } };
    const { dispose } = wireSessionContentRuntime({
      windowImpl: Object.create(window, { navigator: { value: { clipboard: { writeText } } } }),
      documentImpl: document,
      model: { byId: new Map([['a', entry]]), toolCallMap: new Map(), labelMap: new Map() },
      sessionId: 's.jsonl',
      machineId: '',
      contentRuntime: { afterRender: null },
      applyLazyHighlighting: vi.fn(),
    });
    const button = document.querySelector('.copy-message-btn');
    const tap = (startedOn) => {
      startedOn.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
      button.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
    };
    tap(document.getElementById('time'));
    expect(writeText).not.toHaveBeenCalled();
    tap(button);
    await vi.waitFor(() => expect(writeText).toHaveBeenCalledWith('Copy me'));
    dispose();
  });

  function wireForkButton(confirmImpl, fetchImpl) {
    document.body.innerHTML =
      '<div id="messages"><button class="fork-btn" data-entry-id="e1">Fork</button></div><div id="command-menu-toast"></div>';
    const windowImpl = Object.create(window, { fetch: { value: fetchImpl } });
    return wireSessionContentRuntime({
      windowImpl,
      documentImpl: document,
      model: { entries: [], header: {}, toolCallMap: new Map(), labelMap: new Map() },
      sessionId: 's.jsonl',
      machineId: '',
      contentRuntime: { afterRender: null },
      applyLazyHighlighting: vi.fn(),
      confirmImpl,
    });
  }

  it('asks before forking and does nothing when cancelled', async () => {
    const confirmImpl = vi.fn().mockResolvedValue(false);
    const fetchImpl = vi.fn();
    const { dispose } = wireForkButton(confirmImpl, fetchImpl);

    document.querySelector('.fork-btn').click();
    await vi.waitFor(() =>
      expect(confirmImpl).toHaveBeenCalledWith({
        title: 'Fork from this message?',
        message:
          'A new session opens with the conversation up to and including this message. This session stays as it is.',
        confirmLabel: 'Fork',
      }),
    );
    await Promise.resolve();
    expect(fetchImpl).not.toHaveBeenCalled();
    expect(document.querySelector('.fork-btn').disabled).toBe(false);
    dispose();
  });

  it('forks from the entry once confirmed', async () => {
    const fetchImpl = vi.fn().mockResolvedValue({ json: async () => ({ error: 'nope' }) });
    const { dispose } = wireForkButton(vi.fn().mockResolvedValue(true), fetchImpl);

    document.querySelector('.fork-btn').click();
    await vi.waitFor(() => expect(fetchImpl).toHaveBeenCalledOnce());
    expect(fetchImpl.mock.calls[0][0]).toBe('/api/fork-session?id=s.jsonl');
    expect(JSON.parse(fetchImpl.mock.calls[0][1].body)).toEqual({ entryId: 'e1' });
    dispose();
  });
});

// Both machines have the session s.jsonl. The page belongs to "mini"; the
// address has already moved on to "pirc".
describe('wireSessionContentRuntime after the address moved to another machine', () => {
  let runtime;
  let pageWindow;
  let fetchImpl;
  const model = { labelMap: new Map(), byId: new Map(), currentLeafId: 'leaf' };
  const moveToOtherMachine = () => window.history.pushState({}, '', '/m/pirc/session?id=s.jsonl');
  const urls = () => fetchImpl.mock.calls.map(([url]) => url);

  function wire() {
    window.history.replaceState({}, '', '/m/mini/session?id=s.jsonl');
    document.body.innerHTML = `<div id="messages">
      <button class="fork-btn" data-entry-id="e1">Fork</button>
      <button class="label-btn" data-entry-id="e1"></button>
    </div>`;
    pageWindow = Object.create(window, { fetch: { value: fetchImpl } });
    runtime = wireSessionContentRuntime({
      windowImpl: pageWindow,
      documentImpl: document,
      model,
      sessionId: 's.jsonl',
      machineId: 'mini',
      applyLazyHighlighting: vi.fn(),
    });
  }

  afterEach(() => {
    runtime.dispose();
    settleConfirm(false);
    resetSessionModals();
    document.body.innerHTML = '';
    window.history.replaceState({}, '', '/');
  });

  it('forks on its own machine and leaves the user where they are', async () => {
    fetchImpl = vi.fn(async () => Response.json({ id: 'fork.jsonl' }));
    wire();
    const button = document.querySelector('.fork-btn');
    button.click();
    moveToOtherMachine();
    settleConfirm(true);
    await vi.waitFor(() => expect(urls()).toEqual(['/m/mini/api/fork-session?id=s.jsonl']));
    await vi.waitFor(() => expect(button.disabled).toBe(false));
    expect(window.location.href).toContain('/m/pirc/session?id=s.jsonl');
  });

  it('opens the fork when the user stayed', async () => {
    fetchImpl = vi.fn(async () => Response.json({ id: 'fork.jsonl' }));
    wire();
    document.querySelector('.fork-btn').click();
    settleConfirm(true);
    await vi.waitFor(() => expect(window.location.href).toContain('/m/mini/session?id=fork.jsonl'));
  });

  it('answers an open fork question with no when the page goes away', async () => {
    fetchImpl = vi.fn();
    wire();
    document.querySelector('.fork-btn').click();
    expect(confirmRequest.current).not.toBeNull();
    moveToOtherMachine();
    runtime.dispose();
    expect(confirmRequest.current).toBeNull();
    await new Promise((resolve) => setTimeout(resolve));
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('leaves a question it did not ask open', () => {
    fetchImpl = vi.fn();
    wire();
    confirmRequest.current = { title: 'Delete session?' };
    runtime.dispose();
    expect(confirmRequest.current).not.toBeNull();
  });

  it('labels the entry on its own machine', async () => {
    fetchImpl = vi.fn(async () => Response.json({}));
    wire();
    document.querySelector('.label-btn').click();
    moveToOtherMachine();
    sessionModals.label.onSave({ entryId: 'e1', label: 'mark' });
    await vi.waitFor(() => expect(model.labelMap.get('e1')).toBe('mark'));
    expect(urls()).toEqual(['/m/mini/api/label-session?id=s.jsonl']);
  });

  it('downloads the file from its own machine', () => {
    fetchImpl = vi.fn();
    wire();
    moveToOtherMachine();
    let href = '';
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function () {
      href = this.getAttribute('href');
    });
    pageWindow.downloadSessionJson();
    click.mockRestore();
    expect(href).toBe('/m/mini/api/session/raw?id=s.jsonl');
  });
});
