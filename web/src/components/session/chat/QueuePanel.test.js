import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/svelte';
import { flushSync } from 'svelte';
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
  it('sends or deletes a stopped message only once the user has gone to it', async () => {
    const items = [];
    const store = storeWith(items);
    store.actions.sendNow = vi.fn();
    const removeById = vi.spyOn(store, 'removeById').mockResolvedValue(true);
    store.pushSteer({ text: 'taken back' });
    render(QueuePanel, { props: { store } });
    flushSync();
    expect(store.focusIndex).toBe(0);
    items.push({ position: 1, message: 'taken back', stopped: true });
    store.clearSteers();
    await store.refresh();
    flushSync();
    const press = (key) => {
      document.body.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
      flushSync();
    };
    press('Enter');
    press('Backspace');
    expect(store.actions.sendNow).not.toHaveBeenCalled();
    expect(removeById).not.toHaveBeenCalled();
    press('ArrowDown');
    press('Enter');
    expect(store.actions.sendNow).toHaveBeenCalledWith('q-1');
  });

  it('does not promise to send what Stop took back', async () => {
    const stopped = { position: 1, message: 'taken back', stopped: true };
    const store = storeWith([stopped]);
    await store.refresh();
    const { container } = render(QueuePanel, { props: { store } });
    expect(container.querySelector('.pi-queue-item-tag').textContent).toBe('Stopped');
    expect(container.querySelector('.pi-queue-status-saved')).toBeNull();
    expect(container.querySelector('.pi-queue-toggle')).toBeNull();
    cleanup();

    const mixed = storeWith([stopped, { position: 2, message: 'queued' }]);
    await mixed.refresh();
    const panel = render(QueuePanel, { props: { store: mixed } }).container;
    expect(panel.querySelector('.pi-queue-status-saved')).toBeTruthy();
    expect(panel.querySelector('.pi-queue-toggle')).toBeTruthy();
  });

  // The panel listens on the whole document so its keys work without
  // clicking it first. A focused control elsewhere must keep its own keys.
  describe('page-wide keys', () => {
    async function setup() {
      const store = storeWith([{ position: 1, message: 'held', displayText: 'held' }]);
      await store.refresh();
      store.actions.sendNow = vi.fn();
      store.actions.edit = vi.fn();
      const removeById = vi.spyOn(store, 'removeById');
      document.body.insertAdjacentHTML(
        'beforeend',
        `<div id="host">
           <form id="pi-chat-composer"><textarea id="pi-chat-message"></textarea></form>
           <button id="outside-button">Compact context</button>
           <div role="dialog"><span id="in-dialog" tabindex="0">text</span></div>
           <a id="a-link" href="#x">link</a>
           <p id="plain" tabindex="-1">page</p>
         </div>`,
      );
      render(QueuePanel, { props: { store } });
      flushSync();
      const press = (target, key) => {
        const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
        target.dispatchEvent(event);
        return event;
      };
      return { store, removeById, press, el: (id) => document.getElementById(id) };
    }
    afterEach(() => document.getElementById('host')?.remove());

    it('selects the first row by itself', async () => {
      const { store } = await setup();
      expect(store.focusIndex).toBe(0);
    });

    it.each(['Enter', 'Escape', 'Backspace', 'Delete', 'e', 'ArrowDown'])(
      'leaves %s to a focused button outside the panel',
      async (key) => {
        const { store, removeById, press, el } = await setup();
        const event = press(el('outside-button'), key);

        expect(event.defaultPrevented).toBe(false);
        expect(store.actions.sendNow).not.toHaveBeenCalled();
        expect(store.actions.edit).not.toHaveBeenCalled();
        expect(removeById).not.toHaveBeenCalled();
        expect(store.focusIndex).toBe(0);
      },
    );

    it.each(['Enter', 'Escape'])('leaves %s to an open dialog', async (key) => {
      const { store, press, el } = await setup();
      const event = press(el('in-dialog'), key);

      expect(event.defaultPrevented).toBe(false);
      expect(store.actions.sendNow).not.toHaveBeenCalled();
      expect(store.focusIndex).toBe(0);
    });

    it('leaves Enter to a focused link', async () => {
      const { store, press, el } = await setup();
      expect(press(el('a-link'), 'Enter').defaultPrevented).toBe(false);
      expect(store.actions.sendNow).not.toHaveBeenCalled();
    });

    it('still sends the selected row on Enter from the empty textarea and from the page', async () => {
      const { store, press, el } = await setup();
      const id = store.items[0].id;

      expect(press(el('pi-chat-message'), 'Enter').defaultPrevented).toBe(true);
      expect(press(el('plain'), 'Enter').defaultPrevented).toBe(true);
      expect(press(document.body, 'Enter').defaultPrevented).toBe(true);
      expect(store.actions.sendNow).toHaveBeenCalledTimes(3);
      expect(store.actions.sendNow).toHaveBeenCalledWith(id);
    });

    it('still leaves the panel on Escape from the textarea', async () => {
      const { store, press, el } = await setup();
      expect(press(el('pi-chat-message'), 'Escape').defaultPrevented).toBe(true);
      expect(store.focusIndex).toBe(-1);
    });

    it('ignores the repeats of a held Enter', async () => {
      const { store, el } = await setup();
      const repeat = new KeyboardEvent('keydown', {
        key: 'Enter',
        repeat: true,
        bubbles: true,
        cancelable: true,
      });
      el('pi-chat-message').dispatchEvent(repeat);
      expect(repeat.defaultPrevented).toBe(true);
      expect(store.actions.sendNow).not.toHaveBeenCalled();
    });

    it("keeps its own buttons' keys working: Enter on a row's send button is that button's", async () => {
      const { store, press } = await setup();
      const sendButton = document.querySelector('.pi-queue-item-send');
      expect(press(sendButton, 'Enter').defaultPrevented).toBe(false);
      // The browser turns that Enter into a click, which sends once.
      sendButton.click();
      expect(store.actions.sendNow).toHaveBeenCalledTimes(1);
    });
  });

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
