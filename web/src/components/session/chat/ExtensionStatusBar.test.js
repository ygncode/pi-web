import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import { flushSync } from 'svelte';
import ExtensionStatusBar, { formatStatusAge } from './ExtensionStatusBar.svelte';
import { ExtensionStatusStore } from './extension-status-store.svelte.js';

afterEach(() => {
  cleanup();
});

const BG = { key: 'bg-bash', text: 'bg 1 running', updatedAt: Date.now() };
const TPS = { key: 'tps', text: '52 tok/s', updatedAt: Date.now() };

const okResponse = (data) => ({ ok: true, json: () => Promise.resolve(data) });

function storeWith(statuses, fetchImpl = vi.fn()) {
  const store = new ExtensionStatusStore({ sessionId: 'a b.jsonl', machineId: '', fetchImpl });
  store.replace(statuses);
  return store;
}

describe('ExtensionStatusBar', () => {
  it('renders nothing without statuses', () => {
    render(ExtensionStatusBar, { props: { store: storeWith([]) } });
    expect(document.querySelector('.pi-ext-status')).toBeNull();
  });

  it('shows a single status inline and several as a count', () => {
    const store = storeWith([BG]);
    render(ExtensionStatusBar, { props: { store } });
    const chip = () => document.querySelector('.pi-ext-status-chip-label').textContent;
    expect(chip()).toBe('Status · bg 1 running');

    store.replace([BG, TPS]);
    flushSync();
    expect(chip()).toBe('Status · 2');
  });

  it('opens a popover listing every status and closes on Escape', async () => {
    render(ExtensionStatusBar, { props: { store: storeWith([BG, TPS]) } });
    await fireEvent.click(document.querySelector('.pi-ext-status-chip'));

    const rows = [...document.querySelectorAll('.pi-ext-status-item')];
    expect(rows.map((row) => row.dataset.statusKey)).toEqual(['bg-bash', 'tps']);
    expect(rows[0].querySelector('.pi-ext-status-item-text').textContent).toBe('bg 1 running');

    await fireEvent.keyDown(document, { key: 'Escape' });
    expect(document.querySelector('.pi-ext-status-popover')).toBeNull();
  });

  it('clears one status through the server', async () => {
    const fetchImpl = vi.fn(() => Promise.resolve(okResponse({ extensionStatuses: [TPS] })));
    const store = storeWith([BG, TPS], fetchImpl);
    render(ExtensionStatusBar, { props: { store } });
    await fireEvent.click(document.querySelector('.pi-ext-status-chip'));
    await fireEvent.click(document.querySelector('[data-status-key="bg-bash"] button'));

    expect(fetchImpl).toHaveBeenCalledWith(
      '/api/extension-status/dismiss?id=a%20b.jsonl',
      expect.objectContaining({ method: 'POST', body: JSON.stringify({ key: 'bg-bash' }) }),
    );
    expect(store.statuses).toEqual([TPS]);
  });

  it('clear all hides the bar', async () => {
    const fetchImpl = vi.fn(() => Promise.resolve(okResponse({})));
    render(ExtensionStatusBar, { props: { store: storeWith([BG, TPS], fetchImpl) } });
    await fireEvent.click(document.querySelector('.pi-ext-status-chip'));
    await fireEvent.click(document.querySelector('.pi-ext-status-clear-all'));

    expect(JSON.parse(fetchImpl.mock.calls[0][1].body)).toEqual({ key: '' });
    expect(document.querySelector('.pi-ext-status')).toBeNull();
  });
});

describe('ExtensionStatusStore', () => {
  it('restores the statuses when the server rejects a dismiss', async () => {
    const store = storeWith(
      [BG, TPS],
      vi.fn(() => Promise.resolve({ ok: false, status: 500 })),
    );
    await store.dismiss('bg-bash');
    expect(store.statuses).toEqual([BG, TPS]);
  });
});

describe('formatStatusAge', () => {
  it.each([
    [10_000, 'now'],
    [5 * 60_000, '5m'],
    [3 * 3_600_000, '3h'],
    [50 * 3_600_000, '2d'],
  ])('%i ms ago reads %s', (age, label) => {
    expect(formatStatusAge(1_000_000_000 - age, 1_000_000_000)).toBe(label);
  });
});
