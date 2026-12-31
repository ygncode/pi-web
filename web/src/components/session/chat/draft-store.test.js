import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createComposerSendState } from './composer-send-state.js';

// The device: outlives a window, as IndexedDB does. The real one is covered by
// e2e/tests/drafts.spec.ts.
const device = vi.hoisted(() => ({
  drafts: new Map(),
  images: new Map(),
  busy: null,
  isFull: false,
}));
vi.mock('./draft-db.js', () => {
  const keys = () => [...device.drafts.keys()].map((key) => JSON.parse(key));
  return {
    listDraftKeys: async (machineId, sessionId) =>
      keys()
        .filter(([machine, session]) => machine === machineId && session === sessionId)
        .reverse(),
    readCopies: async (machineId, sessionId) =>
      keys()
        .filter(([machine, session]) => machine === machineId && session === sessionId)
        .flatMap((key) => device.drafts.get(JSON.stringify(key)).copies || []),
    readDraft: async (key) => {
      const draft = device.drafts.get(JSON.stringify(key));
      return draft && { draft, images: device.images.get(JSON.stringify(key)) || [] };
    },
    writeDrafts: async (changes) => {
      if (device.busy) await device.busy;
      // Then the real one keeps the text alone, without the names of copies.
      const isRefused = device.isFull && changes.some(({ images }) => images?.length);
      if (isRefused) {
        changes = changes.map(({ key, draft }) => ({
          key,
          draft: draft && { ...draft, copies: [] },
          images: [],
        }));
      }
      for (const { key, draft, images } of changes) {
        const id = JSON.stringify(key);
        if (draft) device.drafts.set(id, draft);
        else device.drafts.delete(id);
        if (images) device.images.set(id, images);
        if (!draft) device.images.delete(id);
      }
      return !isRefused;
    },
    rescueUnfinishedWrites: () => {},
    deleteDrafts: async (matches) => {
      for (const key of keys().filter(matches)) device.drafts.delete(JSON.stringify(key));
    },
  };
});

// Web Locks: `held` maps a name to the window that has it.
const held = new Map();
const waiting = [];
function wakeWaiting() {
  for (const { name, run } of waiting.splice(0)) {
    if (held.has(name)) waiting.push({ name, run });
    else void run();
  }
}
function locksOf(windowNumber) {
  return {
    request: (name, optionsOrUse, maybeUse) => {
      const use = maybeUse || optionsOrUse;
      return new Promise((resolve) => {
        const run = async () => {
          held.set(name, windowNumber);
          const result = await use();
          held.delete(name);
          resolve(result);
          wakeWaiting();
        };
        if (held.has(name)) waiting.push({ name, run });
        else void run();
      });
    },
  };
}

const settle = async () => {
  for (let i = 0; i < 5; i += 1) await new Promise((resolve) => setTimeout(resolve, 0));
};
const file = (name) => new File([name], name, { type: 'image/png', lastModified: 1 });
const quote = { id: 'q', original: 'quoted', note: '' };
const owner = { machineId: '', sessionId: 'one' };
const storedTexts = () => [...device.drafts.values()].map(({ text }) => text);

let windowCount = 0;

// A fresh copy of the module is a new window. `kill()` gives it no last event.
async function openWindow() {
  const number = (windowCount += 1);
  vi.resetModules();
  vi.stubGlobal('navigator', { locks: locksOf(number) });
  const store = await import('./draft-store.js');
  return {
    ...store,
    kill: async () => {
      for (const [name, holder] of held) if (holder === number) held.delete(name);
      wakeWaiting();
      await settle();
    },
  };
}

function openComposer(store, to = owner, options = {}) {
  const composer = { text: '', files: [], textAttachments: [], about: [] };
  const draft = store.openDraft(to, {
    read: () => composer,
    receive: (returned, about) => {
      composer.text = [returned.text, composer.text].filter(Boolean).join('\n\n');
      composer.files = [...(returned.files || []), ...composer.files];
      composer.textAttachments = [...(returned.textAttachments || []), ...composer.textAttachments];
      if (about) composer.about.push(about);
    },
    ...options,
  });
  composer.type = (text) => {
    composer.text = text;
    draft.changed(!!text);
  };
  composer.close = draft.close;
  return composer;
}

