import { afterEach, describe, expect, it, vi } from 'vitest';
import { createComposerSendState } from './composer-send-state.js';
import { addDraftToComposer } from './draft-store.js';

function renderComposer(value = '') {
  document.body.innerHTML = `
    <textarea id="pi-chat-message"></textarea>
    <button id="pi-chat-send"></button>
  `;
  const textarea = document.getElementById('pi-chat-message');
  const sendButton = document.getElementById('pi-chat-send');
  textarea.value = value;
  return { textarea, sendButton };
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('createComposerSendState', () => {
  it('enables send for non-blank text', () => {
    const { textarea, sendButton } = renderComposer(' hello ');
    const state = createComposerSendState({ textarea, sendButton });

    state.updateSendEnabled();

    expect(state.hasComposerContent()).toBe(true);
    expect(sendButton.disabled).toBe(false);
  });

  it('enables send for attachments even when text is blank', () => {
    const { textarea, sendButton } = renderComposer('  ');
    const state = createComposerSendState({
      textarea,
      sendButton,
      getAttachments: () => ({ hasAttachments: () => true }),
    });

    state.updateSendEnabled();

    expect(state.hasComposerContent()).toBe(true);
    expect(sendButton.disabled).toBe(false);
  });

  it('reports whether there is a draft', () => {
    const { textarea, sendButton } = renderComposer('hello');
    const setHasDraft = vi.fn();
    const state = createComposerSendState({ textarea, sendButton, setHasDraft });
    state.updateSendEnabled();
    textarea.value = ' ';
    state.updateSendEnabled();
    expect(setHasDraft.mock.calls).toEqual([[true], [false]]);
  });

  it('disables send when there is no text or attachment', () => {
    const { textarea, sendButton } = renderComposer('  ');
    const state = createComposerSendState({ textarea, sendButton });

    state.updateSendEnabled();

    expect(state.hasComposerContent()).toBe(false);
    expect(sendButton.disabled).toBe(true);
  });

  it('does not override transient sending state', () => {
    const { textarea, sendButton } = renderComposer('hello');
    sendButton.dataset.sending = '1';
    sendButton.disabled = true;
    const state = createComposerSendState({ textarea, sendButton });

    state.updateSendEnabled();

    expect(sendButton.disabled).toBe(true);
  });
});

describe('text that starts with "!"', () => {
  function setup(value = '') {
    const { textarea, sendButton } = renderComposer(value);
    const seen = {};
    const state = createComposerSendState({
      textarea,
      sendButton,
      setCommandDraft: (command) => (seen.command = command),
      setMessageDraft: (isMessage) => (seen.isMessage = isMessage),
    });
    const attachments = { files: () => [], textAttachments: () => [], restore: () => {} };
    const type = (text) => {
      textarea.value = text;
      state.updateSendEnabled();
    };
    const giveBack = (draft) => addDraftToComposer(draft, { textarea, attachments, ...state });
    return { seen, state, type, giveBack };
  }

  it('is a command when typed', () => {
    const { seen, type } = setup();
    type('!ls');
    expect(seen).toMatchObject({ command: { command: 'ls' }, isMessage: false });
  });

  it('stays a message when it comes back, also while it is edited, until it is gone', () => {
    const { seen, type, giveBack } = setup();
    giveBack({ text: '!touch x' });
    expect(seen).toEqual({ command: null, isMessage: true });
    type('!touch xy');
    expect(seen).toEqual({ command: null, isMessage: true });
    type('');
    type('!ls');
    expect(seen).toMatchObject({ command: { command: 'ls' }, isMessage: false });
  });

  it('is a command again when the user says so', () => {
    const { seen, state, giveBack } = setup();
    giveBack({ text: '!touch x' });
    state.setDraftMode({ isCommand: true });
    state.updateSendEnabled();
    expect(seen).toMatchObject({ command: { command: 'touch x' }, isMessage: false });
  });

  it('never runs a returned command together with what was typed meanwhile', () => {
    const { seen, giveBack } = setup('and then this');
    giveBack({ text: '!ls', isCommand: true });
    expect(seen).toEqual({ command: null, isMessage: true });
  });

  it('warns about a command that may have run until the text changes', () => {
    const { seen, type, giveBack } = setup();
    giveBack({ text: '!git push', isCommand: true, mayHaveRun: true });
    expect(seen.command.mayHaveRun).toBe(true);
    type('!git status');
    expect(seen.command.mayHaveRun).toBe(false);
  });
});
