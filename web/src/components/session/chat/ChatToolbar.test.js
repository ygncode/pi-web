import { afterEach, describe, expect, it } from 'vitest';
import { tick } from 'svelte';
import { cleanup, render } from '@testing-library/svelte';
import ChatToolbar from './ChatToolbar.svelte';
import { ChatToolbarState } from './chat-toolbar-state.svelte.js';

afterEach(() => {
  cleanup();
});

describe('ChatToolbar', () => {
  it('renders runtime anchors and reflects toolbar state', () => {
    const toolbar = new ChatToolbarState();
    toolbar.modelLabel = 'gpt-test';
    toolbar.setStatus('running', 'running');
    render(ChatToolbar, { props: { chatAvailable: true, toolbar } });

    expect(document.getElementById('pi-chat-attach').disabled).toBe(false);
    expect(document.getElementById('pi-chat-status').textContent).toBe('running');
    expect(document.getElementById('pi-chat-status').className).toBe('pi-chat-status running');
    expect(document.getElementById('pi-chat-thinking-label').disabled).toBe(false);
    expect(document.getElementById('pi-chat-model-label').textContent).toBe('gpt-test');
    expect(document.getElementById('pi-chat-model-label').style.display).toBe('');
  });

  it('names the stop button for what it stops', async () => {
    const toolbar = new ChatToolbarState();
    toolbar.setStatus('compacting', 'running compacting');
    render(ChatToolbar, { props: { chatAvailable: true, toolbar } });
    const cancel = document.getElementById('pi-chat-cancel');

    expect(cancel.style.display).toBe('');
    expect(cancel.getAttribute('aria-label')).toBe('Cancel compaction');
    expect(document.getElementById('pi-chat-status').className).toBe(
      'pi-chat-status running compacting',
    );

    toolbar.setStatus('running', 'running');
    await tick();
    expect(cancel.getAttribute('aria-label')).toBe('Cancel running response');
  });

  it('shows one action: stop while running, queue once there is a draft', async () => {
    const toolbar = new ChatToolbarState();
    toolbar.setStatus('running', 'running');
    render(ChatToolbar, { props: { chatAvailable: true, toolbar } });
    const cancel = document.getElementById('pi-chat-cancel');
    const send = document.getElementById('pi-chat-send');

    expect(cancel.style.display).toBe('');
    expect(cancel.getAttribute('aria-label')).toBe('Cancel running response');
    expect(send.style.display).toBe('none');

    toolbar.setHasDraft(true);
    await tick();
    expect(cancel.style.display).toBe('none');
    expect(send.style.display).toBe('');
    expect(send.getAttribute('aria-label')).toMatch(/^Queue/);
  });

  it('falls back to defaults and hides controls when unavailable', () => {
    const toolbar = new ChatToolbarState();
    render(ChatToolbar, { props: { chatAvailable: false, toolbar } });

    expect(document.getElementById('pi-chat-attach').disabled).toBe(true);
    expect(document.getElementById('pi-chat-status').textContent).toBe('unavailable');
    expect(document.getElementById('pi-chat-thinking-label').disabled).toBe(true);
    expect(document.getElementById('pi-chat-thinking-label').style.display).toBe('none');
    expect(document.getElementById('pi-chat-model-label').disabled).toBe(true);
    expect(document.getElementById('pi-chat-model-label').style.display).toBe('none');
    expect(document.getElementById('pi-chat-model-label').textContent).toBe('Model');
    expect(document.getElementById('pi-chat-cancel').disabled).toBe(true);
  });

  it('shows the idle default status when chat is available', () => {
    const toolbar = new ChatToolbarState();
    render(ChatToolbar, { props: { chatAvailable: true, toolbar } });

    expect(document.getElementById('pi-chat-status').textContent).toBe('idle');
    expect(document.getElementById('pi-chat-cancel').style.display).toBe('none');
    expect(document.getElementById('pi-chat-send').style.display).toBe('');
    expect(document.getElementById('pi-chat-send').getAttribute('aria-label')).toBe('Send');
  });

  it('explains on the cancel button when the run is outside pi-web', () => {
    const toolbar = new ChatToolbarState();
    toolbar.setStatus('running', 'running');
    toolbar.setExternalRun(true);
    render(ChatToolbar, { props: { chatAvailable: true, toolbar } });

    const cancel = document.getElementById('pi-chat-cancel');
    expect(cancel.style.display).toBe('');
    expect(cancel.title).toMatch(/outside pi-web/);
    expect(cancel.getAttribute('aria-label')).toMatch(/outside pi-web/);
  });
});