const listeners = [];

beforeEach(() => {
  for (const target of [window, document]) {
    const add = target.addEventListener.bind(target);
    vi.spyOn(target, 'addEventListener').mockImplementation((type, listener) => {
      listeners.push(() => target.removeEventListener(type, listener));
      add(type, listener);
    });
  }
  device.drafts.clear();
  device.images.clear();
  held.clear();
  waiting.length = 0;
});

afterEach(() => {
  for (const remove of listeners.splice(0)) remove();
  vi.restoreAllMocks();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('draft store', () => {
  it('keeps text, images and quotes for the same machine and session only', async () => {
    const store = await openWindow();
    const image = file('a.png');
    const first = openComposer(store);
    Object.assign(first, { text: 'draft', files: [image], textAttachments: [quote] });
    first.close();

    expect(openComposer(store, { machineId: 'pirc', sessionId: 'one' }).text).toBe('');
    expect(openComposer(store, { machineId: '', sessionId: 'two' }).text).toBe('');
    const again = openComposer(store);
    expect(again).toMatchObject({ text: 'draft', files: [image], textAttachments: [quote] });

    again.text = '';
    again.files = [];
    again.textAttachments = [];
    again.close();
    expect(openComposer(store).text).toBe('');
  });

  it('puts returned content in front of a kept draft, without repeating files', async () => {
    const store = await openWindow();
    const image = file('a.png');
    store.returnDraft(owner, { text: 'typed later', files: [image] });
    store.returnDraft(owner, { text: 'failed send', files: [image] });
    expect(openComposer(store)).toMatchObject({
      text: 'failed send\n\ntyped later',
      files: [image],
    });
  });

  it('hands returned content to the composer that is open', async () => {
    const store = await openWindow();
    const closed = openComposer(store);
    closed.close();
    const open = openComposer(store);
    store.returnDraft(owner, { text: 'back' });
    expect(closed.text).toBe('');
    expect(open.text).toBe('back');
  });

  it('adds to a composer without overwriting it or moving the caret in the typed text', async () => {
    const { addDraftToComposer } = await openWindow();
    const textarea = document.createElement('textarea');
    textarea.value = 'typing here';
    textarea.setSelectionRange(6, 6);
    const mine = file('mine.png');
    const theirs = file('theirs.png');
    const attachments = { files: () => [mine], textAttachments: () => [], restore: vi.fn() };
    addDraftToComposer({ text: 'back', files: [theirs] }, { textarea, attachments });
    expect(textarea.value).toBe('back\n\ntyping here');
    expect(textarea.value.slice(textarea.selectionStart)).toBe(' here');
    expect(attachments.restore).toHaveBeenCalledWith({
      files: [theirs, mine],
      textAttachments: [],
    });
  });
});

describe('after the window was killed', () => {
  it('gives the text, images and quotes to the next window, once', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const store = await openWindow();
    const composer = openComposer(store);
    composer.textAttachments = [quote];
    composer.files = [file('a.png')];
    composer.type('half a thou');
    composer.type('half a thought');
    await vi.advanceTimersByTimeAsync(300);
    vi.useRealTimers();
    await settle();
    await store.kill();

    const next = await openWindow();
    const opened = openComposer(next);
    await settle();
    expect(opened).toMatchObject({ text: 'half a thought', textAttachments: [quote] });
    expect(opened.about).toEqual([{ wasBeingSent: false, lostImages: 0 }]);
    expect(opened.files[0]).toMatchObject({ name: 'a.png', type: 'image/png' });
    expect(await opened.files[0].text()).toBe('a.png');
    expect(storedTexts()).toEqual(['half a thought']);
  });

  it('saves during steady typing, not only after a pause', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const composer = openComposer(await openWindow());
    for (let i = 1; i <= 7; i += 1) {
      composer.type(`word ${i}`);
      await vi.advanceTimersByTimeAsync(100);
    }
    expect(storedTexts()).toEqual(['word 6']);
  });

  it.each([
    ['is hidden', () => document.dispatchEvent(new Event('visibilitychange'))],
    ['goes away', () => window.dispatchEvent(new Event('pagehide'))],
    ['is reloaded', () => window.dispatchEvent(new Event('beforeunload'))],
  ])('saves at once when the page %s', async (_, happen) => {
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    openComposer(await openWindow()).type('just typed');
    expect(storedTexts()).toEqual([]);
    happen();
    expect(storedTexts()).toEqual(['just typed']);
  });

  it('does not bring back text that was deleted', async () => {
    const store = await openWindow();
    const composer = openComposer(store);
    composer.type('oops');
    window.dispatchEvent(new Event('pagehide'));
    expect(storedTexts()).toEqual(['oops']);
    composer.type('');
    expect(storedTexts()).toEqual([]);
  });

  it('says how many images could not be kept', async () => {
    const store = await openWindow();
    const composer = openComposer(store);
    const huge = file('huge.png');
    Object.defineProperty(huge, 'size', { value: 33 * 1024 * 1024 });
    composer.files = [huge];
    composer.type('look');
    window.dispatchEvent(new Event('pagehide'));
    await store.kill();

    const opened = openComposer(await openWindow());
    await settle();
    expect(opened).toMatchObject({ text: 'look', files: [] });
    expect(opened.about).toEqual([{ wasBeingSent: false, lostImages: 1 }]);
  });

  it('does not wait for an image when the page goes away, and stores it if it stays', async () => {
    const store = await openWindow();
    const composer = openComposer(store);
    composer.files = [file('a.png')];
    composer.type('look');
    window.dispatchEvent(new Event('pagehide'));
    expect(storedTexts()).toEqual(['look']);
    expect([...device.images.values()]).toEqual([[]]);
    await settle();
    expect([...device.images.values()][0]).toHaveLength(1);
  });

  it('puts it in front of what was typed in the new window meanwhile', async () => {
    const store = await openWindow();
    openComposer(store).type('before');
    window.dispatchEvent(new Event('pagehide'));
    await store.kill();
    const opened = openComposer(await openWindow());
    opened.type('after');
    await settle();
    expect(opened.text).toBe('before\n\nafter');
    expect(storedTexts()).toEqual(['before\n\nafter']);
  });
});

