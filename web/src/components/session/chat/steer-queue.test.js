import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setupSteerQueue } from './steer-queue.js';
import { QueueStore } from './queue-store.svelte.js';

function makeDom() {
  document.body.innerHTML = `
    <textarea id="textarea"></textarea>
  `;
  return {
    textarea: document.getElementById('textarea'),
  };
}

function makeApi(initial = { items: [], paused: false }) {
  let next = 1;
  const items = [...initial.items];
  let paused = !!initial.paused;
  return {
    list: vi.fn(async () => ({
      items: items.map(({ images: _images, ...rest }) => rest),
      paused,
    })),
    add: vi.fn(async (message, displayText, files = []) => {
      const item = {
        sessionId: 'mock',
        position: next++,
        message,
        displayText,
        imageCount: files.length,
        images: files.map((f) => ({ type: 'image', data: btoa(f.name), mimeType: 'image/png' })),
      };
      items.push(item);
      return item;
    }),
    take: vi.fn(async (position) => {
      const idx = items.findIndex((it) => it.position === position);
      if (idx < 0) throw new Error('queue item not found');
      const [item] = items.splice(idx, 1);
      return { ...item, images: item.images || [] };
    }),
    remove: vi.fn(async (position) => {
      for (let i = 0; i < items.length; i++) {
        if (items[i].position === position) {
          items.splice(i, 1);
          return;
        }
      }
    }),
    setPaused: vi.fn(async (value) => {
      paused = !!value;
    }),
  };
}

function pngFile(name) {
  return new File([name], name, { type: 'image/png' });
}

function makeAttachments(initialFiles = []) {
  let files = initialFiles.slice();
  return {
    files: () => files,
    textAttachments: () => [],
    composeMessage: (typed) => typed,
    clear: vi.fn(() => {
      files = [];
    }),
    restore: vi.fn((next) => {
      files = next.files.slice();
    }),
  };
}

async function flush() {
  await new Promise((r) => setTimeout(r, 0));
  await new Promise((r) => setTimeout(r, 0));
}

function type(textarea, value) {
  textarea.value = value;
  textarea.dispatchEvent(new Event('input'));
}

beforeEach(() => {
  document.body.innerHTML = '';
});

afterEach(() => {
  document.body.innerHTML = '';
});

