import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { hasMarks } from './notes-merge.js';
import { createScratchpadController } from './right-sidebar-scratchpad.js';

function renderScratchpad(value = '') {
  document.body.innerHTML = `
    <textarea id="scratchpad-textarea"></textarea>
    <span id="scratchpad-status"></span>
  `;
  const textarea = document.getElementById('scratchpad-textarea');
  const statusEl = document.getElementById('scratchpad-status');
  textarea.value = value;
  return { textarea, statusEl };
}

afterEach(() => {
  localStorage.clear();
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

describe('createScratchpadController', () => {
  it('loads scratchpad content and treats it as saved', async () => {
    const { textarea, statusEl } = renderScratchpad('initial');
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ content: 'server notes' }),
    });
    const scratchpad = createScratchpadController({
      projectPath: '/proj a',
      machineId: '',
      textarea,
      statusEl,
      fetchImpl,
    });

    await scratchpad.load();
    await scratchpad.save();

    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(fetchImpl).toHaveBeenCalledWith('/api/scratchpad?project=%2Fproj%20a', {
      signal: expect.any(AbortSignal),
    });
    expect(textarea.value).toBe('server notes');
    expect(statusEl.textContent).toBe('Saved');
    expect(statusEl.className).toBe('scratchpad-status saved');
  });

  it('posts changed content and updates the saved baseline', async () => {
    const { textarea, statusEl } = renderScratchpad('initial');
    const fetchImpl = vi.fn(async () => Response.json({ content: 'initial', version: 'v1' }));
    const scratchpad = createScratchpadController({
      projectPath: '/proj',
      machineId: '',
      textarea,
      statusEl,
      fetchImpl,
    });

    scratchpad.adoptCurrentValue();
    textarea.value = 'changed';
    await scratchpad.save();
    await scratchpad.save();

    expect(fetchImpl).toHaveBeenCalledTimes(2);
    expect(fetchImpl).toHaveBeenLastCalledWith('/api/scratchpad', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ project: '/proj', content: 'changed', version: 'v1' }),
      keepalive: true,
      signal: expect.any(AbortSignal),
    });
    expect(statusEl.textContent).toBe('Saved');
    expect(statusEl.className).toBe('scratchpad-status saved');
  });

  it('debounces input saves and cleanup removes the listener', async () => {
    const { textarea, statusEl } = renderScratchpad('initial');
    const fetchImpl = vi.fn(async () => Response.json({ content: 'initial', version: 'v1' }));
    const clearTimeoutImpl = vi.fn();
    let pendingSave = null;
    const setTimeoutImpl = vi.fn((callback) => {
      pendingSave = callback;
      return 12;
    });
    const scratchpad = createScratchpadController({
      projectPath: '/proj',
      machineId: '',
      textarea,
      statusEl,
      fetchImpl,
      setTimeoutImpl,
      clearTimeoutImpl,
      saveDelayMs: 250,
    });

    scratchpad.adoptCurrentValue();
    const cleanup = scratchpad.bind();
    textarea.value = 'queued';
    textarea.dispatchEvent(new Event('input'));

    expect(statusEl.textContent).toBe('Saving…');
    expect(statusEl.className).toBe('scratchpad-status saving');
    expect(setTimeoutImpl).toHaveBeenCalledWith(expect.any(Function), 250);
    expect(fetchImpl).not.toHaveBeenCalled();

    await pendingSave();
    expect(JSON.parse(fetchImpl.mock.calls.at(-1)[1].body).content).toBe('queued');

    cleanup();
    textarea.value = 'ignored';
    textarea.dispatchEvent(new Event('input'));
    expect(setTimeoutImpl).toHaveBeenCalledTimes(1);
    expect(clearTimeoutImpl).toHaveBeenCalledWith(12);
  });

  it('reports load and save failures', async () => {
    const { textarea, statusEl } = renderScratchpad('initial');
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 500 })
      .mockResolvedValueOnce({ ok: false, status: 500 });
    const scratchpad = createScratchpadController({
      projectPath: '/proj',
      machineId: '',
      textarea,
      statusEl,
      fetchImpl,
    });

    await scratchpad.load();
    expect(statusEl.textContent).toBe('Load failed');
    expect(statusEl.className).toBe('scratchpad-status');

    textarea.value = 'changed';
    await scratchpad.save();
    expect(statusEl.textContent).toBe('Save failed');
    expect(statusEl.className).toBe('scratchpad-status');
  });

  it('applies remote content when clean and skips when dirty', () => {
    const { textarea, statusEl } = renderScratchpad('saved');
    const scratchpad = createScratchpadController({
      projectPath: '/proj',
      machineId: '',
      textarea,
      statusEl,
    });
    scratchpad.adoptCurrentValue();

    expect(scratchpad.applyRemote('from skill')).toBe(true);
    expect(textarea.value).toBe('from skill');

    textarea.value = 'local edit';
    expect(scratchpad.isDirty()).toBe(true);
    expect(scratchpad.applyRemote('ignored')).toBe(false);
    expect(textarea.value).toBe('local edit');
  });

  describe('typing while the notes load', () => {
    function setup(initial = '') {
      const textarea = document.createElement('textarea');
      textarea.value = initial;
      let answer;
      const fetchImpl = vi.fn((url, init) =>
        init?.method === 'POST'
          ? Promise.resolve(Response.json({}))
          : new Promise((resolve) => (answer = resolve)),
      );
      const controller = createScratchpadController({
        projectPath: '/repo',
        machineId: 'pirc',
        textarea,
        fetchImpl,
      });
      const saved = () =>
        fetchImpl.mock.calls
          .filter(([, init]) => init?.method === 'POST')
          .map(([url, init]) => [url, JSON.parse(init.body).content]);
      return {
        textarea,
        controller,
        fetchImpl,
        saved,
        answer: (content) => answer(Response.json({ content })),
      };
    }

    it('keeps what was typed and saves it, also after leaving', async () => {
      const { textarea, controller, saved, answer } = setup('notes');
      controller.adoptCurrentValue();
      const leave = controller.bind();
      const loading = controller.load();
      textarea.value = 'notes, and more';
      leave();
      answer('notes');
      await loading;
      expect(textarea.value).toBe('notes, and more');
      expect(saved()).toEqual([['/m/pirc/api/scratchpad', 'notes, and more']]);
    });

    it('takes a live event during the load for the notes, not for typing', async () => {
      const { textarea, controller, saved, answer, fetchImpl } = setup();
      const loading = controller.load();
      controller.applyRemote('saved by the previous session');
      answer('older');
      await vi.waitFor(() => expect(fetchImpl).toHaveBeenCalledTimes(2));
      answer('saved by the previous session');
      await loading;
      expect(textarea.value).toBe('saved by the previous session');
      controller.bind()();
      await controller.save();
      expect(saved()).toEqual([]);
    });

    it('after a failed load, loads again before saving what was typed', async () => {
      const textarea = document.createElement('textarea');
      const calls = [];
      let up = false;
      const fetchImpl = vi.fn(async (url, init) => {
        if (init?.method === 'POST') calls.push(JSON.parse(init.body).content);
        return up ? Response.json({ content: 'precious' }) : new Response('', { status: 502 });
      });
      const controller = createScratchpadController({
        projectPath: '/repo',
        machineId: '',
        textarea,
        fetchImpl,
        setTimeoutImpl: (callback) => callback(),
      });
      const leave = controller.bind();
      await controller.load();
      up = true;
      textarea.value = 'x';
      textarea.dispatchEvent(new Event('input'));
      await vi.waitFor(() => expect(calls).toEqual(['precious\nx']));
      leave();
    });

    it('saves nothing to another computer that took over the id', async () => {
      let current = true;
      const textarea = document.createElement('textarea');
      const fetchImpl = vi.fn(async () => Response.json({ content: '' }));
      const controller = createScratchpadController({
        projectPath: '/repo',
        machineId: 'pirc',
        textarea,
        fetchImpl,
        isCurrent: () => current,
      });
      controller.adoptCurrentValue();
      const leave = controller.bind();
      textarea.value = 'for the old computer';
      current = false;
      leave();
      await controller.save();
      expect(fetchImpl).not.toHaveBeenCalled();
    });

    it('does not replace notes that were never shown', async () => {
      const { textarea, controller, saved, answer } = setup();
      const loading = controller.load();
      textarea.value = 'typed first';
      answer('older notes');
      await loading;
      expect(textarea.value).toBe('older notes\ntyped first');
      expect(saved()).toEqual([['/m/pirc/api/scratchpad', 'older notes\ntyped first']]);
    });
  });

  // A small server, whose replies and live events the test lets through.
  describe('one page after another', () => {
    let stored;
    let waiting;
    const settle = async () => {
      for (let i = 0; i < 20; i += 1) await Promise.resolve();
    };
    const fetchImpl = (url, init) =>
      new Promise((resolve) => {
        waiting.push(() => {
          if (init?.body) stored = JSON.parse(init.body).content;
          const content = stored;
          resolve({ ok: true, json: async () => ({ content }) });
        });
      });
    const answerNext = async () => {
      waiting.shift()();
      await settle();
    };
    const answerAll = async () => {
      while (waiting.length) await answerNext();
    };
    const openPage = () => {
      const textarea = document.createElement('textarea');
      const controller = createScratchpadController({
        projectPath: '/one-after-another',
        machineId: '',
        textarea,
        fetchImpl,
      });
      const leave = controller.bind();
      void controller.load();
      const type = (text) => {
        textarea.value += text;
        textarea.dispatchEvent(new Event('input'));
      };
      return { controller, leave, textarea, type };
    };

    beforeEach(() => {
      stored = 'old';
      waiting = [];
    });

    it('keeps text typed on a page that was left before its notes had loaded', async () => {
      const first = openPage();
      await settle();
      first.type('one');
      first.leave();
      const second = openPage();
      await settle();
      // Both requests are answered in the worst order: the next page's first.
      if (waiting.length > 1) waiting.reverse();
      await answerNext();
      second.type(' two');
      await settle();
      await answerAll();
      expect(stored).toContain('old');
      expect(stored).toContain('one');
      expect(stored).toContain('two');
      expect(stored.match(/one/g)).toHaveLength(1);
    });

    it('a load that hangs does not hold up the next page when nothing was typed', async () => {
      const first = openPage();
      await settle();
      first.leave();
      const second = openPage();
      await settle();
      expect(waiting).toHaveLength(2);
      waiting.pop()();
      await settle();
      expect(second.textarea.value).toBe('old');
    });

    describe('when loading the notes again fails', () => {
      const setup = async () => {
        const requests = [];
        const textarea = document.createElement('textarea');
        const controller = createScratchpadController({
          projectPath: '/fails-again',
          machineId: '',
          textarea,
          fetchImpl: (url, init) =>
            new Promise((resolve) => {
              requests.push({
                saved: init?.body && JSON.parse(init.body).content,
                answer: (content) => resolve(Response.json({ content })),
                fail: () => resolve(new Response('', { status: 502 })),
              });
            }),
          setTimeoutImpl: (callback) => callback(),
        });
        textarea.value = 'notes';
        controller.adoptCurrentValue();
        const leave = controller.bind();
        void controller.load();
        await vi.waitFor(() => expect(requests).toHaveLength(1));
        return { requests, textarea, controller, leave };
      };

      it.each(['staying', 'leaving'])('saves what was typed meanwhile, %s', async (then) => {
        const { requests, textarea, leave } = await setup();
        textarea.value = 'notes, and more';
        if (then === 'staying') textarea.dispatchEvent(new Event('input'));
        else leave();
        requests[0].fail();
        // Looks again before it saves, because this server compares no versions.
        await vi.waitFor(() => expect(requests).toHaveLength(2));
        expect(requests[1].saved).toBeUndefined();
        requests[1].answer('notes');
        await vi.waitFor(() => expect(requests).toHaveLength(3));
        expect(requests[2].saved).toBe('notes, and more');
        requests[2].answer('notes, and more');
        await settle();
        if (then === 'staying') leave();
      });

      it('shows a live event that came meanwhile', async () => {
        const { requests, textarea, controller, leave } = await setup();
        controller.applyRemote('changed elsewhere');
        requests[0].fail();
        await vi.waitFor(() => expect(textarea.value).toBe('changed elsewhere'));
        leave();
        await settle();
        expect(requests).toHaveLength(1);
      });

      it('shows it also when only the check after it fails', async () => {
        const { requests, textarea, controller, leave } = await setup();
        controller.applyRemote('changed elsewhere');
        requests[0].answer('notes');
        await vi.waitFor(() => expect(requests).toHaveLength(2));
        requests[1].fail();
        await vi.waitFor(() => expect(textarea.value).toBe('changed elsewhere'));
        leave();
      });
    });

    it('does not repeat notes that a live event showed after a failed load', async () => {
      const textarea = document.createElement('textarea');
      let up = false;
      const flaky = async (url, init) => {
        if (!up) return new Response('', { status: 502 });
        if (init?.body) stored = JSON.parse(init.body).content;
        return Response.json({ content: stored });
      };
      const controller = createScratchpadController({
        projectPath: '/one-after-another',
        machineId: '',
        textarea,
        fetchImpl: flaky,
        setTimeoutImpl: (callback) => callback(),
      });
      const leave = controller.bind();
      await controller.load();
      up = true;
      controller.applyRemote('old');
      textarea.value += ' new';
      textarea.dispatchEvent(new Event('input'));
      leave();
      await vi.waitFor(() => expect(stored).toBe('old new'));
      await settle();
      expect(stored).toBe('old new');
    });

    it('does not take a late live event for newer than the server', async () => {
      stored = 'one two';
      const page = openPage();
      await settle();
      page.controller.applyRemote('one');
      await answerAll();
      expect(page.textarea.value).toBe('one two');
      page.type(' three');
      page.leave();
      await settle();
      await answerAll();
      expect(stored).toBe('one two three');
    });
  });

  describe('a request that never answers', () => {
    let stored;
    let requests;
    let project = 0;
    const settle = () => vi.advanceTimersByTimeAsync(0);
    const seconds = (n) => vi.advanceTimersByTimeAsync(n * 1000);
    const posts = () => requests.filter(({ body }) => body).map(({ body }) => body.content);

    // Answers at once, unless `hang` says so. Like fetch, it gives up on the signal.
    let hang;
    let offline;
    const fetchImpl = (url, { body, signal } = {}) => {
      const request = { url, body: body && JSON.parse(body) };
      requests.push(request);
      if (offline) return Promise.reject(new TypeError('offline'));
      if (!hang(request)) {
        if (request.body) stored = request.body.content;
        return Promise.resolve(Response.json({ content: stored }));
      }
      return new Promise((resolve, reject) => {
        signal?.addEventListener('abort', () => reject(signal.reason));
      });
    };
    const openPage = (options) => {
      const textarea = document.createElement('textarea');
      const statusEl = document.createElement('span');
      const controller = createScratchpadController({
        projectPath: `/hangs-${project}`,
        machineId: '',
        textarea,
        statusEl,
        fetchImpl,
        ...options,
      });
      const leave = controller.bind();
      void controller.load();
      const type = (text) => {
        textarea.value += text;
        textarea.dispatchEvent(new Event('input'));
      };
      return { controller, leave, textarea, statusEl, type };
    };

    beforeEach(() => {
      vi.useFakeTimers();
      project += 1;
      stored = 'old';
      requests = [];
      hang = () => false;
      offline = false;
    });
    afterEach(() => vi.useRealTimers());

    it('sends newer text that waits as soon as a save that hangs is given up', async () => {
      const page = openPage();
      await settle();
      hang = ({ body }) => !!body;
      page.type(' one');
      await seconds(1);
      page.type(' two');
      await seconds(5);
      expect(posts()).toEqual(['old one']);
      hang = () => false;
      await seconds(15);
      expect(posts()).toEqual(['old one', 'old one two']);
      expect(stored).toBe('old one two');
      expect(page.statusEl.textContent).toBe('Saved');
      page.leave();
    });

    it('tries a save that hung again by itself, without a key press', async () => {
      const page = openPage();
      await settle();
      hang = ({ body }) => !!body;
      page.type(' one');
      await seconds(22);
      expect(page.statusEl.textContent).toBe('Save failed');
      expect(page.textarea.value).toBe('old one');
      hang = () => false;
      await seconds(10);
      expect(stored).toBe('old one');
      expect(page.statusEl.textContent).toBe('Saved');
      page.leave();
    });

    // This server has no versions, as older ones.
    it('looks before it tries again, and keeps a change made elsewhere', async () => {
      const page = openPage();
      await settle();
      hang = ({ body }) => !!body;
      page.type(' one');
      await seconds(22);
      hang = () => false;
      stored = 'changed elsewhere';
      page.controller.applyRemote(stored);
      await seconds(60);
      expect(stored).toContain('changed elsewhere');
      expect(stored).toContain('old one');
      expect(page.textarea.value).toBe(stored);
      page.leave();
    });

    it('does so also when a load had failed before that save', async () => {
      const page = openPage();
      await settle();
      hang = () => true;
      void page.controller.load();
      await seconds(21);
      expect(page.statusEl.textContent).toBe('Load failed');
      offline = true;
      page.type(' one');
      await seconds(2);
      expect(page.statusEl.textContent).toBe('Save failed');
      offline = false;
      hang = () => false;
      stored = 'changed elsewhere';
      await seconds(60);
      expect(stored).toContain('changed elsewhere');
      expect(stored).toContain('old one');
      page.leave();
    });

    it('a retried load saves nothing when nobody typed', async () => {
      hang = () => true;
      const page = openPage();
      await seconds(21);
      hang = () => false;
      await seconds(60);
      expect(page.textarea.value).toBe('old');
      expect(posts()).toEqual([]);
      page.leave();
    });

    it('loads again after a load that hangs, and only then says "Saved"', async () => {
      hang = () => true;
      const page = openPage();
      await seconds(5);
      expect(page.statusEl.textContent).toBe('Loading…');
      page.type('typed');
      await seconds(16);
      expect(page.statusEl.textContent).toBe('Load failed');
      hang = () => false;
      await seconds(10);
      expect(page.textarea.value).toBe('old\ntyped');
      expect(stored).toBe('old\ntyped');
      expect(page.statusEl.textContent).toBe('Saved');
      page.leave();
    });

    it('the next page gets the full text when the first of two saves hangs', async () => {
      const first = openPage();
      await settle();
      hang = ({ body }) => body?.content === 'old one';
      first.type(' one');
      await seconds(1.5);
      first.type(' two');
      await seconds(3);
      first.leave();
      const second = openPage();
      await seconds(5);
      expect(second.statusEl.textContent).toBe('Loading…');
      await seconds(15);
      expect(second.textarea.value).toBe('old one two');
      expect(stored).toBe('old one two');
      expect(second.statusEl.textContent).toBe('Saved');
      expect(posts()).toEqual(['old one', 'old one two']);
    });

    it('sends what leaving queued, and nothing after that', async () => {
      const page = openPage();
      await settle();
      hang = ({ body }) => !!body;
      page.type(' one');
      await seconds(2);
      page.leave();
      await seconds(120);
      expect(posts()).toEqual(['old one', 'old one']);
    });
  });
});