describe('a message being sent', () => {
  const sent = { message: 'hello', lastEntryId: 'e1' };
  async function send(store) {
    const composer = openComposer(store);
    composer.type('hello');
    const endSend = store.startSend(owner, { text: 'hello' }, sent);
    composer.type('');
    await settle();
    return { composer, endSend };
  }

  it('is forgotten once it is answered', async () => {
    const { endSend } = await send(await openWindow());
    expect(storedTexts()).toEqual(['hello']);
    endSend();
    await settle();
    expect(storedTexts()).toEqual([]);
  });

  it('comes back marked when the app dies before the answer', async () => {
    const store = await openWindow();
    const { composer } = await send(store);
    composer.type('next one');
    window.dispatchEvent(new Event('pagehide'));
    await store.kill();
    const opened = openComposer(await openWindow());
    await settle();
    expect(opened.text).toBe('hello\n\nnext one');
    expect(opened.about).toContainEqual({ wasBeingSent: true, lostImages: 0 });
  });

  it('does not come back when it arrived', async () => {
    const store = await openWindow();
    await send(store);
    await store.kill();
    const wasDelivered = vi.fn().mockResolvedValue(true);
    const opened = openComposer(await openWindow(), owner, { wasDelivered });
    await settle();
    expect(wasDelivered).toHaveBeenCalledExactlyOnceWith(sent);
    expect(opened.text).toBe('');
    expect(storedTexts()).toEqual([]);
  });

  it('is one draft again when it fails', async () => {
    const store = await openWindow();
    const { composer, endSend } = await send(store);
    endSend();
    store.returnDraft(owner, { text: 'hello' });
    await settle();
    expect(composer.text).toBe('hello');
    expect(storedTexts()).toEqual(['hello']);
  });
});

