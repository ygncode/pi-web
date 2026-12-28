import { afterEach, describe, expect, it, vi } from 'vitest';
import { tick } from 'svelte';
import { cleanup, render, screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import ConfirmDialog from './ConfirmDialog.svelte';
import { confirmDialog } from '../../shared/confirm-dialog.svelte.js';

afterEach(cleanup);

async function open() {
  render(ConfirmDialog);
  const result = confirmDialog({
    title: 'Delete “pwd”?',
    message: 'This cannot be undone.',
    confirmLabel: 'Delete',
    danger: true,
  });
  await tick();
  return result;
}

describe('ConfirmDialog', () => {
  it('shows the request and focuses Cancel', async () => {
    open();
    await tick();
    const dialog = screen.getByRole('alertdialog');
    expect(dialog.textContent).toContain('Delete “pwd”?');
    expect(dialog.textContent).toContain('This cannot be undone.');
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.getByRole('button', { name: 'Delete' }).classList.contains('danger')).toBe(true);
  });

  it('resolves true on confirm and closes', async () => {
    const result = open();
    await tick();
    screen.getByRole('button', { name: 'Delete' }).click();
    expect(await result).toBe(true);
    await tick();
    expect(screen.queryByRole('alertdialog')).toBeNull();
  });

  it('resolves false on Cancel, Escape and a backdrop click', async () => {
    let result = open();
    await tick();
    screen.getByRole('button', { name: 'Cancel' }).click();
    expect(await result).toBe(false);

    result = confirmDialog({ title: 'Again?', confirmLabel: 'Delete' });
    await tick();
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(await result).toBe(false);

    result = confirmDialog({ title: 'Again?', confirmLabel: 'Delete' });
    await tick();
    document.querySelector('.confirm-dialog-overlay').click();
    expect(await result).toBe(false);
  });

  it('cancels a pending request when another one opens', async () => {
    const first = open();
    await tick();
    const second = confirmDialog({ title: 'Second?', confirmLabel: 'Delete' });
    expect(await first).toBe(false);
    await tick();
    expect(screen.getByRole('alertdialog').textContent).toContain('Second?');
    screen.getByRole('button', { name: 'Delete' }).click();
    expect(await second).toBe(true);
  });
});

describe('ConfirmDialog with a text field', () => {
  async function ask(save = vi.fn()) {
    render(ConfirmDialog);
    const result = confirmDialog({
      title: 'Rename session',
      confirmLabel: 'Rename',
      input: 'Old name',
      save,
    });
    await tick();
    return { result, save, field: screen.getByRole('textbox') };
  }

  it('selects the text, so that typing replaces it, and saves on Enter', async () => {
    const { result, save, field } = await ask();
    expect(document.activeElement).toBe(field);
    expect(field.value).toBe('Old name');
    await userEvent.keyboard('New name{Enter}');
    expect(save).toHaveBeenCalledExactlyOnceWith('New name');
    expect(await result).toBe(true);
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('ignores an Enter still held down from choosing the menu item', async () => {
    const { field } = await ask();
    const held = new KeyboardEvent('keydown', {
      key: 'Enter',
      repeat: true,
      bubbles: true,
      cancelable: true,
    });
    field.dispatchEvent(held);
    expect(held.defaultPrevented).toBe(true);
  });

  it('leaves the keys of an input method alone', async () => {
    const { save, field } = await ask();
    for (const composing of [{ isComposing: true }, { keyCode: 229 }]) {
      const press = (key) => {
        const event = new KeyboardEvent('keydown', {
          key,
          bubbles: true,
          cancelable: true,
          ...composing,
        });
        field.dispatchEvent(event);
        return event;
      };
      expect(press('Enter').defaultPrevented).toBe(true);
      press('Escape');
    }
    expect(save).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toBeTruthy();
  });

  it('keeps the text when saving fails and can save it again', async () => {
    const save = vi.fn().mockRejectedValueOnce(new Error('Rename failed: offline'));
    const { result, field } = await ask(save);
    await userEvent.keyboard('New name{Enter}');
    expect((await screen.findByRole('alert')).textContent).toContain('Rename failed: offline');
    expect(field.value).toBe('New name');
    await userEvent.click(screen.getByRole('button', { name: 'Rename' }));
    expect(save.mock.calls).toEqual([['New name'], ['New name']]);
    expect(await result).toBe(true);
  });

  it('saves once, and reports a failure after it was closed', async () => {
    let fail;
    const save = vi.fn(() => new Promise((_, reject) => (fail = reject)));
    const { result } = await ask(save);
    await userEvent.keyboard('New name{Enter}{Enter}');
    expect(save).toHaveBeenCalledOnce();
    await userEvent.keyboard('{Escape}');
    expect(await result).toBe(false);
    fail(new Error('Rename failed: offline'));
    await waitFor(() =>
      expect(document.querySelector('.toast-notice').textContent).toBe('Rename failed: offline'),
    );
  });

  it('keeps focus inside in both directions and gives it back', async () => {
    const opener = document.createElement('button');
    document.body.append(opener);
    opener.focus();
    const { field } = await ask();
    const cancel = screen.getByRole('button', { name: 'Cancel' });
    const rename = screen.getByRole('button', { name: 'Rename' });
    for (const next of [cancel, rename, field]) {
      await userEvent.tab();
      expect(document.activeElement).toBe(next);
    }
    for (const next of [rename, cancel, field]) {
      await userEvent.tab({ shift: true });
      expect(document.activeElement).toBe(next);
    }
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(document.activeElement).toBe(opener));
    opener.remove();
  });

  it('keeps typed keys from the shortcuts of the page', async () => {
    const onKey = vi.fn();
    document.addEventListener('keydown', onKey);
    await ask();
    await userEvent.keyboard('j{Control>}k{/Control}');
    document.removeEventListener('keydown', onKey);
    expect(onKey).not.toHaveBeenCalled();
  });
});
