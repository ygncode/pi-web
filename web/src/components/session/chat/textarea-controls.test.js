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