describe('a message on a slow disk', () => {
  let finishWriting;
  beforeEach(() => {
    device.busy = new Promise((resolve) => (finishWriting = resolve));
  });
  afterEach(() => (device.busy = null));

  async function send(store) {
    const composer = openComposer(store);
    store.startSend(owner, { text: 'hello' }, { message: 'hello' });
    composer.type('');
    const goesOut = vi.fn();
    void store.sendInTurn(owner, goesOut);
    return goesOut;
  }

  it('goes out only once the device knows that it is being sent', async () => {
    const goesOut = await send(await openWindow());
    await settle();
    expect(goesOut).not.toHaveBeenCalled();
    finishWriting();
    await settle();
    expect(goesOut).toHaveBeenCalled();
    expect([...device.drafts.values()]).toMatchObject([
      { text: 'hello', sent: { message: 'hello' } },
    ]);
  });

  it('goes out when its image was removed while it was read', async () => {
    finishWriting();
    const store = await openWindow();
    const composer = openComposer(store);
    composer.files = [file('a.png')];
    composer.type('');
    composer.files = [];
    await expect(store.sendInTurn(owner, () => 'sent')).resolves.toBe('sent');
    await settle();
    expect(storedTexts()).toEqual([]);
  });

  it('goes out after a second when the storage does not answer', async () => {
    const store = await openWindow();
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const goesOut = await send(store);
    await vi.advanceTimersByTimeAsync(999);
    expect(goesOut).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(goesOut).toHaveBeenCalled();
  });
});

describe('sends one after the other', () => {
  const answerable = () => {
    let answer;
    const answered = new Promise((resolve) => (answer = resolve));
    return { request: vi.fn(() => answered), answer };
  };

  it('leave in order, each after the answer to the one before', async () => {
    const store = await openWindow();
    const [one, two, three] = [answerable(), answerable(), answerable()];
    const results = [one, two, three].map(({ request }) => store.sendInTurn(owner, request));
    const other = answerable();
    void store.sendInTurn({ machineId: '', sessionId: 'two' }, other.request);
    await settle();
    expect(other.request).toHaveBeenCalled();
    expect(one.request).toHaveBeenCalled();
    expect(two.request).not.toHaveBeenCalled();
    one.answer('first');
    await settle();
    expect(two.request).toHaveBeenCalled();
    expect(three.request).not.toHaveBeenCalled();
    two.answer('second');
    three.answer('third');
    expect(await Promise.all(results)).toEqual(['first', 'second', 'third']);
  });

  it('do not wait longer than a second for an answer, and go on after a failure', async () => {
    const store = await openWindow();
    const failed = store.sendInTurn(owner, () => Promise.reject(new Error('lost')));
    const next = answerable();
    void store.sendInTurn(owner, next.request);
    await expect(failed).rejects.toThrow('lost');
    await settle();
    expect(next.request).toHaveBeenCalled();

    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const last = answerable();
    void store.sendInTurn(owner, last.request);
    await vi.advanceTimersByTimeAsync(999);
    expect(last.request).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(last.request).toHaveBeenCalled();
  });

  it('are held back by Stop while they wait, except those for the queue', async () => {
    const store = await openWindow();
    const [left, held, queued] = [answerable(), answerable(), answerable()];
    const leftResult = store.sendInTurn(owner, left.request);
    const heldResult = store.sendInTurn(owner, held.request);
    const outcome = expect(heldResult).rejects.toMatchObject({ isHeldBack: true });
    void store.sendInTurn(owner, queued.request, { staysOnStop: true });
    await settle();
    store.holdBackSends(owner);
    await outcome;
    await settle();
    // Not in front of the one that has left.
    expect(queued.request).not.toHaveBeenCalled();
    left.answer('answered');
    expect(await leftResult).toBe('answered');
    await settle();
    expect(queued.request).toHaveBeenCalled();
    expect(held.request).not.toHaveBeenCalled();
  });

  it('are named by Stop when they have left without an answer', async () => {
    const store = await openWindow();
    const sent = answerable();
    const result = store.sendInTurn(owner, sent.request);
    // A status from before the click can still arrive now.
    expect(store.hasUnansweredSends(owner)).toBe(true);
    await settle();
    expect(store.hasUnansweredSends(owner)).toBe(true);
    expect(store.holdBackSends(owner)).toEqual([sent.request.mock.calls[0][0]]);
    sent.answer('answered');
    await result;
    expect(store.hasUnansweredSends(owner)).toBe(false);
    expect(store.holdBackSends(owner)).toEqual([]);
  });

  it.each([
    ['the server has it', (id) => [id], false],
    ['the server does not have it yet', () => [], true],
    ['an older server cannot say', () => undefined, false],
  ])('without an answer: %s', async (_, arrivedOf, isUnanswered) => {
    const store = await openWindow();
    const sent = answerable();
    void store.sendInTurn(owner, sent.request);
    await settle();
    const [id] = store.unansweredSends(owner);
    store.noteArrivedSends(owner, [id], arrivedOf(id));
    expect(store.hasUnansweredSends(owner)).toBe(isUnanswered);
  });
});

