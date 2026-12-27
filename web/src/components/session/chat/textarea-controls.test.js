import { describe, expect, it, vi } from 'vitest';
import { setupTextareaControls } from './textarea-controls.js';

function createParts() {
  const textarea = document.createElement('textarea');
  const shell = document.createElement('div');
  const form = document.createElement('form');
  form.requestSubmit = vi.fn();
  Object.defineProperty(textarea, 'scrollHeight', { configurable: true, value: 120 });
  return { textarea, shell, form };
}

describe('setupTextareaControls', () => {
  it('auto-resizes and updates send state on input', () => {
    const parts = createParts();
    const updateSendEnabled = vi.fn();
    const updateComposerHeight = vi.fn();
    setupTextareaControls({
      ...parts,
      updateSendEnabled,
      updateComposerHeight,
      windowImpl: {
        getComputedStyle: () => ({ maxHeight: '200px', minHeight: '48px' }),
      },
    });

    parts.textarea.dispatchEvent(new Event('input'));

    expect(parts.textarea.style.height).toBe('120px');
    expect(updateSendEnabled).toHaveBeenCalled();
    expect(updateComposerHeight).toHaveBeenCalled();
  });

  it('submits on desktop Enter but not mobile Enter', () => {
    const desktop = createParts();
    setupTextareaControls({ ...desktop, isMobileTextInputMode: () => false });
    const enter = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    desktop.textarea.dispatchEvent(enter);
    expect(desktop.form.requestSubmit).toHaveBeenCalled();
    expect(enter.defaultPrevented).toBe(true);

    const mobile = createParts();
    setupTextareaControls({ ...mobile, isMobileTextInputMode: () => true });
    const mobileEnter = new KeyboardEvent('keydown', {
      key: 'Enter',
      bubbles: true,
      cancelable: true,
    });
    mobile.textarea.dispatchEvent(mobileEnter);
    expect(mobile.form.requestSubmit).not.toHaveBeenCalled();
    expect(mobileEnter.defaultPrevented).toBe(false);
  });

  it('steers on Ctrl+Enter and Cmd+Enter instead of submitting', () => {
    const parts = createParts();
    const steerDraft = vi.fn();
    setupTextareaControls({ ...parts, steerDraft });
    for (const modifier of ['ctrlKey', 'metaKey']) {
      const event = new KeyboardEvent('keydown', {
        key: 'Enter',
        [modifier]: true,
        bubbles: true,
        cancelable: true,
      });
      parts.textarea.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(true);
    }
    expect(steerDraft).toHaveBeenCalledTimes(2);
    expect(parts.form.requestSubmit).not.toHaveBeenCalled();
  });

  describe('a held Enter', () => {
    function setup({ touch = false, slash = null } = {}) {
      const parts = createParts();
      const steerDraft = vi.fn();
      setupTextareaControls({
        ...parts,
        steerDraft,
        isMobileTextInputMode: () => touch,
        getSlashSelector: () => slash,
      });
      // Reports whether the browser would go on to insert a newline.
      const enter = (init = {}) =>
        parts.textarea.dispatchEvent(
          new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true, ...init }),
        );
      return { ...parts, steerDraft, enter };
    }

    it.each([
      ['desktop', {}],
      ['touch', { touch: true }],
      ['desktop with Shift', { init: { shiftKey: true } }],
    ])('does nothing when it was pressed elsewhere (%s)', (_name, { touch, init }) => {
      const { enter, form } = setup({ touch });
      expect(enter({ repeat: true, ...init })).toBe(false);
      expect(form.requestSubmit).not.toHaveBeenCalled();
    });

    it('sends once, and the next press sends again', () => {
      const { enter, form } = setup();
      enter();
      enter({ repeat: true });
      expect(form.requestSubmit).toHaveBeenCalledTimes(1);
      enter();
      expect(form.requestSubmit).toHaveBeenCalledTimes(2);
    });

    it.each([
      ['desktop', false],
      ['touch device with a keyboard', true],
    ])('steers once with Ctrl or Cmd (%s)', (_name, touch) => {
      const { enter, steerDraft } = setup({ touch });
      enter({ ctrlKey: true });
      enter({ ctrlKey: true, repeat: true });
      enter({ metaKey: true, repeat: true });
      expect(steerDraft).toHaveBeenCalledTimes(1);
    });

    it.each([
      ['Shift+Enter', {}, { shiftKey: true }],
      ['Enter on touch devices', { touch: true }, {}],
    ])('keeps repeating newlines begun here: %s', (_name, options, init) => {
      const { enter, form } = setup(options);
      expect(enter(init)).toBe(true);
      expect(enter({ ...init, repeat: true })).toBe(true);
      expect(form.requestSubmit).not.toHaveBeenCalled();
    });

    it('does not send when Shift is let go first', () => {
      const { enter, form } = setup();
      enter({ shiftKey: true });
      expect(enter({ repeat: true })).toBe(false);
      expect(form.requestSubmit).not.toHaveBeenCalled();
    });

    it.each([
      ['blur', () => new FocusEvent('blur')],
      ['keyup', () => new KeyboardEvent('keyup', { key: 'Enter' })],
    ])('forgets an earlier newline on %s', (_name, createEvent) => {
      const { enter, textarea } = setup({ touch: true });
      enter();
      textarea.dispatchEvent(createEvent());
      expect(enter({ repeat: true })).toBe(false);
    });

    it('is left to the IME while composing', () => {
      const { enter, form } = setup();
      expect(enter({ isComposing: true })).toBe(true);
      expect(enter({ isComposing: true, repeat: true })).toBe(true);
      expect(form.requestSubmit).not.toHaveBeenCalled();
    });

    it('that picked a palette item adds no newline on touch devices', () => {
      const slash = { handleKeydown: vi.fn(() => true) };
      const { enter } = setup({ touch: true, slash });
      enter();
      expect(enter({ repeat: true })).toBe(false);
      expect(slash.handleKeydown).toHaveBeenCalledTimes(1);
    });
  });

  it('delegates palette keys before submit handling', () => {
    const parts = createParts();
    const slash = { handleKeydown: vi.fn(() => true) };
    setupTextareaControls({ ...parts, getSlashSelector: () => slash });

    parts.textarea.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }),
    );

    expect(slash.handleKeydown).toHaveBeenCalled();
    expect(parts.form.requestSubmit).not.toHaveBeenCalled();
  });

  it('Ctrl+L runs the compact shortcut and nothing else', () => {
    const parts = createParts();
    const model = { open: vi.fn() };
    const compactShortcut = vi.fn();
    setupTextareaControls({ ...parts, getModelSelector: () => model, compactShortcut });
    const press = (init) => {
      const event = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init });
      parts.textarea.dispatchEvent(event);
      return event;
    };

    const ctrlL = press({ key: 'l', ctrlKey: true });
    expect(compactShortcut).toHaveBeenCalledTimes(1);
    expect(ctrlL.defaultPrevented).toBe(true); // not the browser's address bar
    expect(model.open).not.toHaveBeenCalled();
    expect(parts.form.requestSubmit).not.toHaveBeenCalled();

    // ⌘L is left to the browser.
    const cmdL = press({ key: 'l', metaKey: true });
    expect(cmdL.defaultPrevented).toBe(false);
    expect(compactShortcut).toHaveBeenCalledTimes(1);

    const ctrlI = press({ key: 'i', ctrlKey: true });
    expect(model.open).toHaveBeenCalledTimes(1);
    expect(ctrlI.defaultPrevented).toBe(true);
    expect(compactShortcut).toHaveBeenCalledTimes(1);
  });

  it('handles thinking and model shortcuts', () => {
    const parts = createParts();
    const thinking = { cycle: vi.fn() };
    const model = { open: vi.fn() };
    setupTextareaControls({
      ...parts,
      getThinkingSelector: () => thinking,
      getModelSelector: () => model,
    });

    const tab = new KeyboardEvent('keydown', {
      key: 'Tab',
      shiftKey: true,
      bubbles: true,
      cancelable: true,
    });
    parts.textarea.dispatchEvent(tab);
    expect(thinking.cycle).toHaveBeenCalled();
    expect(tab.defaultPrevented).toBe(true);

    const ctrlI = new KeyboardEvent('keydown', {
      key: 'i',
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    });
    parts.textarea.dispatchEvent(ctrlI);
    expect(model.open).toHaveBeenCalled();
    expect(ctrlI.defaultPrevented).toBe(true);
  });
});
