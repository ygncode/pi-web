// The composer form carries the id of the session it belongs to. The URL is not
// used: it names the next session while a switch is still loading it.
export function chatSessionId({ documentImpl = document } = {}) {
  return documentImpl.getElementById('pi-chat-composer')?.dataset?.sessionId || '';
}

const noopKeydownSelector = { handleKeydown: () => false };

export function createChatSelectorLoaders({
  documentImpl = document,
  windowImpl = window,
  getEntries = () => [],
  chatApi,
  escapeHtml = String,
  modelSelector,
  thinkingSelector,
  slashSelector,
  mentionSelector,
  setModelLabel = () => {},
  setChatStatus = () => {},
  setThinkingLabel = () => {},
  setKnownModelLabel = () => {},
  getKnownModelLabel = () => '',
  setCurrentModelForThinking = () => {},
  setWorkerModelUpdate = () => {},
  getCurrentModelForThinking = () => null,
  getKnownThinkingLevel = () => '',
  setKnownThinkingLevel = () => {},
} = {}) {
  const getSessionId = () => chatSessionId({ documentImpl });

  function loadModelSelector() {
    return modelSelector.setupModelSelector({
      documentImpl,
      sessionId: getSessionId(),
      getEntries,
      chatApi,
      escapeHtml,
      setModelLabel,
      setChatStatus,
      setKnownModelLabel,
      getKnownModelLabel,
      setCurrentModelForThinking,
      setWorkerModelUpdate,
    });
  }

  function loadSlashSelector() {
    if (!slashSelector || typeof slashSelector.setupSlashCommands !== 'function') {
      return noopKeydownSelector;
    }
    return slashSelector.setupSlashCommands({
      documentImpl,
      sessionId: getSessionId(),
      chatApi,
      escapeHtml,
    });
  }

  function loadMentionSelector() {
    if (!mentionSelector || typeof mentionSelector.setupMentionAutocomplete !== 'function') {
      return noopKeydownSelector;
    }
    return mentionSelector.setupMentionAutocomplete({
      documentImpl,
      windowImpl,
      sessionId: getSessionId(),
      chatApi,
      escapeHtml,
    });
  }

  function loadThinkingSelector() {
    return thinkingSelector.setupThinkingLevelSelector({
      documentImpl,
      windowImpl,
      sessionId: getSessionId(),
      getEntries,
      getCurrentModel: getCurrentModelForThinking,
      getKnownThinkingLevel,
      setKnownThinkingLevel,
      setThinkingLabel,
      setChatStatus,
      chatApi,
    });
  }

  return {
    loadModelSelector,
    loadThinkingSelector,
    loadSlashSelector,
    loadMentionSelector,
  };
}