describe('a message that failed without an answer', () => {
  const sent = { message: 'hello', lastEntryId: 'e1' };
  async function failWithoutAnswer(store, typedMeanwhile = '') {
    const composer = openComposer(store);
    const image = file('a.png');
    const endSend = store.startSend(owner, { text: 'hello', files: [image] }, sent);
    composer.type(typedMeanwhile);
    await settle();
    endSend({ mayHaveArrived: true });
    store.returnDraft(owner, { text: 'hello', files: [image] });
    await settle();
    return composer;
  }
  async function reopen(store, isDelivered) {
    await store.kill();
    const wasDelivered = vi.fn().mockResolvedValue(isDelivered);
    const opened = openComposer(await openWindow(), owner, { wasDelivered });
    await settle();
    return opened;
  }

  it('is in the box, and gone from the next page when it arrived after all', async () => {
    const store = await openWindow();
    const composer = await failWithoutAnswer(store, 'next one');
    expect(composer).toMatchObject({ text: 'hello\n\nnext one' });
    expect(composer.files).toHaveLength(1);
    expect(await reopen(store, true)).toMatchObject({ text: 'next one', files: [] });
  });

  it('comes back marked on the next page when it did not arrive', async () => {
    const store = await openWindow();
    await failWithoutAnswer(store, 'next one');
    const opened = await reopen(store, false);
    expect(opened.text).toBe('hello\n\nnext one');
    expect(opened.files).toHaveLength(1);
    expect(opened.about).toContainEqual({ wasBeingSent: true, lostImages: 0 });
  });

  it('is an ordinary draft once it is edited, and gone once it is deleted', async () => {
    const store = await openWindow();
    const composer = await failWithoutAnswer(store);
    composer.type('hello again');
    window.dispatchEvent(new Event('pagehide'));
    expect(storedTexts()).toEqual(['hello again']);
    composer.files = [];
    composer.type('');
    expect(storedTexts()).toEqual([]);
  });
});

