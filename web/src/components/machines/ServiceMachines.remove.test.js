import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/svelte';
import ConfirmDialog from '../shared/ConfirmDialog.svelte';
import { jsonResponse, pirc, resetMachines } from './machines.test-helpers.js';
import ServiceMachines from './ServiceMachines.svelte';

afterEach(() => {
  cleanup();
  resetMachines();
  vi.unstubAllGlobals();
});

it('says what stays on a machine that is removed, and how to uninstall there', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => jsonResponse({ self: null, machines: [pirc] })),
  );
  const writeText = vi.fn(async () => {});
  vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });
  const fetchImpl = vi.fn(async () => jsonResponse({ ok: true }));
  render(ConfirmDialog);
  render(ServiceMachines, { fetchImpl, openPage: vi.fn() });
  await waitFor(() => expect(document.querySelector('[data-machine-remove]')).not.toBeNull());
  await fireEvent.click(document.querySelector('[data-machine-remove]'));

  const dialog = await screen.findByRole('alertdialog');
  expect(dialog.textContent).toMatch(/pi-web, your sessions, schedules and running work stay on/);
  const command = `curl -fsSL ${location.origin}/install | sh -s -- --uninstall`;
  expect(dialog.querySelector('[data-confirm-command]').textContent).toBe(command);

  const windows = [...dialog.querySelectorAll('[data-confirm-command]')].at(-1);
  expect(windows.textContent).toBe(`irm ${location.origin}/uninstall.ps1 | iex`);

  // Copying answers nothing: the machine is removed only with the button for that.
  await fireEvent.click(dialog.querySelector('[data-confirm-copy]'));
  expect(writeText).toHaveBeenCalledWith(command);
  await waitFor(() =>
    expect(dialog.querySelector('[data-confirm-copy]').textContent).toContain('Copied'),
  );
  expect(fetchImpl).not.toHaveBeenCalled();
  await fireEvent.click(dialog.querySelector('.confirm-dialog-btn.confirm'));
  await waitFor(() =>
    expect(fetchImpl).toHaveBeenCalledWith(
      '/api/machines/remove',
      expect.objectContaining({ body: JSON.stringify({ id: 'pirc' }) }),
    ),
  );
});
