import { afterEach, describe, expect, it, vi } from 'vitest';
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
    expect(fetchImpl).toHaveBeenCalledWith('/api/scratchpad?project=%2Fproj%20a');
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
      const { textarea, controller, saved, answer } = setup();
      const loading = controller.load();
      controller.applyRemote('saved by the previous session');
      answer('older');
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
});
