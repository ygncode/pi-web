import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import { tick } from 'svelte';
import { confirmRequest, settleConfirm } from '../../shared/confirm-dialog.svelte.js';
import { SHORTCUTS_KEY, applyShortcutSetting } from '../../shared/keybindings.js';
import { pirc, resetMachines, setMachines } from '../machines/machines.test-helpers.js';
import ShortcutsSettings from './ShortcutsSettings.svelte';

const onSave = vi.fn((_key, value) => applyShortcutSetting(value));
const row = (id) => document.querySelector(`[data-shortcut="${id}"]`);
const keys = (id) => row(id).querySelector('.settings-shortcut-keys');
const shown = (id) => keys(id).textContent.trim();
const resetButton = (id) => row(id).querySelector('.settings-shortcut-reset');

async function record(id, event) {
  await fireEvent.click(keys(id));
  await fireEvent.keyDown(keys(id), event);
}

afterEach(() => {
  cleanup();
  resetMachines();
  applyShortcutSetting('');
  onSave.mockClear();
});

describe('ShortcutsSettings', () => {
  it('saves the pressed keys and offers to go back', async () => {
    render(ShortcutsSettings, { props: { load: 'done', onSave } });
    expect(shown('open-palette')).toBe('Ctrl+K');
    expect(resetButton('open-palette')).toBeNull();

    await record('open-palette', { key: 'j', ctrlKey: true });
    expect(onSave).toHaveBeenLastCalledWith(SHORTCUTS_KEY, '{"open-palette":"mod+j"}');
    expect(shown('open-palette')).toBe('Ctrl+J');

    await fireEvent.click(resetButton('open-palette'));
    expect(onSave).toHaveBeenLastCalledWith(SHORTCUTS_KEY, '');
    expect(shown('open-palette')).toBe('Ctrl+K');
    await tick();
    expect(document.activeElement).toBe(keys('open-palette'));
  });

  it('names the action that has the keys, and waits for others', async () => {
    render(ShortcutsSettings, { props: { load: 'done', onSave } });
    await record('open-palette', { key: 'b', ctrlKey: true });
    expect(row('open-palette').querySelector('[role="alert"]').textContent).toBe(
      'Ctrl+B is already used for “Toggle session sidebar”.',
    );
    expect(onSave).not.toHaveBeenCalled();

    await fireEvent.keyDown(keys('open-palette'), { key: 'j', ctrlKey: true });
    expect(shown('open-palette')).toBe('Ctrl+J');
    expect(row('open-palette').querySelector('[role="alert"]')).toBeNull();
  });

  it('does not reset to keys another action has by now', async () => {
    applyShortcutSetting('{"open-palette":"mod+j","toggle-sidebar":"mod+k"}');
    render(ShortcutsSettings, { props: { load: 'done', onSave } });
    await fireEvent.click(resetButton('open-palette'));
    expect(row('open-palette').textContent).toContain('Ctrl+K is already used');
    expect(onSave).not.toHaveBeenCalled();
  });

  it('Escape, Tab and leaving the button change nothing', async () => {
    render(ShortcutsSettings, { props: { load: 'done', onSave } });
    await record('open-palette', { key: 'Escape' });
    expect(shown('open-palette')).toBe('Ctrl+K');
    await fireEvent.click(keys('open-palette'));
    expect(await fireEvent.keyDown(keys('open-palette'), { key: 'Tab' })).toBe(true);
    await fireEvent.blur(keys('open-palette'));
    expect(shown('open-palette')).toBe('Ctrl+K');
    expect(onSave).not.toHaveBeenCalled();
  });

  it('waits while only Ctrl or Shift is down', async () => {
    render(ShortcutsSettings, { props: { load: 'done', onSave } });
    await record('open-palette', { key: 'Control', ctrlKey: true });
    expect(keys('open-palette').textContent).toContain('Press keys');
    expect(document.querySelector('[role="alert"]')).toBeNull();
  });

  it('resets everything after a question', async () => {
    applyShortcutSetting('{"open-palette":"mod+j","scroll-down":"n"}');
    render(ShortcutsSettings, { props: { load: 'done', onSave } });
    await fireEvent.click(document.querySelector('[data-shortcuts-reset-all]'));
    expect(confirmRequest.current.title).toBe('Reset all shortcuts?');
    settleConfirm(true);
    await tick();
    expect(onSave).toHaveBeenCalledWith(SHORTCUTS_KEY, '');
    await tick();
    expect(document.querySelector('[data-shortcuts-reset-all]')).toBeNull();
  });

  it('shows the shortcut for adding a machine once there are several', async () => {
    render(ShortcutsSettings, { props: { load: 'done', onSave } });
    expect(row('add-machine')).toBeNull();
    setMachines([pirc]);
    await tick();
    expect(row('add-machine')).not.toBeNull();
  });
});

describe('ShortcutsSettings before the server has answered', () => {
  it.each(['loading', 'failed'])('changes nothing while %s', async (load) => {
    applyShortcutSetting('{"open-palette":"mod+j"}');
    const onRetry = vi.fn();
    render(ShortcutsSettings, { props: { load, onRetry, onSave } });
    const buttons = [...document.querySelectorAll('button:not([data-shortcuts-retry])')];
    expect(buttons.every((button) => button.disabled)).toBe(true);
    const retry = document.querySelector('[data-shortcuts-retry]');
    if (load === 'loading') return expect(retry).toBeNull();
    expect(document.querySelector('[role="alert"]').textContent).toContain('could not be loaded');
    await fireEvent.click(retry);
    expect(onRetry).toHaveBeenCalledOnce();
  });
});