describe('what the box is told about returned text', () => {
  async function fail(store, draft, sent) {
    const endSend = store.startSend(owner, draft, sent);
    await settle();
    endSend({ mayHaveArrived: true });
    store.returnDraft(owner, draft);
  }

  it('is once that a message may have arrived, at once and in the next composer', async () => {
    const store = await openWindow();
    const composer = openComposer(store);
    store.returnDraft(owner, { text: 'refused' });
    await fail(store, { text: 'hello' }, { message: 'hello' });
    expect(composer.about.map(({ wasBeingSent }) => wasBeingSent)).toEqual([false, true]);
    composer.close();
    const next = openComposer(store);
    store.returnDraft(owner, { text: 'refused too' });
    expect(next.about.map(({ wasBeingSent }) => wasBeingSent)).toEqual([true, false]);
  });

  it('is never that of a command, which has its own warning', async () => {
    const store = await openWindow();
    const composer = openComposer(store);
    const command = { text: '!ls', isCommand: true, mayHaveRun: true };
    await fail(store, command, { commandId: 'c1' });
    await store.kill();
    const opened = openComposer(await openWindow());
    await settle();
    expect(opened.text).toBe('!ls');
    for (const { about } of [composer, opened]) {
      expect(about.map(({ wasBeingSent }) => wasBeingSent)).toEqual([false]);
    }
  });
});

describe('two windows on one session', () => {
  it('keep a draft each, and the one left behind goes to the next window', async () => {
    const one = await openWindow();
    openComposer(one).type('in one');
    window.dispatchEvent(new Event('pagehide'));
    const two = await openWindow();
    const second = openComposer(two);
    await settle();
    expect(second.text).toBe('');
    second.type('in two');
    window.dispatchEvent(new Event('pagehide'));
    expect(storedTexts().sort()).toEqual(['in one', 'in two']);

    second.type('');
    expect(storedTexts()).toEqual(['in one']);
    second.close();
    await one.kill();
    const reopened = openComposer(two);
    await settle();
    expect(reopened.text).toBe('in one');
  });

  it('do not double the text without Web Locks', async () => {
    const one = await openWindow();
    openComposer(one).type('same');
    window.dispatchEvent(new Event('pagehide'));
    const two = await openWindow();
    vi.stubGlobal('navigator', {});
    const second = openComposer(two);
    await settle();
    expect(second.text).toBe('same');
    const first = openComposer(one);
    await settle();
    expect(first.text).toBe('same');
  });
});

describe('cleaning up', () => {
  it('forgets the drafts of deleted sessions, also the open one and its btw chat', async () => {
    const store = await openWindow();
    const open = openComposer(store);
    open.type('open');
    store.returnDraft({ machineId: '', sessionId: 'btw:one' }, { text: 'btw' });
    store.returnDraft({ machineId: '', sessionId: 'two' }, { text: 'other session' });
    store.returnDraft({ machineId: 'pirc', sessionId: 'one' }, { text: 'other machine' });
    window.dispatchEvent(new Event('pagehide'));
    await store.forgetDrafts('', ['one']);
    open.close();
    await settle();
    expect(storedTexts()).toEqual(['other session', 'other machine']);
    expect(openComposer(store).text).toBe('');
  });

  it('forgets the drafts of machines that were removed, never those of the hub', async () => {
    const store = await openWindow();
    for (const machineId of ['', 'pirc', 'gone']) {
      store.returnDraft({ machineId, sessionId: 'one' }, { text: `on ${machineId}` });
    }
    await store.keepDraftsOfMachines(['pirc']);
    expect(storedTexts()).toEqual(['on ', 'on pirc']);
    expect(openComposer(store, { machineId: 'gone', sessionId: 'one' }).text).toBe('');
  });
});

