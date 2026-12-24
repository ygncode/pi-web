import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/svelte';
import QueuePanel from './QueuePanel.svelte';
import { QueueStore } from './queue-store.svelte.js';

afterEach(() => {
  cleanup();
});

function storeWith(items) {
  const api = {
    list: async () => ({ items, paused: false }),
  };
  return new QueueStore({ api });
}

describe('QueuePanel', () => {
  it('shows an image count on queued items that carry images', async () => {
    const store = storeWith([
      { position: 1, message: 'pic', displayText: 'pic', imageCount: 2 },
      { position: 2, message: 'plain', displayText: 'plain', imageCount: 0 },
    ]);
    await store.refresh();
    render(QueuePanel, { props: { store } });

    const rows = document.querySelectorAll('.pi-queue-item');
    expect(rows).toHaveLength(2);
    const badge = rows[0].querySelector('.pi-queue-item-images');
    expect(badge.textContent.trim()).toBe('2');
    expect(badge.getAttribute('aria-label')).toBe('Images attached: 2');
    expect(badge.querySelector('svg')).not.toBeNull();
    expect(rows[1].querySelector('.pi-queue-item-images')).toBeNull();
  });

  it('sends a queued row now from its button', async () => {
    const store = storeWith([{ position: 1, message: 'hi', displayText: 'hi', imageCount: 0 }]);
    await store.refresh();
    store.pushSteer({ text: 'steered' });
    store.actions.sendNow = vi.fn();
    render(QueuePanel, { props: { store } });

    const buttons = document.querySelectorAll('.pi-queue-item-send');
    expect(buttons).toHaveLength(1);
    buttons[0].click();
    const queued = store.items.find((item) => item.kind === 'queued');
    expect(store.actions.sendNow).toHaveBeenCalledWith(queued.id);
  });

  it('an image-only item shows just the badge, not the selected-text fallback', async () => {
    const store = storeWith([{ position: 1, message: '', displayText: '', imageCount: 1 }]);
    await store.refresh();
    render(QueuePanel, { props: { store } });

    const row = document.querySelector('.pi-queue-item');
    expect(row.querySelector('.pi-queue-item-text').textContent).toBe('');
    expect(row.querySelector('.pi-queue-item-images').textContent.trim()).toBe('1');
  });
});
