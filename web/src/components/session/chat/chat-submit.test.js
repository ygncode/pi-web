import { describe, expect, it, vi } from 'vitest';
import { JSDOM } from 'jsdom';
import { setupChatSubmission } from './chat-submit.js';

function setupDom() {
  const dom = new JSDOM(
    '<body><form id="form"><textarea id="message"></textarea><button id="send" type="submit"></button><button id="cancel" type="button"></button></form></body>',
    { url: 'http://localhost/session?id=s1' },
  );
  return {
    dom,
    form: dom.window.document.getElementById('form'),
    textarea: dom.window.document.getElementById('message'),
    sendButton: dom.window.document.getElementById('send'),
    cancelButton: dom.window.document.getElementById('cancel'),
  };
}

function createAttachments({ files = [], textAttachments = [], message = '' } = {}) {
  return {
    files: vi.fn(() => files),
    textAttachments: vi.fn(() => textAttachments),
    composeMessage: vi.fn(() => message),
    clear: vi.fn(),
    restore: vi.fn(),
  };
}

describe('chat submit', () => {
  it('sends a composed message and dispatches the live preview event', async () => {
    const { dom, form, textarea, sendButton, cancelButton } = setupDom();
    textarea.value = ' hello ';
    const attachments = createAttachments({ message: 'hello' });
    const sendChat = vi.fn(() =>
      Promise.resolve(new Response('{"status":"queued"}', { status: 200 })),
    );
    const setStatus = vi.fn();
    const updateSendEnabled = vi.fn();
    const dispatched = [];
    dom.window.addEventListener('pi-chat-message-sent', (event) =>
      dispatched.push(event.detail.message),
    );

    setupChatSubmission({
      windowImpl: dom.window,
      form,
      textarea,
      sendButton,
      cancelButton,
      attachments,
      chatApi: { sendChat, cancelChat: vi.fn() },
      sessionId: 's1',
      setStatus,
      autoResizeTextarea: vi.fn(),
      updateSendEnabled,
      FormDataImpl: dom.window.FormData,
      CustomEventImpl: dom.window.CustomEvent,
    });

    form.dispatchEvent(new dom.window.Event('submit', { bubbles: true, cancelable: true }));
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(sendChat).toHaveBeenCalledWith('s1', expect.any(dom.window.FormData));
    expect(sendChat.mock.calls[0][1].get('message')).toBe('hello');
    expect(dispatched).toEqual(['hello']);
    expect(attachments.clear).toHaveBeenCalled();
    expect(attachments.restore).not.toHaveBeenCalled();
    expect(setStatus).toHaveBeenCalledWith('queued', 'running');
    expect(sendButton.disabled).toBe(false);
    expect(updateSendEnabled).toHaveBeenCalled();
  });

  it('tells the user a message was queued behind a terminal run', async () => {
    const { dom, form, textarea, sendButton, cancelButton } = setupDom();
    textarea.value = 'later';
    const attachments = createAttachments({ message: 'later' });
    const sendChat = vi.fn(() =>
      Promise.resolve(
        new Response('{"ok":true,"status":"queued","external":true}', { status: 202 }),
      ),
    );
    const notify = vi.fn();
    const queued = vi.fn();
    dom.window.addEventListener('pi-chat-message-queued', queued);

    setupChatSubmission({
      windowImpl: dom.window,
      form,
      textarea,
      sendButton,
      cancelButton,
      attachments,
      chatApi: { sendChat, cancelChat: vi.fn() },
      sessionId: 's1',
      autoResizeTextarea: vi.fn(),
      FormDataImpl: dom.window.FormData,
      CustomEventImpl: dom.window.CustomEvent,
      notify,
    });

    form.dispatchEvent(new dom.window.Event('submit', { bubbles: true, cancelable: true }));
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(notify).toHaveBeenCalledWith(expect.stringContaining('running in a terminal'));
    expect(queued).toHaveBeenCalledTimes(1);
    expect(attachments.restore).not.toHaveBeenCalled();
  });

  it('queues a message sent while the session compacts, without a pending bubble or a steer', async () => {
    const { dom, form, textarea, sendButton, cancelButton } = setupDom();
    textarea.value = 'after the compaction';
    const attachments = createAttachments({ message: 'after the compaction' });
    const sendChat = vi.fn(() =>
      Promise.resolve(
        new Response('{"ok":true,"status":"queued","compacting":true}', { status: 202 }),
      ),
    );
    const notify = vi.fn();
    const sent = vi.fn();
    const queued = vi.fn();
    dom.window.addEventListener('pi-chat-message-sent', sent);
    dom.window.addEventListener('pi-chat-message-queued', queued);

    const submission = setupChatSubmission({
      windowImpl: dom.window,
      form,
      textarea,
      sendButton,
      cancelButton,
      attachments,
      chatApi: { sendChat, cancelChat: vi.fn() },
      sessionId: 's1',
      autoResizeTextarea: vi.fn(),
      isRunning: () => true,
      isCompacting: () => true,
      FormDataImpl: dom.window.FormData,
      CustomEventImpl: dom.window.CustomEvent,
      notify,
    });

    // Steering is the path that sends straight away while the session is busy.
    await submission.submitDraft({ steer: true });

    expect(sendChat).toHaveBeenCalledTimes(1);
    expect(sent).not.toHaveBeenCalled();
    expect(queued).toHaveBeenCalledTimes(1);
    expect(notify).toHaveBeenCalledWith('Queued: your message sends when the compaction finishes.');
    expect(textarea.value).toBe('');
    expect(attachments.restore).not.toHaveBeenCalled();
  });

  it('says so when this pi cannot cancel a compaction, and keeps showing it', async () => {
    const { dom, form, textarea, sendButton, cancelButton } = setupDom();
    const cancelChat = vi.fn(() =>
      Promise.resolve(
        new Response('{"error":"needs pi 0.85.0 or newer","compacting":true}', { status: 409 }),
      ),
    );
    const setStatus = vi.fn();
    const notify = vi.fn();
    const refresh = vi.fn();
    const submission = setupChatSubmission({
      windowImpl: dom.window,
      form,
      textarea,
      sendButton,
      cancelButton,
      attachments: createAttachments(),
      chatApi: { sendChat: vi.fn(), cancelChat },
      sessionId: 's1',
      setStatus,
      notify,
      FormDataImpl: dom.window.FormData,
      CustomEventImpl: dom.window.CustomEvent,
    });
    submission.setRefreshWorkerStatus(refresh);

    cancelButton.click();
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(notify).toHaveBeenCalledWith(expect.stringContaining('0.85.0'));
    expect(setStatus).toHaveBeenLastCalledWith('compacting', 'running compacting');
    expect(setStatus).not.toHaveBeenCalledWith('idle', '');
    expect(refresh).toHaveBeenCalled();
    expect(cancelButton.disabled).toBe(false);
  });

  it('does not report a terminal queue for ordinary sends', async () => {
    const { dom, form, textarea, sendButton, cancelButton } = setupDom();
    textarea.value = 'now';
    const notify = vi.fn();
    setupChatSubmission({
      windowImpl: dom.window,
      form,
      textarea,
      sendButton,
      cancelButton,
      attachments: createAttachments({ message: 'now' }),
      chatApi: {
        sendChat: vi.fn(() =>
          Promise.resolve(new Response('{"status":"queued"}', { status: 202 })),
        ),
        cancelChat: vi.fn(),
      },
      sessionId: 's1',
      FormDataImpl: dom.window.FormData,
      CustomEventImpl: dom.window.CustomEvent,
      notify,
    });

    form.dispatchEvent(new dom.window.Event('submit', { bubbles: true, cancelable: true }));
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(notify).not.toHaveBeenCalled();
  });

  it('restores the draft and attachments when send fails', async () => {
    const { dom, form, textarea, sendButton, cancelButton } = setupDom();
    textarea.value = ' retry ';
    const file = new dom.window.File(['img'], 'a.png', { type: 'image/png' });
    const textAttachment = { original: 'quote', note: '' };
    const attachments = createAttachments({
      files: [file],
      textAttachments: [textAttachment],
      message: 'retry',
    });
    const autoResizeTextarea = vi.fn();

    setupChatSubmission({
      windowImpl: dom.window,
      form,
      textarea,
      sendButton,
      cancelButton,
      attachments,
      chatApi: {
        sendChat: vi.fn(() => Promise.resolve(new Response('{"error":"boom"}', { status: 500 }))),
        cancelChat: vi.fn(),
      },
      sessionId: 's1',
      setStatus: vi.fn(),
      autoResizeTextarea,
      updateSendEnabled: vi.fn(),
      FormDataImpl: dom.window.FormData,
      CustomEventImpl: dom.window.CustomEvent,
    });

    form.dispatchEvent(new dom.window.Event('submit', { bubbles: true, cancelable: true }));
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(textarea.value).toBe('retry');
    expect(attachments.restore).toHaveBeenCalledWith({
      files: [file],
      textAttachments: [textAttachment],
    });
    expect(autoResizeTextarea).toHaveBeenCalled();
  });

  it.each([
    { draft: 'more', steer: false, queued: 1, sent: 0 },
    { draft: 'more', steer: true, queued: 0, sent: 1 },
    { draft: '', steer: false, queued: 0, sent: 0 },
    { draft: '', steer: true, queued: 0, sent: 0 },
  ])('while running, draft "$draft" steer=$steer', async ({ draft, steer, queued, sent }) => {
    const { dom, form, textarea, sendButton, cancelButton } = setupDom();
    textarea.value = draft;
    const sendChat = vi.fn(async () => new Response('{"status":"queued"}', { status: 200 }));
    const queueDraft = vi.fn();
    const setStatus = vi.fn();
    const submission = setupChatSubmission({
      windowImpl: dom.window,
      form,
      textarea,
      sendButton,
      cancelButton,
      attachments: createAttachments({ message: draft }),
      chatApi: { sendChat, cancelChat: vi.fn() },
      sessionId: 's1',
      setStatus,
      isRunning: () => true,
      queueDraft,
      FormDataImpl: dom.window.FormData,
      CustomEventImpl: dom.window.CustomEvent,
    });

    await submission.submitDraft({ steer });

    expect(queueDraft).toHaveBeenCalledTimes(queued);
    expect(sendChat).toHaveBeenCalledTimes(sent);
    expect(setStatus).not.toHaveBeenCalledWith(expect.anything(), 'error');
  });

  it('rejects an empty draft without sending', async () => {
    const { dom, form, textarea, sendButton, cancelButton } = setupDom();
    const attachments = createAttachments({ message: '' });
    const sendChat = vi.fn();
    const setStatus = vi.fn();

    setupChatSubmission({
      windowImpl: dom.window,
      form,
      textarea,
      sendButton,
      cancelButton,
      attachments,
      chatApi: { sendChat, cancelChat: vi.fn() },
      setStatus,
      FormDataImpl: dom.window.FormData,
      CustomEventImpl: dom.window.CustomEvent,
    });

    form.dispatchEvent(new dom.window.Event('submit', { bubbles: true, cancelable: true }));
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(sendChat).not.toHaveBeenCalled();
    expect(setStatus).toHaveBeenCalledWith('message or image required', 'error');
  });

  it('cancels the worker and refreshes worker status', async () => {
    const { dom, form, textarea, sendButton, cancelButton } = setupDom();
    const cancelChat = vi.fn(() => Promise.resolve(new Response('{}', { status: 200 })));
    const setStatus = vi.fn();
    const refresh = vi.fn();

    const submission = setupChatSubmission({
      windowImpl: dom.window,
      form,
      textarea,
      sendButton,
      cancelButton,
      attachments: createAttachments(),
      chatApi: { sendChat: vi.fn(), cancelChat },
      sessionId: 's1',
      setStatus,
      FormDataImpl: dom.window.FormData,
      CustomEventImpl: dom.window.CustomEvent,
    });
    submission.setRefreshWorkerStatus(refresh);

    cancelButton.click();
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(cancelChat).toHaveBeenCalledWith('s1');
    expect(setStatus).toHaveBeenCalledWith('cancelling', 'running');
    expect(setStatus).toHaveBeenCalledWith('idle', '');
    expect(refresh).toHaveBeenCalled();
    expect(cancelButton.disabled).toBe(false);
  });

  it('explains instead of cancelling a run that pi-web does not own', async () => {
    const { dom, form, textarea, sendButton, cancelButton } = setupDom();
    const cancelChat = vi.fn(() =>
      Promise.resolve(
        new Response('{"error":"running outside pi-web","external":true}', { status: 409 }),
      ),
    );
    const setStatus = vi.fn();
    const notify = vi.fn();
    const refresh = vi.fn();

    const submission = setupChatSubmission({
      windowImpl: dom.window,
      form,
      textarea,
      sendButton,
      cancelButton,
      attachments: createAttachments(),
      chatApi: { sendChat: vi.fn(), cancelChat },
      sessionId: 's1',
      setStatus,
      notify,
      FormDataImpl: dom.window.FormData,
      CustomEventImpl: dom.window.CustomEvent,
    });
    submission.setRefreshWorkerStatus(refresh);

    cancelButton.click();
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(notify).toHaveBeenCalledWith(expect.stringMatching(/outside pi-web/));
    expect(setStatus).toHaveBeenLastCalledWith('running', 'running');
    expect(setStatus).not.toHaveBeenCalledWith('idle', '');
    expect(refresh).toHaveBeenCalled();
    expect(cancelButton.disabled).toBe(false);
  });
});