describe('text that starts with "!"', () => {
  const marks = ({ isCommand = false, mayHaveRun = false }) => ({ isCommand, mayHaveRun });

  // What a new window gets after `leave` and a kill.
  async function afterKill(leave) {
    const one = await openWindow();
    const composer = openComposer(one);
    leave(one, composer);
    await settle();
    window.dispatchEvent(new Event('pagehide'));
    await one.kill();
    const two = await openWindow();
    const received = [];
    two.openDraft(owner, {
      read: () => ({ text: '' }),
      receive: (draft) => received.push(draft),
    });
    await settle();
    return received;
  }

  it.each([
    [{}, { isCommand: false, mayHaveRun: false }],
    [{ isCommand: true }, { isCommand: true, mayHaveRun: false }],
    [
      { isCommand: true, mayHaveRun: true },
      { isCommand: true, mayHaveRun: true },
    ],
  ])('keeps %j on the device', async (given, want) => {
    const [draft] = await afterKill((store, composer) => {
      Object.assign(composer, given);
      composer.type('!git push');
    });
    expect(draft.text).toBe('!git push');
    expect(marks(draft)).toEqual(want);
  });

  it('keeps the warning of a command that was on its way', async () => {
    const [draft] = await afterKill((store) => {
      const command = { text: '!git push', isCommand: true, mayHaveRun: true };
      store.startSend(owner, command, { commandId: 'a' });
    });
    expect(marks(draft)).toEqual({ isCommand: true, mayHaveRun: true });
  });

  it('does not make a command of text typed behind an unanswered message', async () => {
    const received = await afterKill((store, composer) => {
      const endSend = store.startSend(owner, { text: 'said' }, { message: 'said' });
      endSend({ mayHaveArrived: true });
      composer.isCommand = true;
      composer.type('said\n\n!ls');
    });
    expect(received.map(({ text }) => text).sort()).toEqual(['!ls', 'said']);
    expect(received.map(marks)).toEqual([
      { isCommand: false, mayHaveRun: false },
      { isCommand: false, mayHaveRun: false },
    ]);
  });

  it('still warns when the command is joined with other text', async () => {
    const store = await openWindow();
    store.returnDraft(owner, { text: 'typed later' });
    store.returnDraft(owner, { text: '!git push', isCommand: true, mayHaveRun: true });
    const received = [];
    store.openDraft(owner, {
      read: () => ({ text: '' }),
      receive: (draft) => received.push(draft),
    });
    expect(marks(received[0])).toEqual({ isCommand: false, mayHaveRun: true });
  });

  // As when the browser fills the box after a reload.
  it.each([
    ['a message stays a message', {}, { command: null, isMessage: true }],
    [
      'a command keeps its warning',
      { isCommand: true, mayHaveRun: true },
      { command: { mayHaveRun: true }, isMessage: false },
    ],
    [
      'a command stays a command',
      { isCommand: true },
      { command: { mayHaveRun: false }, isMessage: false },
    ],
  ])('in a box that holds the text already, %s', async (_, given, want) => {
    const one = await openWindow();
    const composer = Object.assign(openComposer(one), given);
    composer.type('!git push');
    window.dispatchEvent(new Event('pagehide'));
    await one.kill();

    const two = await openWindow();
    const textarea = document.createElement('textarea');
    textarea.value = '!git push';
    const seen = {};
    const state = createComposerSendState({
      textarea,
      setCommandDraft: (command) => (seen.command = command),
      setMessageDraft: (isMessage) => (seen.isMessage = isMessage),
    });
    state.updateSendEnabled();
    const attachments = { files: () => [], textAttachments: () => [], restore: () => {} };
    two.openDraft(owner, {
      read: () => ({ text: textarea.value, ...state.getDraftMode() }),
      receive: (draft) => two.addDraftToComposer(draft, { textarea, attachments, ...state }),
    });
    await settle();
    expect(textarea.value).toBe('!git push');
    expect(seen).toMatchObject(want);
  });
});

