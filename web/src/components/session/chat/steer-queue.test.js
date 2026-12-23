import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setupSteerQueue } from './steer-queue.js';
import { QueueStore } from './queue-store.svelte.js';

function makeDom() {
  document.body.innerHTML = `
    <button id="queue" type="button" disabled></button>
    <textarea id="textarea"></textarea>
  `;
  return {
    queueButton: document.getElementById('queue'),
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
  it('queue button is disabled until the textarea has content', () => {
    const { queueButton, textarea } = makeDom();
    const store = new QueueStore();
    setupSteerQueue({ store, queueButton, textarea });

    expect(queueButton.disabled).toBe(true);
    type(textarea, 'hello');
    expect(queueButton.disabled).toBe(false);
  });

  it('updateQueueEnabled enables queue for an image-only draft', () => {
    const { queueButton, textarea } = makeDom();
    const attachments = makeAttachments();
    const handle = setupSteerQueue({ store: new QueueStore(), queueButton, textarea, attachments });
    expect(queueButton.disabled).toBe(true);
    attachments.restore({ files: [pngFile('a.png')] });
    handle.updateQueueEnabled();
    expect(queueButton.disabled).toBe(false);
  });

  it('clicking queue POSTs to the api and adds the new row to the store', async () => {
    const { queueButton, textarea } = makeDom();
    const api = makeApi();
    const store = new QueueStore({ api });
    setupSteerQueue({ store, queueButton, textarea, queueApi: api });

    type(textarea, 'hello');
    queueButton.click();
    await new Promise((r) => setTimeout(r, 0));
    await new Promise((r) => setTimeout(r, 0));

    expect(api.add).toHaveBeenCalledWith('hello', 'hello', []);
    expect(store.items).toHaveLength(1);
    expect(store.items[0]).toMatchObject({ kind: 'queued', text: 'hello' });
    expect(textarea.value).toBe('');
  });

  it('subsequent sends during an active run produce steer rows in the store', () => {
    const { queueButton, textarea } = makeDom();
    const store = new QueueStore();
    setupSteerQueue({ store, queueButton, textarea });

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

  it('worker-done clears steer rows but does not auto-dispatch (server drainer handles that)', () => {
    const { queueButton, textarea } = makeDom();
    const api = makeApi();
    const store = new QueueStore({ api });
    const sendChatMessage = vi.fn(async () => true);
    setupSteerQueue({ store, queueButton, textarea, sendChatMessage, queueApi: api });

    window.dispatchEvent(new CustomEvent('pi-chat-message-sent', { detail: { message: 'first' } }));
    window.dispatchEvent(new CustomEvent('pi-chat-message-sent', { detail: { message: 'steer' } }));
    expect(store.steerCount).toBe(1);

    window.dispatchEvent(new Event('pi-worker-done'));
    expect(store.steerCount).toBe(0);
    // Frontend does NOT dispatch on its own — the server drainer is responsible.
    expect(sendChatMessage).not.toHaveBeenCalled();
  });

  it('sendNow takes the row server-side, then dispatches via sendChatMessage', async () => {
    const { queueButton, textarea } = makeDom();
    const api = makeApi();
    const store = new QueueStore({ api });
    const sendChatMessage = vi.fn(async () => true);
    const handle = setupSteerQueue({
      store,
      queueButton,
      textarea,
      sendChatMessage,
      queueApi: api,
    });

    type(textarea, 'queue-me');
    queueButton.click();
    await flush();
    expect(store.queuedCount).toBe(1);

    const { id, position } = store.items[0];
    await handle.sendNow(id);

    expect(api.take).toHaveBeenCalledWith(position);
    expect(api.remove).not.toHaveBeenCalled();
    expect(sendChatMessage).toHaveBeenCalledWith('queue-me', []);
    expect(store.queuedCount).toBe(0);
  });

  it('edit takes the row server-side and pops the text back into the textarea', async () => {
    const { queueButton, textarea } = makeDom();
    const api = makeApi();
    const store = new QueueStore({ api });
    const attachments = makeAttachments();
    const handle = setupSteerQueue({ store, queueButton, textarea, queueApi: api, attachments });

    type(textarea, 'draft');
    queueButton.click();
    await flush();
    expect(store.queuedCount).toBe(1);

    await handle.edit(store.items[0].id);
    expect(api.take).toHaveBeenCalled();
    expect(textarea.value).toBe('draft');
    expect(store.queuedCount).toBe(0);
    expect(attachments.restore).not.toHaveBeenCalled();
  });

  it('queueing with images forwards the files instead of dropping them', async () => {
    const { queueButton, textarea } = makeDom();
    const api = makeApi();
    const store = new QueueStore({ api });
    const files = [pngFile('a.png'), pngFile('b.png')];
    const attachments = makeAttachments(files);
    setupSteerQueue({ store, queueButton, textarea, queueApi: api, attachments });

    type(textarea, 'look');
    queueButton.click();
    await flush();

    expect(api.add).toHaveBeenCalledWith('look', 'look', files);
    expect(attachments.clear).toHaveBeenCalled();
    expect(store.items[0]).toMatchObject({ kind: 'queued', imageCount: 2 });
  });

  it('queueing images without text is allowed', async () => {
    const { queueButton, textarea } = makeDom();
    const api = makeApi();
    const store = new QueueStore({ api });
    const files = [pngFile('only.png')];
    const handle = setupSteerQueue({
      store,
      queueButton,
      textarea,
      queueApi: api,
      attachments: makeAttachments(files),
    });

    await handle.enqueueFromComposer();
    expect(api.add).toHaveBeenCalledWith('', '', files);
    expect(store.items[0].imageCount).toBe(1);
  });

  it('a failed queue POST restores the draft and its images and tells the user', async () => {
    const { queueButton, textarea } = makeDom();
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
      queueButton,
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
    const { queueButton, textarea } = makeDom();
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
      queueButton,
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
    const { queueButton, textarea } = makeDom();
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
    const handle = setupSteerQueue({ store, queueButton, textarea, queueApi: api, attachments });

    await handle.edit(store.items[0].id);

    expect(textarea.value).toBe('caption');
    const restored = attachments.restore.mock.calls[0][0].files;
    expect(restored).toHaveLength(1);
    expect(restored[0].type).toBe('image/png');
    expect(await restored[0].text()).toBe('PIXELS');
    expect(store.queuedCount).toBe(0);
  });

  it('sendNow does nothing when the drainer already took the row (no double send)', async () => {
    const { queueButton, textarea } = makeDom();
    const api = makeApi({ items: [{ position: 9, message: 'raced', displayText: 'raced' }] });
    const store = new QueueStore({ api });
    await store.refresh();
    // The drainer dispatches the row server-side; this tab's view is stale.
    await api.remove(9);
    const sendChatMessage = vi.fn(async () => true);
    const handle = setupSteerQueue({
      store,
      queueButton,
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
    const { queueButton, textarea } = makeDom();
    const store = new QueueStore();
    const entries = [];
    setupSteerQueue({
      store,
      queueButton,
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
    const { queueButton, textarea } = makeDom();
    const store = new QueueStore();
    const entries = [];
    setupSteerQueue({
      store,
      queueButton,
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

  it('leaves the steer chip alone while no matching user entry has landed', () => {
    const { queueButton, textarea } = makeDom();
    const store = new QueueStore();
    const entries = [];
    setupSteerQueue({
      store,
      queueButton,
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

  it('resume PATCHes paused=false through the api', async () => {
    const { queueButton, textarea } = makeDom();
    const api = makeApi();
    const store = new QueueStore({ api });
    const handle = setupSteerQueue({ store, queueButton, textarea, queueApi: api });
    await store.setPaused(true);
    api.setPaused.mockClear();
    await handle.resume();
    expect(api.setPaused).toHaveBeenCalledWith(false);
    expect(store.paused).toBe(false);
  });
});
