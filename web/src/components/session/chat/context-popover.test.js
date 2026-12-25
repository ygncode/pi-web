import { afterEach, describe, expect, it, vi } from 'vitest';
import { setupContextPopover } from './context-popover.js';

afterEach(() => {
  document.body.innerHTML = '';
});

function renderDom() {
  document.body.innerHTML = `
    <div class="pi-chat-shell">
      <button id="pi-chat-context-usage">usage</button>
      <textarea id="pi-chat-message"></textarea>
      <div id="pi-chat-context-popover" style="display:none">
        <button class="pi-popover-close"></button>
        <div class="pi-popover-arrow"></div>
        <button id="pi-chat-compact"><span>Compact context</span></button>
      </div>
    </div>
  `;
  const shell = document.querySelector('.pi-chat-shell');
  const usage = document.getElementById('pi-chat-context-usage');
  shell.getBoundingClientRect = () => ({
    left: 10,
    right: 310,
    top: 0,
    bottom: 400,
    width: 300,
    height: 400,
  });
  usage.getBoundingClientRect = () => ({
    left: 150,
    right: 170,
    top: 300,
    bottom: 320,
    width: 20,
    height: 20,
  });
}

describe('setupContextPopover', () => {
  it('toggles the popover and refreshes context usage before positioning', () => {
    renderDom();
    const updateContextUsage = vi.fn();
    setupContextPopover({ documentImpl: document, windowImpl: window, updateContextUsage });

    document.getElementById('pi-chat-context-usage').click();

    const popover = document.getElementById('pi-chat-context-popover');
    expect(popover.style.display).toBe('block');
    expect(updateContextUsage).toHaveBeenCalledTimes(1);
    expect(popover.style.left).toBe('50px');
    expect(popover.style.bottom).toBe('108px');
    expect(popover.querySelector('.pi-popover-arrow').style.left).toBe('100px');

    document.getElementById('pi-chat-context-usage').click();
    expect(popover.style.display).toBe('none');
  });

  it('closes from the close button and outside clicks', () => {
    renderDom();
    setupContextPopover({ documentImpl: document, windowImpl: window });
    const popover = document.getElementById('pi-chat-context-popover');
    document.getElementById('pi-chat-context-usage').click();

    popover.querySelector('.pi-popover-close').click();
    expect(popover.style.display).toBe('none');

    document.getElementById('pi-chat-context-usage').click();
    document.body.click();
    expect(popover.style.display).toBe('none');
  });

  it('tells assistive tech whether the popover is open', () => {
    renderDom();
    setupContextPopover({ documentImpl: document, windowImpl: window });
    const capsule = document.getElementById('pi-chat-context-usage');

    capsule.click();
    expect(capsule.getAttribute('aria-expanded')).toBe('true');
    capsule.click();
    expect(capsule.getAttribute('aria-expanded')).toBe('false');
  });

  it('runs the compact action from the button without closing the popover', () => {
    renderDom();
    const onCompact = vi.fn();
    setupContextPopover({ documentImpl: document, windowImpl: window, onCompact });
    const popover = document.getElementById('pi-chat-context-popover');
    document.getElementById('pi-chat-context-usage').click();

    // The click lands on the label inside the button.
    document.querySelector('#pi-chat-compact span').click();

    expect(onCompact).toHaveBeenCalledTimes(1);
    expect(popover.style.display).toBe('block');
  });

  it('closes on Escape and gives focus back to where it was', () => {
    renderDom();
    const controller = setupContextPopover({ documentImpl: document, windowImpl: window });
    const popover = document.getElementById('pi-chat-context-popover');
    const textarea = document.getElementById('pi-chat-message');
    textarea.focus();

    expect(controller.show()).toBe(true);
    document.getElementById('pi-chat-compact').focus();
    const escape = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    document.getElementById('pi-chat-compact').dispatchEvent(escape);

    expect(popover.style.display).toBe('none');
    expect(escape.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(textarea);
    expect(controller.isOpen()).toBe(false);
  });

  describe('confirmCompact (the keyboard shortcut)', () => {
    function open(onCompact) {
      renderDom();
      const controller = setupContextPopover({
        documentImpl: document,
        windowImpl: window,
        onCompact,
      });
      const textarea = document.getElementById('pi-chat-message');
      textarea.focus();
      return { controller, textarea, button: document.getElementById('pi-chat-compact') };
    }

    it('opens the popover with Compact focused, and does not compact by itself', () => {
      const onCompact = vi.fn();
      const { controller, button } = open(onCompact);

      expect(controller.confirmCompact()).toBe(true);

      expect(controller.isOpen()).toBe(true);
      expect(document.activeElement).toBe(button);
      expect(onCompact).not.toHaveBeenCalled();
    });

    it('compacts on confirm, then closes and returns to the composer', () => {
      const onCompact = vi.fn(() => true);
      const { controller, textarea, button } = open(onCompact);
      controller.confirmCompact();

      button.click(); // what Enter on a focused button does

      expect(onCompact).toHaveBeenCalledTimes(1);
      expect(controller.isOpen()).toBe(false);
      expect(document.activeElement).toBe(textarea);
    });

    it('backs out on Escape without compacting', () => {
      const onCompact = vi.fn();
      const { controller, textarea, button } = open(onCompact);
      controller.confirmCompact();

      button.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
      );

      expect(onCompact).not.toHaveBeenCalled();
      expect(controller.isOpen()).toBe(false);
      expect(document.activeElement).toBe(textarea);
    });

    it('stays open, showing why, when the compaction cannot start', () => {
      const { controller, button } = open(() => false);
      controller.confirmCompact();

      button.click();

      expect(controller.isOpen()).toBe(true);
    });

    it('keeps a popover opened with the mouse open after compacting', () => {
      const { controller, button } = open(() => true);
      document.getElementById('pi-chat-context-usage').click();

      button.click();

      expect(controller.isOpen()).toBe(true);
    });

    it('reports that it cannot open while there is no usage to show', () => {
      const { controller } = open(vi.fn());
      document.getElementById('pi-chat-context-usage').style.display = 'none';

      expect(controller.confirmCompact()).toBe(false);
      expect(controller.isOpen()).toBe(false);
    });
  });

  it('leaves focus alone when a click elsewhere closes it', () => {
    renderDom();
    const controller = setupContextPopover({ documentImpl: document, windowImpl: window });
    const textarea = document.getElementById('pi-chat-message');
    controller.show();
    textarea.focus();

    document.body.click();

    expect(controller.isOpen()).toBe(false);
    expect(document.activeElement).toBe(textarea);
  });

  it('does not open while there is no usage to show', () => {
    renderDom();
    const controller = setupContextPopover({ documentImpl: document, windowImpl: window });
    document.getElementById('pi-chat-context-usage').style.display = 'none';

    expect(controller.show()).toBe(false);
    expect(controller.isOpen()).toBe(false);
  });

  it('repositions while visible on resize', () => {
    renderDom();
    setupContextPopover({ documentImpl: document, windowImpl: window });
    const popover = document.getElementById('pi-chat-context-popover');
    document.getElementById('pi-chat-context-usage').click();
    popover.style.left = '0px';

    window.dispatchEvent(new Event('resize'));

    expect(popover.style.left).toBe('50px');
  });
});
