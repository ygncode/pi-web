import { afterEach, describe, expect, it } from 'vitest';
import { tick } from 'svelte';
import { cleanup, render, screen } from '@testing-library/svelte';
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
