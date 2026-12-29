import { parseBashCommand } from './bash-command.js';

export function createComposerSendState({
  textarea = null,
  sendButton = null,
  getAttachments = () => ({ hasAttachments: () => false }),
  setHasDraft = () => {},
  setCommandDraft = () => {},
  setMessageDraft = () => {},
} = {}) {
  // A text that starts with "!" and stays a message until it is gone or the user
  // changes that, see draft-store.js.
  let isMessage = false;
  let mayHaveRunText = null;

  function hasComposerContent() {
    const value = textarea ? textarea.value : '';
    return (value && value.trim().length > 0) || !!getAttachments()?.hasAttachments?.();
  }

  function updateSendEnabled() {
    const hasContent = hasComposerContent();
    setHasDraft(hasContent);
    const command = parseBashCommand(textarea?.value);
    if (!command) isMessage = false;
    setMessageDraft(isMessage);
    setCommandDraft(
      command && !isMessage ? { ...command, mayHaveRun: textarea.value === mayHaveRunText } : null,
    );
    if (!sendButton) return;
    // Don't fight transient sending/disabled state set by sendChatMessage.
    if (sendButton.dataset.sending === '1') return;
    sendButton.disabled = !hasContent;
  }

  return {
    hasComposerContent,
    updateSendEnabled,
    getDraftMode: () => ({
      isCommand: !isMessage,
      mayHaveRun: textarea?.value === mayHaveRunText,
    }),
    // For the text that is in the box now.
    setDraftMode: ({ isCommand = false, mayHaveRun = false }) => {
      isMessage = !isCommand;
      mayHaveRunText = mayHaveRun ? textarea.value : null;
    },
  };
}
