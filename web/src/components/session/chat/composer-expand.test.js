import { describe, expect, it, vi } from 'vitest';
import { setupComposerExpansion } from './composer-expand.js';

function createParts() {
  const shell = document.createElement('div');
  const expandButton = document.createElement('button');
  const textarea = document.createElement('textarea');
  textarea.focus = vi.fn();
  return { shell, expandButton, textarea };
}

function createStorage(entries = []) {
  const values = new Map(entries);
  return {
    getItem: (key) => (values.has(key) ? values.get(key) : null),
    setItem: (key, value) => values.set(key, String(value)),
    values,
  };
}

describe('setupComposerExpansion', () => {
  it('restores expanded state from session-scoped storage', () => {
    const parts = createParts();
    const storage = createStorage([['pi-chat:composer-expanded:abc', '1']]);

    setupComposerExpansion({ sessionId: 'abc', machineId: '', ...parts, storage });

    expect(parts.shell.classList.contains('expanded')).toBe(true);
    expect(parts.expandButton.getAttribute('aria-pressed')).toBe('true');
    expect(parts.expandButton.getAttribute('aria-label')).toBe('Collapse composer');
  });

  it('isolates expansion for the same session ID on different machines', () => {
    const storage = createStorage([['pi-chat:composer-expanded:abc', '1']]);
    window.history.replaceState({}, '', '/m/pirc/session?id=abc');
    try {
      const pirc = createParts();
      setupComposerExpansion({ sessionId: 'abc', machineId: 'pirc', ...pirc, storage });
      expect(pirc.shell.classList.contains('expanded')).toBe(false);
      pirc.expandButton.click();

      window.history.replaceState({}, '', '/m/work/session?id=abc');
      const work = createParts();
      setupComposerExpansion({ sessionId: 'abc', machineId: 'work', ...work, storage });
      expect(work.shell.classList.contains('expanded')).toBe(false);

      window.history.replaceState({}, '', '/m/pirc/session?id=abc');
      const reopened = createParts();
      setupComposerExpansion({ sessionId: 'abc', machineId: 'pirc', ...reopened, storage });
      expect(reopened.shell.classList.contains('expanded')).toBe(true);
      expect(storage.values.get('pi-chat:composer-expanded:abc')).toBe('1');
    } finally {
      window.history.replaceState({}, '', '/');
    }
  });

  it('toggles and persists state on click', () => {
    const parts = createParts();
    const storage = createStorage();
    const onHeightChange = vi.fn();

    setupComposerExpansion({ sessionId: 'abc', machineId: '', ...parts, storage, onHeightChange });
    parts.expandButton.click();

    expect(parts.shell.classList.contains('expanded')).toBe(true);
    expect(storage.values.get('pi-chat:composer-expanded:abc')).toBe('1');
    expect(parts.textarea.focus).toHaveBeenCalled();
    expect(onHeightChange).toHaveBeenCalled();

    parts.expandButton.click();
    expect(parts.shell.classList.contains('expanded')).toBe(false);
    expect(storage.values.get('pi-chat:composer-expanded:abc')).toBe('0');
  });
});
