import { describe, expect, it, vi } from 'vitest';
import { JSDOM } from 'jsdom';
import {
  clearChatPreviewState as clearChatPreview,
  finishChatPreviewState as finishChatPreview,
  renderChatPreviewState as renderChatPreview,
  renderPendingChatState as renderPendingChat,
  renderWorkingChatState as renderWorkingChat,
  settleChatPreviewState as settleChatPreview,
} from './chat-preview.js';

describe('chat preview', () => {
  it('renders, updates, follows, and clears preview', () => {
    const dom = new JSDOM('<body><div id="messages"></div></body>');
    const state = { chatPreviewEl: null, pendingUserEl: null };
    const forceFollowToBottom = vi.fn();
    const scrollAfterLayout = vi.fn();

    expect(
      renderChatPreview({ content: 'hello', done: false }, state, {
        documentImpl: dom.window.document,
        renderMarkdown: (text) => `<p>${text}</p>`,
        shouldFollow: () => true,
        forceFollowToBottom,
        scrollAfterLayout,
      }),
    ).toBe(true);

    expect(dom.window.document.getElementById('chat-preview-stream')).toBeTruthy();
    expect(state.chatPreviewEl.querySelector('.message-content').innerHTML).toBe('<p>hello</p>');
    // Must include markdown-content so the streaming preview picks up the
    // same heading/hr/list/code styles as the settled assistant message.
    expect(
      state.chatPreviewEl.querySelector('.message-content').classList.contains('markdown-content'),
    ).toBe(true);
    expect(forceFollowToBottom).toHaveBeenCalledWith(false);

    renderChatPreview({ content: 'done', done: true }, state, {
      documentImpl: dom.window.document,
      renderMarkdown: (text) => text,
      shouldFollow: () => false,
    });
    expect(state.chatPreviewEl.classList.contains('done')).toBe(true);
    expect(state.chatPreviewEl.textContent.toLowerCase()).not.toContain('working');

    clearChatPreview(state);
    expect(dom.window.document.getElementById('chat-preview-stream')).toBe(null);
    expect(state.chatPreviewEl).toBe(null);
  });

  it('renders pending user message and working placeholder immediately', () => {
    const dom = new JSDOM('<body><div id="messages"></div></body>');
    const state = { chatPreviewEl: null, pendingUserEl: null };
    const forceFollowToBottom = vi.fn();

    expect(
      renderPendingChat('hello **pi**', state, {
        documentImpl: dom.window.document,
        renderMarkdown: (text) => `<p>${text}</p>`,
        shouldFollow: () => true,
        forceFollowToBottom,
      }),
    ).toBe(true);

    expect(dom.window.document.getElementById('chat-pending-user')).toBeTruthy();
    expect(dom.window.document.getElementById('chat-pending-user').textContent).toContain(
      'hello **pi**',
    );
    expect(dom.window.document.getElementById('chat-preview-stream')).toBeTruthy();
    expect(
      dom.window.document.getElementById('chat-preview-stream').textContent.toLowerCase(),
    ).toContain('working');
    expect(forceFollowToBottom).toHaveBeenCalledWith(false);

    clearChatPreview(state);
    expect(dom.window.document.getElementById('chat-pending-user')).toBe(null);
    expect(dom.window.document.getElementById('chat-preview-stream')).toBe(null);
  });

  it('can finish a pending preview without removing assistant text', () => {
    const dom = new JSDOM('<body><div id="messages"></div></body>');
    const state = { chatPreviewEl: null, pendingUserEl: null };

    renderChatPreview({ content: 'final answer', done: false }, state, {
      documentImpl: dom.window.document,
      renderMarkdown: (text) => text,
    });

    expect(finishChatPreview(state)).toBe(true);
    expect(dom.window.document.getElementById('chat-preview-stream').textContent).toContain(
      'final answer',
    );
    expect(
      dom.window.document.getElementById('chat-preview-stream').textContent.toLowerCase(),
    ).not.toContain('working');
    expect(state.chatPreviewEl.classList.contains('done')).toBe(true);
  });

  it('clears pending user but keeps assistant preview when keepAssistant option is true', () => {
    const dom = new JSDOM('<body><div id="messages"></div></body>');
    const state = { chatPreviewEl: null, pendingUserEl: null };

    renderPendingChat('hello pi', state, {
      documentImpl: dom.window.document,
      renderMarkdown: (text) => text,
    });

    expect(dom.window.document.getElementById('chat-pending-user')).toBeTruthy();
    expect(dom.window.document.getElementById('chat-preview-stream')).toBeTruthy();

    clearChatPreview(state, { keepAssistant: true });
    // pending user element should be removed from the DOM and cleared
    expect(dom.window.document.getElementById('chat-pending-user')).toBeNull();
    expect(state.pendingUserEl).toBeNull();
    // assistant preview should still be in the DOM and NOT cleared
    expect(dom.window.document.getElementById('chat-preview-stream')).toBeTruthy();
    expect(state.chatPreviewEl).toBeTruthy();

    // And clearing it without keepAssistant removes it
    clearChatPreview(state, { keepAssistant: false });
    expect(dom.window.document.getElementById('chat-preview-stream')).toBeNull();
    expect(state.chatPreviewEl).toBeNull();
  });

  describe('working cat for a run this page did not start', () => {
    const setup = () => {
      const dom = new JSDOM('<body><div id="messages"></div></body>');
      const state = { chatPreviewEl: null, pendingUserEl: null };
      const opts = { documentImpl: dom.window.document, setIntervalImpl: () => 1 };
      return { document: dom.window.document, state, opts };
    };

    it('shows the working cat with no pending user message', () => {
      const { document, state, opts } = setup();

      expect(renderWorkingChat(state, opts)).toBe(true);

      const preview = document.getElementById('chat-preview-stream');
      expect(preview.classList.contains('chat-preview-waiting')).toBe(true);
      expect(preview.querySelector('.preview-spinner').style.fontFamily).toContain('runcat');
      expect(preview.querySelector('.preview-spinner').textContent).not.toBe('');
      expect(document.getElementById('chat-pending-user')).toBeNull();
      expect(state.spinnerInterval).toBe(1);
    });

    it('leaves a live preview for the current run alone', () => {
      const { document, state, opts } = setup();
      renderPendingChat('hello pi', state, { ...opts, renderMarkdown: (text) => text });
      const pending = state.chatPreviewEl;

      expect(renderWorkingChat(state, opts)).toBe(false);
      expect(state.chatPreviewEl).toBe(pending);
      expect(document.getElementById('chat-pending-user')).toBeTruthy();
      expect(document.querySelectorAll('#chat-preview-stream')).toHaveLength(1);
    });

    it('replaces a finished preview from the previous run', () => {
      const { document, state, opts } = setup();
      renderChatPreview({ content: 'old answer', done: true }, state, {
        ...opts,
        renderMarkdown: (text) => text,
      });

      expect(renderWorkingChat(state, opts)).toBe(true);
      const previews = document.querySelectorAll('#chat-preview-stream');
      expect(previews).toHaveLength(1);
      expect(previews[0].textContent).not.toContain('old answer');
      expect(previews[0].classList.contains('done')).toBe(false);
    });

    it('streams later text into the same preview', () => {
      const { document, state, opts } = setup();
      renderWorkingChat(state, opts);
      const working = state.chatPreviewEl;

      renderChatPreview({ content: 'streamed', done: false }, state, {
        ...opts,
        renderMarkdown: (text) => text,
      });

      expect(state.chatPreviewEl).toBe(working);
      expect(document.querySelectorAll('#chat-preview-stream')).toHaveLength(1);
      expect(working.textContent).toContain('streamed');
      expect(working.classList.contains('chat-preview-waiting')).toBe(false);
    });
  });

  describe('settling the preview once canonical entries land', () => {
    const setup = () => {
      const dom = new JSDOM('<body><div id="messages"></div></body>');
      const state = { chatPreviewEl: null, pendingUserEl: null };
      const opts = {
        documentImpl: dom.window.document,
        setIntervalImpl: () => 1,
        renderMarkdown: (text) => text,
      };
      return { document: dom.window.document, state, opts };
    };

    it('brings the working cat back after a finished text block while the run continues', () => {
      const { document, state, opts } = setup();
      renderPendingChat('hello pi', state, opts);
      renderChatPreview({ content: 'first block', done: true }, state, opts);

      settleChatPreview(state, { ...opts, running: true });

      const previews = document.querySelectorAll('#chat-preview-stream');
      expect(previews).toHaveLength(1);
      expect(previews[0].classList.contains('chat-preview-waiting')).toBe(true);
      expect(previews[0].textContent).not.toContain('first block');
      expect(document.getElementById('chat-pending-user')).toBeNull();
    });

    // The blink: pi sends text_end (preview done) before it writes the message
    // at message_end, so the reload `done` triggers can find nothing new.
    it('keeps a finished preview while its entry has not landed yet', () => {
      const { document, state, opts } = setup();
      renderPendingChat('hello pi', state, opts);
      renderChatPreview({ content: 'first block', done: true }, state, opts);
      const finished = state.chatPreviewEl;

      settleChatPreview(state, { ...opts, running: true, assistantLanded: false });

      expect(state.chatPreviewEl).toBe(finished);
      const previews = document.querySelectorAll('#chat-preview-stream');
      expect(previews).toHaveLength(1);
      expect(previews[0].textContent).toContain('first block');
      expect(previews[0].classList.contains('done')).toBe(true);
      // The optimistic user message still goes: the user entry did land.
      expect(document.getElementById('chat-pending-user')).toBeNull();

      // Repeated empty reloads keep it, too.
      settleChatPreview(state, { ...opts, running: true, assistantLanded: false });
      expect(document.getElementById('chat-preview-stream').textContent).toContain('first block');

      // The reload that brings the entry swaps it for the working cat.
      settleChatPreview(state, { ...opts, running: true, assistantLanded: true });
      const after = document.querySelectorAll('#chat-preview-stream');
      expect(after).toHaveLength(1);
      expect(after[0].textContent).not.toContain('first block');
      expect(after[0].classList.contains('chat-preview-waiting')).toBe(true);
    });

    it('still removes a finished preview once the run is over, landed or not', () => {
      const { document, state, opts } = setup();
      renderChatPreview({ content: 'last block', done: true }, state, opts);
      settleChatPreview(state, { ...opts, running: false, assistantLanded: false });
      expect(document.getElementById('chat-preview-stream')).toBeNull();
    });

    it('an empty reload does not replace the working cat or a streaming preview', () => {
      const { document, state, opts } = setup();
      renderPendingChat('hi', state, opts);
      const cat = state.chatPreviewEl;
      settleChatPreview(state, { ...opts, running: true, assistantLanded: false });
      expect(state.chatPreviewEl).toBe(cat);
      renderChatPreview({ content: 'streaming', done: false }, state, opts);
      settleChatPreview(state, { ...opts, running: true, assistantLanded: false });
      expect(document.getElementById('chat-preview-stream').textContent).toContain('streaming');
    });

    it('keeps a still-streaming preview while running', () => {
      const { document, state, opts } = setup();
      renderChatPreview({ content: 'streaming', done: false }, state, opts);
      const streaming = state.chatPreviewEl;

      settleChatPreview(state, { ...opts, running: true });

      expect(state.chatPreviewEl).toBe(streaming);
      expect(document.querySelectorAll('#chat-preview-stream')).toHaveLength(1);
    });

    it('removes the preview once the run is over', () => {
      const { document, state, opts } = setup();
      renderPendingChat('hello pi', state, opts);

      settleChatPreview(state, { ...opts, running: false });

      expect(document.getElementById('chat-preview-stream')).toBeNull();
      expect(document.getElementById('chat-pending-user')).toBeNull();
      expect(state.chatPreviewEl).toBeNull();
    });
  });
});