describe('copies on the server', () => {
  const copies = ['["one",3,"stopped"]'];

  it('are named in the same step as their text, also by the next window', async () => {
    const store = await openWindow();
    openComposer(store);
    expect(await store.returnDraft(owner, { text: 'stopped' }, { copies })).toBe(true);
    expect([...device.drafts.values()]).toMatchObject([{ text: 'stopped', copies }]);
    await store.kill();
    const next = await openWindow();
    const composer = openComposer(next);
    await settle();
    expect(composer.text).toBe('stopped');
    expect(next.ownCopies(owner)).toEqual(copies);
    expect(await next.copiesOnDevice(owner)).toEqual(new Set(copies));
  });

  it('stay named when the text is gone from the box, until they are forgotten', async () => {
    const store = await openWindow();
    const composer = openComposer(store);
    await store.returnDraft(owner, { text: 'stopped' }, { copies });
    composer.type('');
    await settle();
    expect([...device.drafts.values()]).toMatchObject([{ text: '', copies }]);
    store.forgetCopies(owner, copies);
    await settle();
    expect(device.drafts.size).toBe(0);
  });

  it('are not named when an image cannot be stored', async () => {
    const store = await openWindow();
    openComposer(store);
    const tooLarge = file('large.png');
    Object.defineProperty(tooLarge, 'size', { value: 33 * 1024 * 1024 });
    const draft = { text: 'stopped', files: [tooLarge] };
    expect(await store.returnDraft(owner, draft, { copies })).toBe(false);
    expect(await store.copiesOnDevice(owner)).toEqual(new Set());
    expect(store.ownCopies(owner)).toEqual([]);
  });

  describe('of a message with an image, on a full device', () => {
    const imageDraft = () => ({ text: 'stopped', files: [file('a.png')] });
    const stored = () =>
      [...device.drafts].map(([id, { text, copies: named }]) => ({
        text,
        named,
        images: (device.images.get(id) || []).length,
      }));
    beforeEach(() => vi.useFakeTimers({ toFake: ['Date'] }));
    afterEach(() => Object.assign(device, { isFull: false, busy: null }));
    const typeAndSave = async (composer, text) => {
      composer.type(text);
      await new Promise((resolve) => setTimeout(resolve, 400));
      await settle();
    };

    it('are not named by the next window, which cannot store the image', async () => {
      const store = await openWindow();
      openComposer(store);
      expect(await store.returnDraft(owner, imageDraft(), { copies })).toBe(true);
      expect(stored()).toEqual([{ text: 'stopped', named: copies, images: 1 }]);
      await store.kill();
      device.isFull = true;
      const composer = openComposer(await openWindow());
      await settle();
      await typeAndSave(composer, 'stopped and more');
      expect(stored()).toEqual([{ text: 'stopped and more', named: [], images: 0 }]);

      // Not tried on every save.
      device.isFull = false;
      await typeAndSave(composer, 'stopped and more text');
      expect(stored()).toEqual([{ text: 'stopped and more text', named: [], images: 0 }]);
      vi.setSystemTime(Date.now() + 10_000);
      await typeAndSave(composer, 'stopped and all of it');
      expect(stored()).toEqual([{ text: 'stopped and all of it', named: copies, images: 1 }]);
    });

    it('are not named by a save made while the one that fails is under way', async () => {
      const store = await openWindow();
      const composer = openComposer(store);
      device.isFull = true;
      let finishWriting;
      device.busy = new Promise((resolve) => (finishWriting = resolve));
      const returned = store.returnDraft(owner, imageDraft(), { copies });
      await settle();
      await typeAndSave(composer, 'stopped and more');
      finishWriting();
      expect(await returned).toBe(false);
      await settle();
      expect(stored()).toEqual([{ text: 'stopped and more', named: [], images: 0 }]);
      expect(store.ownCopies(owner)).toEqual([]);
    });

    it('are named with the image by a save made while the first is under way', async () => {
      const store = await openWindow();
      const composer = openComposer(store);
      let finishWriting;
      device.busy = new Promise((resolve) => (finishWriting = resolve));
      const returned = store.returnDraft(owner, imageDraft(), { copies });
      await settle();
      await typeAndSave(composer, 'stopped and more');
      finishWriting();
      expect(await returned).toBe(true);
      expect(stored()).toEqual([{ text: 'stopped and more', named: copies, images: 1 }]);
    });
  });
});
