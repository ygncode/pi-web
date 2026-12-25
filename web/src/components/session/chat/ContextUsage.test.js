import { afterEach, describe, expect, it } from 'vitest';
import { flushSync } from 'svelte';
import { cleanup, render } from '@testing-library/svelte';
import ContextUsage from './ContextUsage.svelte';
import { CompactionState } from './compaction-state.svelte.js';
import { ChatToolbarState } from './chat-toolbar-state.svelte.js';

afterEach(cleanup);

function renderPopover() {
  const toolbar = new ChatToolbarState();
  const compaction = new CompactionState({ toolbar, notify: () => {} });
  render(ContextUsage, { props: { popover: true, compaction } });
  return {
    toolbar,
    compaction,
    button: () => document.getElementById('pi-chat-compact'),
    label: () => document.querySelector('#pi-chat-compact .pi-popover-compact-label').textContent,
    shortcutHint: () => document.querySelector('#pi-chat-compact kbd'),
  };
}

describe('ContextUsage', () => {
  it('renders the usage capsule IDs used by the composer runtime', () => {
    render(ContextUsage);

    expect(document.getElementById('pi-chat-context-usage')).toBeTruthy();
    expect(document.querySelector('#pi-chat-context-usage .pi-context-fill')).toBeTruthy();
    expect(document.querySelector('#pi-chat-context-usage .pi-context-text')?.textContent).toBe(
      '0%',
    );
  });

  it('makes the capsule a keyboard-reachable button that announces its popover', () => {
    render(ContextUsage);
    const capsule = document.getElementById('pi-chat-context-usage');

    expect(capsule.tagName).toBe('BUTTON');
    expect(capsule.getAttribute('type')).toBe('button');
    expect(capsule.getAttribute('aria-label')).toBe('Context usage, show details');
    expect(capsule.getAttribute('aria-expanded')).toBe('false');
    expect(capsule.getAttribute('aria-controls')).toBe('pi-chat-context-popover');
  });

  it('renders the popover IDs used by the composer runtime', () => {
    render(ContextUsage, { props: { popover: true } });

    const popover = document.getElementById('pi-chat-context-popover');
    expect(popover).toBeTruthy();
    expect(popover.getAttribute('role')).toBe('dialog');
    expect(document.getElementById('pi-popover-val-input')?.textContent).toBe('0');
    expect(document.getElementById('pi-popover-val-cache-read')?.textContent).toBe('0');
    expect(document.getElementById('pi-popover-val-cache-write')?.textContent).toBe('0');
    expect(document.getElementById('pi-popover-val-output')?.textContent).toBe('0');
    expect(document.getElementById('pi-popover-val-total')?.textContent).toBe('0');
    const close = popover.querySelector('.pi-popover-close');
    expect(close.tagName).toBe('BUTTON');
    expect(close.getAttribute('aria-label')).toBe('Close');
  });

  it('has no compact action without a compaction state', () => {
    render(ContextUsage, { props: { popover: true } });
    expect(document.getElementById('pi-chat-compact')).toBeNull();
  });

  it('offers Compact context when the session is idle', () => {
    const { button, label, shortcutHint } = renderPopover();

    expect(button().tagName).toBe('BUTTON');
    expect(label()).toBe('Compact context');
    expect(shortcutHint().textContent).toBe('Ctrl+L');
    expect(button().getAttribute('aria-keyshortcuts')).toBe('Control+L');
    expect(button().getAttribute('aria-disabled')).toBe('false');
    expect(button().classList.contains('busy')).toBe(false);
    expect(document.getElementById('pi-chat-compact-hint')).toBeNull();
  });

  it('shows the compaction in progress, from whichever tab started it', () => {
    const { compaction, button, label, shortcutHint } = renderPopover();

    compaction.applyStatus({ state: 'running', reason: 'manual' });
    flushSync();

    expect(label()).toBe('Compacting…');
    expect(shortcutHint()).toBeNull();
    expect(button().getAttribute('aria-disabled')).toBe('true');
    expect(button().classList.contains('busy')).toBe(true);
    expect(button().querySelector('svg')).toBeTruthy();

    compaction.applyStatus({ state: 'done', reason: 'manual', finishedAt: 5 });
    flushSync();
    expect(label()).toBe('Compact context');
    expect(button().getAttribute('aria-disabled')).toBe('false');
  });

  it('says why it is disabled while a response is running', () => {
    const { toolbar, button } = renderPopover();

    toolbar.setStatus('running', 'running');
    flushSync();

    expect(button().getAttribute('aria-disabled')).toBe('true');
    // Not the disabled attribute: the button must stay focusable so a screen
    // reader user can reach it and hear the reason.
    expect(button().disabled).toBe(false);
    const hint = document.getElementById('pi-chat-compact-hint');
    expect(hint.textContent).toBe('Wait for the current response to finish, then compact.');
    expect(button().getAttribute('aria-describedby')).toBe('pi-chat-compact-hint');
  });

  it('says a terminal owns the session', () => {
    const { toolbar } = renderPopover();

    toolbar.setStatus('running', 'running');
    toolbar.setExternalRun(true);
    flushSync();

    expect(document.getElementById('pi-chat-compact-hint').textContent).toBe(
      'This session is running in a terminal. Compact it there, or when that run ends.',
    );
  });
});
