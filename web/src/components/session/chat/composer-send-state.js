import { parseBashCommand } from './bash-command.js';

export function createComposerSendState({
  textarea = null,
  sendButton = null,
  getAttachments = () => ({ hasAttachments: () => false }),
  setHasDraft = () => {},
  setCommandDraft = () => {},
} = {}) {
  function hasComposerContent() {
    const value = textarea ? textarea.value : '';
    return (value && value.trim().length > 0) || !!getAttachments()?.hasAttachments?.();
  }

  function updateSendEnabled() {
    const hasContent = hasComposerContent();
    setHasDraft(hasContent);
    setCommandDraft(parseBashCommand(textarea?.value));
    if (!sendButton) return;
    // Don't fight transient sending/disabled state set by sendChatMessage.
    if (sendButton.dataset.sending === '1') return;
    sendButton.disabled = !hasContent;
  }

  return {
    hasComposerContent,
    updateSendEnabled,
  };
}
