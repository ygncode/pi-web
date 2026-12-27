import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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
    const fetchImpl = vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) });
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

    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(fetchImpl).toHaveBeenCalledWith('/api/scratchpad', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ project: '/proj', content: 'changed' }),
      signal: expect.any(AbortSignal),
    });
    expect(statusEl.textContent).toBe('Saved');
    expect(statusEl.className).toBe('scratchpad-status saved');
  });

  it('debounces input saves and cleanup removes the listener', async () => {
    const { textarea, statusEl } = renderScratchpad('initial');
    const fetchImpl = vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) });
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
    expect(fetchImpl).toHaveBeenCalledTimes(1);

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
        await vi.waitFor(() => expect(requests).toHaveLength(2));
        expect(requests[1].saved).toBe('notes, and more');
        requests[1].answer('notes, and more');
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

    it.each(['the next key press', 'leaving'])(
      'keeps text unsaved after a save that hangs, and sends it with %s',
      async (then) => {
        const page = openPage();
        await settle();
        hang = ({ body }) => !!body;
        page.type(' one');
        await seconds(22);
        expect(page.statusEl.textContent).toBe('Save failed');
        expect(page.textarea.value).toBe('old one');
        hang = () => false;
        await seconds(60);
        expect(posts()).toEqual(['old one']);
        if (then === 'leaving') page.leave();
        else page.type('!');
        await seconds(1);
        expect(stored).toBe(then === 'leaving' ? 'old one' : 'old one!');
        if (then !== 'leaving') page.leave();
      },
    );

    it('does not replace a change made elsewhere after a failed save', async () => {
      const page = openPage();
      await settle();
      hang = ({ body }) => !!body;
      page.type(' one');
      await seconds(22);
      hang = () => false;
      stored = 'changed elsewhere';
      page.controller.applyRemote(stored);
      const sent = requests.length;
      await seconds(60);
      expect(requests).toHaveLength(sent);
      expect(stored).toBe('changed elsewhere');
    });

    it('nor does the retry of a load that had failed before that save', async () => {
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
      expect(posts()).toEqual(['old one']);
      expect(stored).toBe('changed elsewhere');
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