it('does not go on loading notes for a page that is gone', async () => {
  vi.useFakeTimers();
  try {
    const fetchImpl = vi.fn(async () => new Response('', { status: 502 }));
    const open = (projectPath) => {
      const textarea = document.createElement('textarea');
      const controller = createScratchpadController({
        projectPath,
        machineId: '',
        textarea,
        fetchImpl,
      });
      return { textarea, controller, leave: controller.bind() };
    };
    // Left while the next try is waiting.
    const waiting = open('/waiting');
    await waiting.controller.load();
    waiting.leave();
    // Left while the load that will fail is under way, with something typed.
    const underWay = open('/under-way');
    const loading = underWay.controller.load();
    underWay.textarea.value = 'typed';
    underWay.leave();
    await loading;
    const calls = fetchImpl.mock.calls.length;
    await vi.advanceTimersByTimeAsync(60_000);
    expect(fetchImpl).toHaveBeenCalledTimes(calls);
  } finally {
    vi.useRealTimers();
  }
});

// The server compares versions, as scratchpad.go does.
describe('notes that change here and elsewhere at the same time', () => {
  let stored;
  let pages;
  let project = 0;
  let fails;
  let conflicts;
  const versionOf = (text) => `v:${text}`;
  const seconds = (n) => vi.advanceTimersByTimeAsync(n * 1000);
  const sentBody = (init) => (init?.body ? JSON.parse(init.body) : undefined);

  const fetchImpl = async (url, init) => {
    const body = sentBody(init);
    const failure = fails(body);
    if (failure === 'before') throw new TypeError('offline');
    const isRefused = !!body && body.version !== undefined && body.version !== versionOf(stored);
    if (body && !isRefused) {
      stored = body.content;
      for (const page of pages) page.controller.applyRemote(stored, versionOf(stored));
    }
    if (failure === 'answer') throw new TypeError('connection reset');
    const reply = { content: stored, version: versionOf(stored) };
    return isRefused
      ? Response.json({ ...reply, code: 'scratchpad_changed' }, { status: 409 })
      : Response.json(reply);
  };
  const changeElsewhere = (text) => {
    stored = text;
    for (const page of pages) page.controller.applyRemote(stored, versionOf(stored));
  };
  const openPage = async () => {
    const textarea = document.createElement('textarea');
    document.body.append(textarea);
    const statusEl = document.createElement('span');
    const controller = createScratchpadController({
      projectPath: `/both-${project}`,
      machineId: '',
      textarea,
      statusEl,
      fetchImpl,
      onTextChange: (text) => (conflicts = hasMarks(text)),
    });
    const page = { controller, textarea, statusEl };
    page.setText = (text) => {
      textarea.value = text;
      textarea.dispatchEvent(new Event('input'));
    };
    const unbind = controller.bind();
    pages.push(page);
    page.close = () => {
      pages = pages.filter((each) => each !== page);
      unbind();
    };
    void controller.load();
    await seconds(0);
    return page;
  };

  beforeEach(() => {
    vi.useFakeTimers();
    project += 1;
    stored = 'milk\nbread\neggs';
    pages = [];
    fails = () => '';
    conflicts = false;
  });
  afterEach(async () => {
    for (const page of pages) page.close();
    await seconds(0);
    vi.useRealTimers();
  });

  it('merges changes of different lines, and leaves the cursor in its word', async () => {
    const page = await openPage();
    page.textarea.focus();
    page.setText('milk\nbread\neggs, 12 of them');
    const cursor = page.textarea.value.indexOf('12');
    page.textarea.setSelectionRange(cursor, cursor);
    changeElsewhere('tea\nmilk, 2 bottles\nbread\neggs');
    await seconds(2);
    expect(stored).toBe('tea\nmilk, 2 bottles\nbread\neggs, 12 of them');
    expect(page.textarea.value).toBe(stored);
    expect(page.textarea.value.slice(page.textarea.selectionStart)).toBe('12 of them');
    expect(conflicts).toBe(false);
  });

  it('keeps both versions of a line that both changed, and says so until the marks are gone', async () => {
    const page = await openPage();
    page.setText('milk\nrye bread\neggs');
    changeElsewhere('milk\nwhite bread\neggs');
    await seconds(2);
    expect(stored).toContain('rye bread');
    expect(stored).toContain('white bread');
    expect(page.textarea.value).toBe(stored);
    expect(conflicts).toBe(true);
    page.setText('milk\nrye bread\neggs');
    expect(conflicts).toBe(false);
  });

  it('two windows that both type keep both texts', async () => {
    const [one, two] = [await openPage(), await openPage()];
    one.setText('milk\nbread\neggs\nfrom one');
    two.setText('from two\nmilk\nbread\neggs');
    await seconds(3);
    expect(stored).toBe('from two\nmilk\nbread\neggs\nfrom one');
    expect([one.textarea.value, two.textarea.value]).toEqual([stored, stored]);
  });

  it('saves after being offline, with what changed meanwhile', async () => {
    const page = await openPage();
    fails = () => 'before';
    page.setText('milk\nbread\neggs\noffline');
    await seconds(2);
    expect(page.statusEl.textContent).toBe('Save failed');
    stored = 'changed\nmilk\nbread\neggs';
    fails = () => '';
    window.dispatchEvent(new Event('online'));
    await seconds(0);
    expect(stored).toBe('changed\nmilk\nbread\neggs\noffline');
  });

  it('text typed after a save whose answer got lost is there once', async () => {
    const page = await openPage();
    fails = (body) => (body ? 'answer' : '');
    page.setText('milk\nbread\neggs and');
    await seconds(1);
    expect(stored).toBe('milk\nbread\neggs and');
    page.setText('milk\nbread\neggs and ham');
    fails = () => '';
    changeElsewhere('tea\nmilk\nbread\neggs and');
    await seconds(15);
    expect(stored).toBe('tea\nmilk\nbread\neggs and ham');
    expect(conflicts).toBe(false);
  });

  it('brings back text of a page that was closed before it could save', async () => {
    const page = await openPage();
    fails = () => 'before';
    page.setText('milk\nbread\neggs\nunsaved');
    window.dispatchEvent(new Event('pagehide'));
    page.close();
    await seconds(0);
    fails = () => '';
    stored = 'changed\nmilk\nbread\neggs';
    const next = await openPage();
    await seconds(2);
    expect(next.textarea.value).toBe('changed\nmilk\nbread\neggs\nunsaved');
    expect(stored).toBe(next.textarea.value);
    expect(Object.keys(localStorage)).toEqual([]);
  });

  it('leaves the unsaved text of a window that is still open to that window', async () => {
    const held = [];
    vi.stubGlobal('navigator', {
      locks: {
        request: async (name, use) => {
          held.push({ name });
          await use();
          held.splice(
            held.findIndex((lock) => lock.name === name),
            1,
          );
        },
        query: async () => ({ held: [...held] }),
      },
    });
    const first = await openPage();
    fails = () => 'before';
    first.setText('milk\nbread\neggs\nstill typing');
    await seconds(2);
    fails = () => '';
    const second = await openPage();
    expect(second.textarea.value).toBe('milk\nbread\neggs');
    first.setText('milk\nbread\neggs\nstill typing this');
    await seconds(12);
    expect(stored).toBe('milk\nbread\neggs\nstill typing this');
    expect(second.textarea.value).toBe(stored);
    vi.unstubAllGlobals();
  });

  describe('a change that the user takes back', () => {
    const START = 'milk\nbread\neggs';
    const changes = [
      ['clearing the notes', ''],
      ['deleting a line', 'milk\neggs'],
      ['adding a line', `${START}\nregretted`],
    ];
    const reopen = async (page) => {
      page.close();
      await seconds(0);
      const next = await openPage();
      await seconds(2);
      return next;
    };

    it.each(changes)('stays taken back after a save that failed: %s', async (_, changed) => {
      const page = await openPage();
      fails = () => 'before';
      page.setText(changed);
      await seconds(2);
      page.setText(START);
      fails = () => '';
      await seconds(12);
      expect(page.statusEl.textContent).toBe('Saved');
      expect(Object.keys(localStorage)).toEqual([]);
      const next = await reopen(page);
      expect([next.textarea.value, stored]).toEqual([START, START]);
    });

    it.each(changes)('also when the browser is killed right after: %s', async (_, changed) => {
      const page = await openPage();
      fails = () => 'before';
      page.setText(changed);
      await seconds(2);
      page.setText(START);
      // No pagehide, and no timer runs any more.
      const kept = { ...localStorage };
      page.close();
      await seconds(0);
      localStorage.clear();
      for (const [key, value] of Object.entries(kept)) localStorage.setItem(key, value);
      fails = () => '';
      const next = await openPage();
      await seconds(2);
      expect([next.textarea.value, stored]).toEqual([START, START]);
    });

    it.each(changes)(
      'is saved when the first save arrived without an answer: %s',
      async (_, changed) => {
        const page = await openPage();
        fails = (body) => (body ? 'answer' : '');
        page.setText(changed);
        await seconds(1);
        expect(stored).toBe(changed);
        // The connection is gone now, so a second save does not arrive.
        fails = () => 'before';
        page.setText(`${changed}\nmore`);
        await seconds(2);
        page.setText(START);
        await seconds(2);
        fails = () => '';
        await seconds(12);
        expect([page.textarea.value, stored]).toEqual([START, START]);
      },
    );

    it.each(changes)(
      'is saved by the next page when this one closes at once: %s',
      async (_, changed) => {
        const page = await openPage();
        fails = (body) => (body ? 'answer' : 'before');
        page.setText(changed);
        await seconds(1);
        page.setText(START);
        fails = () => 'before';
        page.close();
        await seconds(0);
        fails = () => '';
        const next = await openPage();
        await seconds(2);
        expect([next.textarea.value, stored]).toEqual([START, START]);
      },
    );

    it('and was in the draft of an earlier page', async () => {
      const first = await openPage();
      fails = () => 'before';
      first.setText('milk\neggs');
      await seconds(2);
      first.close();
      await seconds(0);
      // The next page takes the draft over, but cannot save either.
      fails = (body) => (body ? 'before' : '');
      const second = await openPage();
      expect(second.textarea.value).toBe('milk\neggs');
      second.setText(`${START}\nham`);
      await seconds(2);
      fails = () => '';
      const third = await reopen(second);
      expect(stored).toBe(`${START}\nham`);
      expect(third.textarea.value).toBe(stored);
    });
  });

  it.each([
    ['all deleted, then the first line typed again', ['', 'milk']],
    ['a line changed, then the others', ['milk\nX\neggs', 'Y\nbread\nZ']],
  ])('saves just what was typed offline when nobody else wrote: %s', async (_, steps) => {
    const page = await openPage();
    fails = () => 'before';
    for (const text of steps) {
      page.setText(text);
      await seconds(2);
    }
    fails = () => '';
    await seconds(12);
    expect([page.textarea.value, stored]).toEqual([steps.at(-1), steps.at(-1)]);
  });

  it('changes nothing while an input method composes a word', async () => {
    const page = await openPage();
    page.textarea.dispatchEvent(new Event('compositionstart'));
    page.setText('milk\nbread\neggs\nか');
    changeElsewhere('tea\nmilk\nbread\neggs');
    await seconds(12);
    expect(page.textarea.value).toBe('milk\nbread\neggs\nか');
    page.setText('milk\nbread\neggs\n蚊');
    page.textarea.dispatchEvent(new Event('compositionend'));
    await seconds(2);
    expect(stored).toBe('tea\nmilk\nbread\neggs\n蚊');
  });

  it('shows any other text exactly, also with the cursor in the notes', async () => {
    const page = await openPage();
    page.textarea.focus();
    let seed = 7;
    const random = (n) => (seed = (seed * 48271) % 2147483647) % n;
    for (let round = 0; round < 300; round++) {
      const lines = Array.from({ length: random(6) }, () => ['', 'a', 'b', 'c'][random(4)]);
      page.textarea.setSelectionRange(0, random(3));
      changeElsewhere(lines.join('\n'));
      await seconds(0);
      expect(page.textarea.value).toBe(stored);
    }
  });
});