describe('setupSteerQueue (server-backed)', () => {
  it('queueing the draft POSTs to the api and adds the new row to the store', async () => {
    const { textarea } = makeDom();
    const api = makeApi();
    const store = new QueueStore({ api });
    const handle = setupSteerQueue({ store, textarea, queueApi: api });

    type(textarea, 'hello');
    handle.enqueueFromComposer();
    await new Promise((r) => setTimeout(r, 0));
    await new Promise((r) => setTimeout(r, 0));

    expect(api.add).toHaveBeenCalledWith('hello', 'hello', []);
    expect(store.items).toHaveLength(1);
    expect(store.items[0]).toMatchObject({ kind: 'queued', text: 'hello' });
    expect(textarea.value).toBe('');
  });

  it('subsequent sends during an active run produce steer rows in the store', () => {
    const { textarea } = makeDom();
    const store = new QueueStore();
    setupSteerQueue({ store, textarea });

    // First send: run starts. No steer.
    window.dispatchEvent(new CustomEvent('pi-chat-message-sent', { detail: { message: 'first' } }));
    expect(store.steerCount).toBe(0);

    // Subsequent send: steer.
    window.dispatchEvent(
      new CustomEvent('pi-chat-message-sent', { detail: { message: 'steer-msg' } }),
    );
    expect(store.steerCount).toBe(1);
    expect(store.items[0].text).toBe('steer-msg');

    // Steer is removable without touching the api.
    store.removeById(store.items[0].id);
    expect(store.steerCount).toBe(0);
  });

  it('shows a steer row for a run this page did not start', () => {
    const { textarea } = makeDom();
    const store = new QueueStore();
    setupSteerQueue({ store, textarea });
    window.dispatchEvent(
      new CustomEvent('pi-chat-message-sent', { detail: { message: 'steer-msg', steer: true } }),
    );
    expect(store.steerCount).toBe(1);
  });

  it('drops the row of a steer that was not sent, and starts over after a first message', () => {
    const { textarea } = makeDom();
    const store = new QueueStore();
    setupSteerQueue({ store, textarea });
    const tell = (type, detail) => window.dispatchEvent(new CustomEvent(type, { detail }));
    tell('pi-chat-message-sent', { message: 'first', steer: false });
    tell('pi-chat-message-failed', { message: 'first', steer: false });
    tell('pi-chat-message-sent', { message: 'again', steer: false });
    expect(store.steerCount).toBe(0);

    tell('pi-chat-message-sent', { message: 'kept', steer: true });
    tell('pi-chat-message-sent', { message: 'lost', steer: true });
    tell('pi-chat-message-failed', { message: 'lost', steer: true });
    expect(store.items.map(({ text }) => text)).toEqual(['kept']);
  });

  it('worker-done clears steer rows but does not auto-dispatch (server drainer handles that)', () => {
    const { textarea } = makeDom();
    const api = makeApi();
    const store = new QueueStore({ api });
    const sendChatMessage = vi.fn(async () => true);
    setupSteerQueue({ store, textarea, sendChatMessage, queueApi: api });

    window.dispatchEvent(new CustomEvent('pi-chat-message-sent', { detail: { message: 'first' } }));
    window.dispatchEvent(new CustomEvent('pi-chat-message-sent', { detail: { message: 'steer' } }));
    expect(store.steerCount).toBe(1);

    window.dispatchEvent(new Event('pi-worker-done'));
    expect(store.steerCount).toBe(0);
    // Frontend does NOT dispatch on its own — the server drainer is responsible.
    expect(sendChatMessage).not.toHaveBeenCalled();
  });

  it('sendNow takes the row server-side, then dispatches via sendChatMessage', async () => {
    const { textarea } = makeDom();
    const api = makeApi();
    const store = new QueueStore({ api });
    const sendChatMessage = vi.fn(async () => true);
    const handle = setupSteerQueue({
      store,
      textarea,
      sendChatMessage,
      queueApi: api,
    });

    type(textarea, 'queue-me');
    handle.enqueueFromComposer();
    await flush();
    expect(store.queuedCount).toBe(1);

    const { id, position } = store.items[0];
    await handle.sendNow(id);

    expect(api.take).toHaveBeenCalledWith(position);
    expect(api.remove).not.toHaveBeenCalled();
    expect(sendChatMessage).toHaveBeenCalledWith('queue-me', [], expect.anything());
    expect(store.queuedCount).toBe(0);
  });

  // "Send now" on a queued "/compact …" asks for a compaction. When that
  // cannot start (a response is running), the row must stay: taking it off
  // the server first lost the instructions the user typed.
  describe('send now on a queued /compact', () => {
    async function queued(text, { compactBlocked, sendResult = true } = {}) {
      const { textarea } = makeDom();
      const api = makeApi();
      const store = new QueueStore({ api });
      const sendChatMessage = vi.fn(async () => sendResult);
      const notify = vi.fn();
      const handle = setupSteerQueue({
        store,
        textarea,
        sendChatMessage,
        queueApi: api,
        compactBlocked,
        notify,
      });
      type(textarea, text);
      handle.enqueueFromComposer();
      await flush();
      return { api, store, sendChatMessage, notify, handle, id: store.items[0].id };
    }

    it.each([
      ['a response is running', 'Wait for the current response to finish, then compact.'],
      ['a compaction is already running', 'Already compacting.'],
    ])('keeps the row and says why while %s', async (_name, reason) => {
      const q = await queued('/compact keep the plan', { compactBlocked: () => reason });

      await q.handle.sendNow(q.id);

      expect(q.api.take).not.toHaveBeenCalled();
      expect(q.sendChatMessage).not.toHaveBeenCalled();
      expect(q.store.queuedCount).toBe(1);
      expect(q.store.items[0].text).toBe('/compact keep the plan');
      expect(q.notify).toHaveBeenCalledWith(reason);
    });

    it('takes the row and compacts when nothing blocks it', async () => {
      const q = await queued('/compact keep the plan', { compactBlocked: () => '' });

      await q.handle.sendNow(q.id);

      expect(q.api.take).toHaveBeenCalledTimes(1);
      expect(q.sendChatMessage).toHaveBeenCalledWith(
        '/compact keep the plan',
        [],
        expect.anything(),
      );
      expect(q.store.queuedCount).toBe(0);
    });

    it('puts the row back when the compaction is refused after all', async () => {
      // Refused by the server in the moment between the check and the request.
      const q = await queued('/compact keep the plan', {
        compactBlocked: () => '',
        sendResult: false,
      });

      await q.handle.sendNow(q.id);
      await flush();

      expect(q.store.queuedCount).toBe(1);
      expect(q.store.items[0].text).toBe('/compact keep the plan');
      expect(q.api.add).toHaveBeenLastCalledWith(
        '/compact keep the plan',
        '/compact keep the plan',
        [],
      );
    });

    it('does not hold back an ordinary message while a response is running', async () => {
      const q = await queued('steer with this', { compactBlocked: () => 'busy' });

      await q.handle.sendNow(q.id);

      expect(q.sendChatMessage).toHaveBeenCalledWith('steer with this', [], expect.anything());
      expect(q.store.queuedCount).toBe(0);
    });
  });

  it('edit leaves out which session sent the message: the user sends it now', async () => {
    const { textarea } = makeDom();
    const api = makeApi();
    const store = new QueueStore({ api });
    const handle = setupSteerQueue({
      store,
      textarea,
      queueApi: api,
      attachments: makeAttachments(),
    });
    type(textarea, '[Sent by the session "Lead" (019e-ab)]\n\nCheck the links');
    handle.enqueueFromComposer();
    await flush();
    await handle.edit(store.items[0].id);
    expect(textarea.value).toBe('Check the links');
  });

  it('edit takes the row server-side and pops the text back into the textarea', async () => {
    const { textarea } = makeDom();
    const api = makeApi();
    const store = new QueueStore({ api });
    const attachments = makeAttachments();
    const handle = setupSteerQueue({ store, textarea, queueApi: api, attachments });

    type(textarea, 'draft');
    handle.enqueueFromComposer();
    await flush();
    expect(store.queuedCount).toBe(1);

    await handle.edit(store.items[0].id);
    expect(api.take).toHaveBeenCalled();
    expect(textarea.value).toBe('draft');
    expect(store.queuedCount).toBe(0);
    expect(attachments.restore).not.toHaveBeenCalled();
  });

  it('queueing with images forwards the files instead of dropping them', async () => {
    const { textarea } = makeDom();
    const api = makeApi();
    const store = new QueueStore({ api });
    const files = [pngFile('a.png'), pngFile('b.png')];
    const attachments = makeAttachments(files);
    const handle = setupSteerQueue({ store, textarea, queueApi: api, attachments });

    type(textarea, 'look');
    handle.enqueueFromComposer();
    await flush();

    expect(api.add).toHaveBeenCalledWith('look', 'look', files);
    expect(attachments.clear).toHaveBeenCalled();
    expect(store.items[0]).toMatchObject({ kind: 'queued', imageCount: 2 });
  });

  it('queueing images without text is allowed', async () => {
    const { textarea } = makeDom();
    const api = makeApi();
    const store = new QueueStore({ api });
    const files = [pngFile('only.png')];
    const handle = setupSteerQueue({
      store,
      textarea,
      queueApi: api,
      attachments: makeAttachments(files),
    });

    await handle.enqueueFromComposer();
    expect(api.add).toHaveBeenCalledWith('', '', files);
    expect(store.items[0].imageCount).toBe(1);
  });

  it('a failed queue POST restores the draft and its images and tells the user', async () => {
    const { textarea } = makeDom();
    const api = makeApi();
    api.add.mockRejectedValueOnce(
      new Error('queued images for this session exceed the size limit'),
    );
    const store = new QueueStore({ api });
    const files = [pngFile('a.png')];
    const attachments = makeAttachments(files);
    const notify = vi.fn();
    const handle = setupSteerQueue({
      store,
      textarea,
      queueApi: api,
      attachments,
      notify,
    });

    type(textarea, 'keep me');
    await handle.enqueueFromComposer();

    expect(textarea.value).toBe('keep me');
    expect(attachments.restore).toHaveBeenCalledWith({ files, textAttachments: [] });
    expect(notify).toHaveBeenCalledWith(expect.stringContaining('size limit'));
    expect(store.isEmpty).toBe(true);
  });

  it('after a refresh, sendNow sends the server-held images of an image item', async () => {
    const { textarea } = makeDom();
    // Hydrated from the server: the browser holds no File objects at all.
    const api = makeApi({
      items: [
        {
          position: 5,
          message: 'see pic',
          displayText: 'see pic',
          imageCount: 2,
          images: [
            { type: 'image', data: btoa('PNG-1'), mimeType: 'image/png' },
            { type: 'image', data: btoa('JPG-2'), mimeType: 'image/jpeg' },
          ],
        },
      ],
    });
    const store = new QueueStore({ api });
    await store.refresh();
    expect(store.items[0]).toMatchObject({ imageCount: 2 });
    expect(store.items[0].files).toBeUndefined();

    const sendChatMessage = vi.fn(async () => true);
    const handle = setupSteerQueue({
      store,
      textarea,
      queueApi: api,
      sendChatMessage,
    });
    await handle.sendNow(store.items[0].id);

    expect(api.take).toHaveBeenCalledWith(5);
    const [message, sent] = sendChatMessage.mock.calls[0];
    expect(message).toBe('see pic');
    expect(sent.map((f) => f.type)).toEqual(['image/png', 'image/jpeg']);
    expect(await Promise.all(sent.map((f) => f.text()))).toEqual(['PNG-1', 'JPG-2']);
  });

  it('after a refresh, edit restores the server-held images as composer attachments', async () => {
    const { textarea } = makeDom();
    const api = makeApi({
      items: [
        {
          position: 3,
          message: 'caption',
          displayText: 'caption',
          imageCount: 1,
          images: [{ type: 'image', data: btoa('PIXELS'), mimeType: 'image/png' }],
        },
      ],
    });
    const store = new QueueStore({ api });
    await store.refresh();
    const attachments = makeAttachments();
    const handle = setupSteerQueue({ store, textarea, queueApi: api, attachments });

    await handle.edit(store.items[0].id);

    expect(textarea.value).toBe('caption');
    const restored = attachments.restore.mock.calls[0][0].files;
    expect(restored).toHaveLength(1);
    expect(restored[0].type).toBe('image/png');
    expect(await restored[0].text()).toBe('PIXELS');
    expect(store.queuedCount).toBe(0);
  });

  it('sendNow does nothing when the drainer already took the row (no double send)', async () => {
    const { textarea } = makeDom();
    const api = makeApi({ items: [{ position: 9, message: 'raced', displayText: 'raced' }] });
    const store = new QueueStore({ api });
    await store.refresh();
    // The drainer dispatches the row server-side; this tab's view is stale.
    await api.remove(9);
    const sendChatMessage = vi.fn(async () => true);
    const handle = setupSteerQueue({
      store,
      textarea,
      queueApi: api,
      sendChatMessage,
    });

    const staleId = store.items[0].id;
    await handle.sendNow(staleId);
    await flush();
    // The failed take refreshes the panel, dropping the stale row.
    expect(store.queuedCount).toBe(0);
    await handle.edit(staleId);

    expect(api.take).toHaveBeenCalledTimes(1);
    expect(sendChatMessage).not.toHaveBeenCalled();
    expect(textarea.value).toBe('');
  });

  it('clears a steer chip when a matching user entry appears on session reload', () => {
    const { textarea } = makeDom();
    const store = new QueueStore();
    const entries = [];
    setupSteerQueue({
      store,
      textarea,
      getLiveEntries: () => entries,
    });

    // Start an active run, then a steer.
    window.dispatchEvent(new CustomEvent('pi-chat-message-sent', { detail: { message: 'first' } }));
    window.dispatchEvent(
      new CustomEvent('pi-chat-message-sent', { detail: { message: 'sorry, continue' } }),
    );
    expect(store.steerCount).toBe(1);

    // pi has now folded the steer in and the session JSONL has a user entry.
    entries.push({
      id: 'u1',
      type: 'message',
      message: { role: 'user', content: 'sorry, continue' },
    });
    window.dispatchEvent(new Event('pi-session-reload'));

    expect(store.steerCount).toBe(0);
  });

  it('FIFO-clears a steer chip when a new user entry lands but its text does not match', () => {
    const { textarea } = makeDom();
    const store = new QueueStore();
    const entries = [];
    setupSteerQueue({
      store,
      textarea,
      getLiveEntries: () => entries,
    });

    // Seed initial user-count baseline (so the listener doesn't fire on the
    // first reload thinking historical messages are fresh).
    window.dispatchEvent(new Event('pi-session-reload'));

    window.dispatchEvent(new CustomEvent('pi-chat-message-sent', { detail: { message: 'first' } }));
    window.dispatchEvent(new CustomEvent('pi-chat-message-sent', { detail: { message: 'steer' } }));
    expect(store.steerCount).toBe(1);

    // pi has folded the steer in but its stored content is decorated, so the
    // exact-text matcher misses. The FIFO fallback still pops the head steer.
    entries.push({
      id: 'u1',
      type: 'message',
      message: { role: 'user', content: '[steer] steer (with cwd context)' },
    });
    window.dispatchEvent(new Event('pi-session-reload'));

    expect(store.steerCount).toBe(0);
  });

  it('keeps the steer chip when older messages load in front', () => {
    const { textarea } = makeDom();
    const store = new QueueStore();
    const user = (id, content) => ({ id, type: 'message', message: { role: 'user', content } });
    const entries = [user('u5', 'task')];
    setupSteerQueue({ store, textarea, getLiveEntries: () => entries });

    window.dispatchEvent(new CustomEvent('pi-chat-message-sent', { detail: { message: 'go' } }));
    window.dispatchEvent(new CustomEvent('pi-chat-message-sent', { detail: { message: 'steer' } }));
    entries.unshift(user('u1', 'steer'), user('u2', 'old'));
    window.dispatchEvent(new Event('pi-session-reload'));
    expect(store.steerCount).toBe(1);

    entries.push(user('u6', 'steer'));
    window.dispatchEvent(new Event('pi-session-reload'));
    expect(store.steerCount).toBe(0);
  });

  it('leaves the steer chip alone while no matching user entry has landed', () => {
    const { textarea } = makeDom();
    const store = new QueueStore();
    const entries = [];
    setupSteerQueue({
      store,
      textarea,
      getLiveEntries: () => entries,
    });

    window.dispatchEvent(new CustomEvent('pi-chat-message-sent', { detail: { message: 'task' } }));
    window.dispatchEvent(new CustomEvent('pi-chat-message-sent', { detail: { message: 'steer' } }));
    expect(store.steerCount).toBe(1);

    // Reload fires but the steer hasn't been picked up yet (no matching user entry).
    window.dispatchEvent(new Event('pi-session-reload'));
    expect(store.steerCount).toBe(1);
  });

  it.each([
    ['pause', false, 'Could not pause the queue: disk full'],
    ['resume', true, 'Could not resume the queue: disk full'],
  ])('%s says so when the server refuses it', async (action, paused, message) => {
    const { textarea } = makeDom();
    const api = makeApi({ items: [], paused });
    const store = new QueueStore({ api });
    await store.refresh();
    api.setPaused.mockRejectedValue(new Error('disk full'));
    const notify = vi.fn();
    setupSteerQueue({ store, textarea, queueApi: api, notify });
    await store.actions[action]();
    expect(notify).toHaveBeenCalledWith(message);
    expect(store.paused).toBe(paused);
  });

  it('resume PATCHes paused=false through the api', async () => {
    const { textarea } = makeDom();
    const api = makeApi();
    const store = new QueueStore({ api });
    const handle = setupSteerQueue({ store, textarea, queueApi: api });
    await store.setPaused(true);
    api.setPaused.mockClear();
    await handle.resume();
    expect(api.setPaused).toHaveBeenCalledWith(false);
    expect(store.paused).toBe(false);
  });
});
