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

  it.each([
    ['right after Send does nothing', false, 0],
    ['after a click on something else stops', true, 1],
  ])('a click on Stop %s', async (_, clicksElsewhere, stops) => {
    const { dom, form, textarea, sendButton, cancelButton } = setupDom();
    const other = form.appendChild(dom.window.document.createElement('button'));
    other.type = 'button';
    // As the popovers of the composer do.
    other.addEventListener('click', (event) => event.stopPropagation());
    const cancelChat = vi.fn(async () => new Response('{"ok":true}', { status: 200 }));
    setupChatSubmission({
      windowImpl: dom.window,
      form,
      textarea,
      sendButton,
      cancelButton,
      attachments: createAttachments({ message: 'hello' }),
      chatApi: { sendChat: vi.fn(async () => new Response('{}', { status: 200 })), cancelChat },
      sessionId: 's1',
      FormDataImpl: dom.window.FormData,
      CustomEventImpl: dom.window.CustomEvent,
    });
    const click = (button) =>
      button.dispatchEvent(
        new dom.window.MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }),
      );
    textarea.value = 'hello';
    click(sendButton);
    if (clicksElsewhere) click(other);
    click(cancelButton);
    expect(cancelChat).toHaveBeenCalledTimes(stops);
  });

  it('looks into the queue at once when the answer to Stop gets lost', async () => {
    const { dom, form, textarea, sendButton, cancelButton } = setupDom();
    const looks = vi.fn();
    dom.window.addEventListener('pi-queue-event', looks);
    setupChatSubmission({
      windowImpl: dom.window,
      form,
      textarea,
      sendButton,
      cancelButton,
      attachments: createAttachments(),
      chatApi: { sendChat: vi.fn(), cancelChat: vi.fn().mockRejectedValue(new Error('lost')) },
      sessionId: 's1',
      CustomEventImpl: dom.window.CustomEvent,
    });
    cancelButton.click();
    await vi.waitFor(() => expect(looks).toHaveBeenCalledOnce());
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

  it.each([
    [
      200,
      '{"status":"reloaded"}',
      'Reloaded: this session now uses the current settings of pi.',
      '',
    ],
    [
      409,
      '{"error":"busy","reason":"running"}',
      'Wait for the current response to finish, then reload.',
      '/reload',
    ],
  ])('/reload answered with %i is not shown as a message', async (status, body, text, draft) => {
    const { dom, form, textarea, sendButton, cancelButton } = setupDom();
    textarea.value = '/reload';
    const notify = vi.fn();
    const sent = vi.fn();
    const onReloaded = vi.fn();
    dom.window.addEventListener('pi-chat-message-sent', sent);
    const submission = setupChatSubmission({
      windowImpl: dom.window,
      form,
      textarea,
      sendButton,
      cancelButton,
      attachments: createAttachments({ message: '/reload' }),
      chatApi: { sendChat: vi.fn(async () => new Response(body, { status })), cancelChat: vi.fn() },
      sessionId: 's1',
      onReloaded,
      notify,
      FormDataImpl: dom.window.FormData,
      CustomEventImpl: dom.window.CustomEvent,
    });
    await submission.submitDraft({ steer: true });
    expect(sent).not.toHaveBeenCalled();
    expect(notify).toHaveBeenCalledWith(text);
    expect(onReloaded).toHaveBeenCalledTimes(status === 200 ? 1 : 0);
    expect(textarea.value).toBe(draft);
  });

  it.each([{ files: [{ name: 'a.png' }] }, { textAttachments: [{ text: 'quoted' }] }])(
    'refuses /reload with an attachment: %j',
    async (attached) => {
      const { dom, form, textarea, sendButton } = setupDom();
      textarea.value = '/reload';
      const sendChat = vi.fn();
      const notify = vi.fn();
      const submission = setupChatSubmission({
        windowImpl: dom.window,
        form,
        textarea,
        sendButton,
        attachments: createAttachments({ ...attached, message: '> quoted /reload' }),
        chatApi: { sendChat },
        notify,
        FormDataImpl: dom.window.FormData,
        CustomEventImpl: dom.window.CustomEvent,
      });
      await submission.submitDraft();
      expect(sendChat).not.toHaveBeenCalled();
      expect(notify).toHaveBeenCalledWith(
        '/reload cannot carry attachments. Remove them, or send them first.',
      );
      expect(textarea.value).toBe('/reload');
    },
  );

  describe('/compact typed in the composer', () => {
    function setupCompact({
      running = false,
      files = [],
      textAttachments = [],
      composed,
      compacted = true,
      draft,
    } = {}) {
      const { dom, form, textarea, sendButton, cancelButton } = setupDom();
      textarea.value = draft;
      const attachments = createAttachments({
        message: composed ?? draft.trim(),
        files,
        textAttachments,
      });
      const sendChat = vi.fn(async () => new Response('{"status":"queued"}', { status: 200 }));
      const requestCompaction = vi.fn(async () => compacted);
      const queueDraft = vi.fn();
      const notify = vi.fn();
      const sent = vi.fn();
      dom.window.addEventListener('pi-chat-message-sent', sent);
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
        isRunning: () => running,
        requestCompaction,
        queueDraft,
        notify,
        FormDataImpl: dom.window.FormData,
        CustomEventImpl: dom.window.CustomEvent,
      });
      return {
        submission,
        textarea,
        attachments,
        sendChat,
        requestCompaction,
        queueDraft,
        notify,
        sent,
      };
    }

    it.each([
      ['/compact', ''],
      ['/compact keep the migration plan', 'keep the migration plan'],
      ['  /compact\nkeep the plan  ', 'keep the plan'],
    ])('%j compacts instead of sending a message', async (draft, instructions) => {
      const c = setupCompact({ draft });
      await c.submission.submitDraft();

      expect(c.requestCompaction).toHaveBeenCalledWith(instructions, '');
      // Never to the model, and no pending bubble showing "/compact" as a message.
      expect(c.sendChat).not.toHaveBeenCalled();
      expect(c.sent).not.toHaveBeenCalled();
      expect(c.textarea.value).toBe('');
    });

    it('keeps the draft when the compaction was refused', async () => {
      const c = setupCompact({ draft: '/compact keep the plan', compacted: false });
      await c.submission.submitDraft();

      expect(c.sendChat).not.toHaveBeenCalled();
      expect(c.textarea.value).toBe('/compact keep the plan');
    });

    it('queues it behind a running response, like any other draft', async () => {
      const c = setupCompact({ draft: '/compact', running: true });
      await c.submission.submitDraft();

      expect(c.queueDraft).toHaveBeenCalledTimes(1);
      expect(c.requestCompaction).not.toHaveBeenCalled();
      expect(c.sendChat).not.toHaveBeenCalled();
    });

    it('compacts when a queued "/compact" row is sent now', async () => {
      const c = setupCompact({ draft: '' });
      expect(await c.submission.sendChatMessage('/compact keep the plan', [])).toBe(true);

      expect(c.requestCompaction).toHaveBeenCalledWith('keep the plan', '');
      expect(c.sendChat).not.toHaveBeenCalled();
      expect(c.sent).not.toHaveBeenCalled();
    });

    it('asks for it now on Ctrl+Enter during a response; it is never steered in as text', async () => {
      const c = setupCompact({ draft: '/compact', running: true, compacted: false });
      await c.submission.submitDraft({ steer: true });

      expect(c.requestCompaction).toHaveBeenCalledWith('', '');
      expect(c.sendChat).not.toHaveBeenCalled();
      expect(c.textarea.value).toBe('/compact');
    });

    it('refuses images instead of dropping them', async () => {
      const c = setupCompact({ draft: '/compact', files: [{ name: 'a.png' }] });
      await c.submission.submitDraft();

      expect(c.notify).toHaveBeenCalledWith(expect.stringContaining('cannot carry images'));
      expect(c.requestCompaction).not.toHaveBeenCalled();
      expect(c.sendChat).not.toHaveBeenCalled();
      expect(c.textarea.value).toBe('/compact');
    });

    // A text attachment is quoted in front of what was typed, so the composed
    // message no longer starts with "/compact" and nothing downstream would
    // recognise it: the model would get the quote and the command as text.
    it.each([false, true])(
      'refuses a selected-text attachment instead of sending it all to the model (running: %s)',
      async (running) => {
        const c = setupCompact({
          draft: '/compact keep the API notes',
          running,
          textAttachments: [{ original: 'some code', note: '' }],
          composed: '> some code\n\n/compact keep the API notes',
        });
        await c.submission.submitDraft();

        expect(c.notify).toHaveBeenCalledWith(expect.stringContaining('cannot carry'));
        expect(c.sendChat).not.toHaveBeenCalled();
        expect(c.queueDraft).not.toHaveBeenCalled();
        expect(c.requestCompaction).not.toHaveBeenCalled();
        // Draft and attachment stay for the user to sort out.
        expect(c.textarea.value).toBe('/compact keep the API notes');
        expect(c.attachments.clear).not.toHaveBeenCalled();
      },
    );

    it('an ordinary message with a selected-text attachment is sent as before', async () => {
      const c = setupCompact({
        draft: 'explain this',
        textAttachments: [{ original: 'some code', note: '' }],
        composed: '> some code\n\nexplain this',
      });
      await c.submission.submitDraft();

      expect(c.sendChat).toHaveBeenCalledTimes(1);
      expect(c.sendChat.mock.calls[0][1].get('message')).toBe('> some code\n\nexplain this');
    });

    it.each(['/compactor', 'please /compact', '/skill:compact'])(
      '%j is an ordinary message',
      async (draft) => {
        const c = setupCompact({ draft });
        await c.submission.submitDraft();

        expect(c.requestCompaction).not.toHaveBeenCalled();
        expect(c.sendChat).toHaveBeenCalledTimes(1);
      },
    );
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

    expect(cancelChat).toHaveBeenCalledWith('s1', {
      signal: expect.any(AbortSignal),
      unanswered: [],
    });
    expect(setStatus).toHaveBeenCalledWith('cancelling', 'running');
    expect(setStatus).toHaveBeenCalledWith('idle', '');
    expect(refresh).toHaveBeenCalled();
    expect(cancelButton.disabled).toBe(false);
  });

  it('puts a message back that the server refused after a Stop', async () => {
    const { dom, form, textarea, sendButton, cancelButton } = setupDom();
    textarea.value = 'hello';
    let answer;
    const sendChat = vi.fn(() => new Promise((resolve) => (answer = resolve)));
    const cancelChat = vi.fn(async () => new Response('{}', { status: 200 }));
    const returnDraft = vi.fn();
    const trackDelivery = vi.fn(() => vi.fn());
    const refresh = vi.fn();
    const submission = setupChatSubmission({
      windowImpl: dom.window,
      form,
      textarea,
      sendButton,
      cancelButton,
      attachments: createAttachments({ message: 'hello' }),
      chatApi: { sendChat, cancelChat },
      sessionId: 's1',
      sendInTurn: (request) => request('send-1'),
      holdBackSends: () => ['send-1'],
      returnDraft,
      trackDelivery,
      FormDataImpl: dom.window.FormData,
      CustomEventImpl: dom.window.CustomEvent,
    });
    submission.setRefreshWorkerStatus(refresh);

    const sending = submission.submitDraft();
    expect(sendChat.mock.calls[0][1].get('sendId')).toBe('send-1');
    cancelButton.click();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(cancelChat.mock.calls[0][1].unanswered).toEqual(['send-1']);
    expect(returnDraft).not.toHaveBeenCalled();

    refresh.mockClear();
    answer(new Response('{"error":"stopped","stopped":true}', { status: 409 }));
    await sending;
    expect(returnDraft).toHaveBeenCalledTimes(1);
    expect(returnDraft.mock.calls[0][0].text).toBe('hello');
    expect(trackDelivery.mock.results[0].value).not.toHaveBeenCalled();
    expect(refresh).toHaveBeenCalled();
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

describe('commands', () => {
  function setup({
    typed,
    files = [],
    textAttachments = [],
    response = {},
    status = 202,
    running = false,
    isMessageDraft = false,
    isOffline = false,
    getWorkerStatus,
    runBash = vi.fn(() => Promise.resolve(new Response(JSON.stringify(response), { status }))),
  }) {
    const { dom, form, textarea, sendButton, cancelButton } = setupDom();
    textarea.value = typed;
    const attachments = createAttachments({ message: typed, files, textAttachments });
    const sendChat = vi.fn(() => Promise.resolve(new Response('{"status":"queued"}')));
    const queueDraft = vi.fn();
    const returnDraft = vi.fn();
    const notify = vi.fn();
    const started = vi.fn();
    dom.window.addEventListener('pi-command-started', (event) => started(event.detail));
    const submission = setupChatSubmission({
      windowImpl: dom.window,
      form,
      textarea,
      sendButton,
      cancelButton,
      attachments,
      chatApi: { sendChat, runBash, getWorkerStatus },
      sessionId: 's1',
      isRunning: () => running,
      isMessageDraft: () => isMessageDraft,
      isOffline: () => isOffline,
      machineName: () => 'studio',
      queueDraft,
      returnDraft,
      notify,
      FormDataImpl: dom.window.FormData,
      CustomEventImpl: dom.window.CustomEvent,
    });
    return { submission, textarea, runBash, sendChat, queueDraft, returnDraft, notify, started };
  }

  it.each([
    ['a message', { typed: 'hello' }],
    ['a message during a run', { typed: 'hello', running: true }],
    ['a command', { typed: '!ls' }],
  ])('keeps %s in the box while the machine is offline', async (_, options) => {
    const s = setup({ ...options, isOffline: true });
    await s.submission.submitDraft();
    expect(s.textarea.value).toBe(options.typed);
    expect(s.notify).toHaveBeenCalledWith('Not sent: studio is offline. Your text is still here.');
    for (const request of [s.sendChat, s.runBash, s.queueDraft])
      expect(request).not.toHaveBeenCalled();
    expect(await s.submission.sendChatMessage('an answer', [])).toBe(false);
    expect(s.sendChat).not.toHaveBeenCalled();
  });

  it.each([false, true])(
    'runs at once and is never queued (response running: %s)',
    async (running) => {
      const bash = { command: 'ls', startedAt: 1 };
      const s = setup({ typed: '!!ls', running, response: { bash } });
      await s.submission.submitDraft();
      expect(s.runBash).toHaveBeenCalledWith('s1', {
        id: expect.any(String),
        command: 'ls',
        excludeFromContext: true,
      });
      expect(s.started).toHaveBeenCalledWith(bash);
      expect(s.sendChat).not.toHaveBeenCalled();
      expect(s.queueDraft).not.toHaveBeenCalled();
      expect(s.textarea.value).toBe('');
    },
  );

  it.each([
    [409, { reason: 'bash' }, 'A command is already running. Stop it first.'],
    [409, { reason: 'external' }, /running in a terminal/],
    [404, {}, /needs a newer pi-web/],
    [503, { error: 'chat unavailable' }, 'Could not run the command: chat unavailable'],
  ])('gives the text back when refused: %i %j', async (status, response, message) => {
    const s = setup({ typed: '!ls', status, response });
    await s.submission.submitDraft();
    expect(s.notify).toHaveBeenCalledWith(expect.stringMatching(message));
    expect(s.returnDraft).toHaveBeenCalledWith({ text: '!ls', isCommand: true, mayHaveRun: false });
  });

  it.each(['hello', '!ls'])('says on the website that one is signed out: %s', async (typed) => {
    document.head.insertAdjacentHTML('beforeend', '<meta name="pi-web-service" content="1">');
    const answer = () => Promise.resolve(Response.json({ error: 'unauthorized' }, { status: 401 }));
    const s = setup({ typed, runBash: vi.fn(answer) });
    s.sendChat.mockImplementation(answer);
    await s.submission.submitDraft();
    document.querySelector('meta[name="pi-web-service"]').remove();
    expect(s.notify).toHaveBeenCalledWith(expect.stringMatching(/signed out.*Reload the page/));
    expect(s.returnDraft).toHaveBeenCalledWith(expect.objectContaining({ text: typed }));
  });

  it.each([{ files: [{}] }, { textAttachments: [{}] }])('refuses attachments', async (attached) => {
    const s = setup({ typed: '!ls', ...attached });
    await s.submission.submitDraft();
    expect(s.runBash).not.toHaveBeenCalled();
    expect(s.sendChat).not.toHaveBeenCalled();
    expect(s.textarea.value).toBe('!ls');
  });

  const lost = () => Promise.reject(new TypeError('Failed to fetch'));
  const hubLost = () =>
    Promise.resolve(
      new Response('{"error":"could not reach machine","code":"machine_offline"}', { status: 502 }),
    );

  it.each([
    ['the connection', lost],
    ['the hub', hubLost],
  ])('sees that a command runs whose answer %s lost', async (_, answer) => {
    const runBash = vi.fn(answer);
    const getWorkerStatus = () =>
      Promise.resolve(new Response(JSON.stringify({ lastBashId: runBash.mock.calls[0][1].id })));
    const s = setup({ typed: '!git push', runBash, getWorkerStatus });
    await s.submission.submitDraft();
    expect(s.returnDraft).not.toHaveBeenCalled();
    expect(s.notify).not.toHaveBeenCalled();
    expect(runBash).toHaveBeenCalledOnce();
  });

  it.each([
    ['cannot be asked', lost],
    ['names another command', () => Promise.resolve(new Response('{"lastBashId":"other"}'))],
  ])('does not claim that it did not run when the server %s', async (_, getWorkerStatus) => {
    const s = setup({ typed: '!git push', runBash: vi.fn(lost), getWorkerStatus });
    await s.submission.submitDraft();
    expect(s.notify).toHaveBeenCalledWith(expect.stringContaining('may have run'));
    expect(s.returnDraft).toHaveBeenCalledWith({
      text: '!git push',
      isCommand: true,
      mayHaveRun: true,
    });
  });

  it('sends a returned message as a message again', async () => {
    const s = setup({ typed: '!touch x', isMessageDraft: true });
    await s.submission.submitDraft();
    expect(s.runBash).not.toHaveBeenCalled();
    expect(s.sendChat).toHaveBeenCalledOnce();
  });

  it('stays a message when asked, and when it does not come from the text box', async () => {
    const s = setup({ typed: '!important: read this' });
    await s.submission.submitDraft({ asMessage: true });
    await s.submission.sendChatMessage('!rm -rf build', []);
    expect(s.runBash).not.toHaveBeenCalled();
    expect(s.sendChat).toHaveBeenCalledTimes(2);
  });
});
