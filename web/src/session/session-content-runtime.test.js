import { afterEach, describe, expect, it, vi } from 'vitest';
import { wireSessionContentRuntime } from './session-content-runtime.js';
import { resetSessionModals } from './session-modals.svelte.js';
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
    const add = vi.spyOn(document.getElementById('messages'), 'addEventListener');
    const remove = vi.spyOn(document.getElementById('messages'), 'removeEventListener');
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
      contentRuntime: { afterRender: null },
      applyLazyHighlighting: vi.fn(),
    });

    expect(add).toHaveBeenCalledWith('click', expect.any(Function));
    expect(window.downloadSessionJson).not.toBe(previousDownload);

    dispose();

    expect(remove).toHaveBeenCalledWith('click', add.mock.calls[0][1]);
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
      contentRuntime: { afterRender: null },
      applyLazyHighlighting: vi.fn(),
    });

    document.querySelector('.copy-message-btn').click();
    await vi.waitFor(() => expect(writeText).toHaveBeenCalledWith('Copy me'));
    dispose();
  });
});
