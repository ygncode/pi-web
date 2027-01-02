// Live-only DOM/runtime glue for the chat composer, extracted from
// ChatComposer.svelte so the component stays declarative. Kept DI-friendly so
// tests can drive it directly and inject selector implementations.
import { tick } from 'svelte';
import { isAtBottom, scrollToBottom } from '../../../session/live/live-scroll.js';
import { THINKING_LEVELS } from '../../../session/chat/chat-selectors.js';
import { setupModelSelector } from './model-selector.js';
import { setupThinkingLevelSelector } from './thinking-selector.js';
import { setupSlashCommands } from './slash-command.js';
import { setupMentionAutocomplete } from './mention-autocomplete.js';
import { createContextUsageController } from './context-usage.js';
import { setupComposerExpansion } from './composer-expand.js';
import { setupWorkerStatusPolling } from './worker-status.js';
import { setupAskQuestionHandlers } from './ask-question-handler.js';
import { readComposerConfig } from './composer-config.js';
import { getComposerElements } from './composer-elements.js';
import { setupContextPopover } from './context-popover.js';
import { setupTextareaControls } from './textarea-controls.js';
import { setupAttachmentManager } from './attachment-manager.js';
import { setupCwdCopy } from './cwd-copy.js';
import { setupComposerHeightVar } from './composer-height.js';
import { createComposerSendState } from './composer-send-state.js';
import { getComposerStorage } from './composer-storage.js';
import { navigateInitialChatLeaf } from './initial-navigation.js';
import { ChatToolbarState } from './chat-toolbar-state.svelte.js';
import {
  addDraftToComposer,
  hasUnansweredSends,
  holdBackSends,
  noteArrivedSends,
  openDraft,
  returnDraft,
  sendInTurn,
  startSend,
  unansweredSends,
} from './draft-store.js';
import { setupChatSubmission } from './chat-submit.js';
import { wasDelivered } from './message-delivery.js';
import { isSameMessage, setupSteerQueue } from './steer-queue.js';
import { QueueStore } from './queue-store.svelte.js';
import { createChatSelectorLoaders } from './selector-loaders.js';
import { viewedMachineName } from '../../machines/machine-entries.js';
import { sessionRuntime } from '../../../session/session-runtime.js';
import { showToast } from '../../../shared/toast.js';
import { t } from '../../../shared/i18n.js';

export function runChatComposer({
  documentImpl = document,
  windowImpl = window,
  localEntries = [],
  leafId = '',
  urlTargetId = '',
  byId = new Map(),
  navigateTo = () => {},
  escapeHtml = (text) => String(text),
  chatApi,
  machineId,
  chatSelectors = { THINKING_LEVELS },
  modelSelector = { setupModelSelector },
  thinkingSelector = { setupThinkingLevelSelector },
  slashSelector = { setupSlashCommands },
  mentionSelector = { setupMentionAutocomplete },
  FormDataImpl = FormData,
  CustomEventImpl = CustomEvent,
  setIntervalImpl = setInterval,
  clearIntervalImpl = clearInterval,
  toolbar = new ChatToolbarState(),
  queueStore = new QueueStore(),
  extensionStatusStore = null,
  queueApi = null,
  getLiveEntries = null,
  compaction = null,
} = {}) {
  const document = documentImpl;
  const window = windowImpl;
  // Each update replaces the list, so nobody may keep it.
  const getEntries = () => getLiveEntries?.() || localEntries;
  const __piChatApi = chatApi;
  const __piChatSelectors = chatSelectors;
  const __piModelSelector = modelSelector;
  const __piThinkingSelector = thinkingSelector;
  const __piSlashSelector = slashSelector;
  const __piMentionSelector = mentionSelector;
  const FormData = FormDataImpl;
  const CustomEvent = CustomEventImpl;
  const setInterval = setIntervalImpl;
  let onWorkerModelUpdate = null;
  let currentModelForThinking = null;
  let positionPopover = () => {};
  let confirmCompactInPopover = () => false;
  const contextUsage = createContextUsageController({
    documentImpl: document,
    getEntries,
    chatApi,
    getKnownModelLabel: () => toolbar.knownModelLabel,
    positionPopover: () => positionPopover(),
    getLastCompacted: () => compaction?.lastCompacted || null,
  });
  const updateContextUsage = () => contextUsage.update();
  toolbar.updateContextUsage = updateContextUsage;

  function isMobileTextInputMode() {
    return !!(
      window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches
    );
  }

  const setChatStatus = toolbar.setStatus;
  const setModelLabel = toolbar.setModelLabel;
  const setThinkingLabel = toolbar.setThinkingLabel;
  const selectorLoaders = createChatSelectorLoaders({
    documentImpl: document,
    windowImpl: window,
    getEntries,
    chatApi: __piChatApi,
    escapeHtml,
    modelSelector: __piModelSelector,
    thinkingSelector: __piThinkingSelector,
    slashSelector: __piSlashSelector,
    mentionSelector: __piMentionSelector,
    setModelLabel,
    setChatStatus,
    setThinkingLabel,
    setKnownModelLabel: toolbar.setKnownModelLabel,
    getKnownModelLabel: toolbar.getKnownModelLabel,
    setCurrentModelForThinking: (model) => {
      currentModelForThinking = model;
    },
    setWorkerModelUpdate: (handler) => {
      onWorkerModelUpdate = handler;
    },
    getCurrentModelForThinking: () => currentModelForThinking,
    getKnownThinkingLevel: toolbar.getKnownThinkingLevel,
    setKnownThinkingLevel: toolbar.setKnownThinkingLevel,
  });

  const disposers = [contextUsage.dispose, () => compaction?.dispose?.()];

  function setupPiChatComposer() {
    const form = document.getElementById('pi-chat-composer');
    const composerConfig = readComposerConfig({ form, setChatStatus });
    if (!composerConfig.ready) return false;
    const { sessionId } = composerConfig;
    const {
      textarea,
      fileInput,
      attachButton,
      attachmentList,
      sendButton,
      cancelButton,
      shell,
      expandButton,
    } = getComposerElements({ documentImpl: document, form });

    const { update: updateComposerHeightVar, dispose: disposeComposerHeight } =
      setupComposerHeightVar({
        documentImpl: document,
        windowImpl: window,
        form,
      });
    disposers.push(disposeComposerHeight);

    // Expand/collapse the composer for larger typing area. State persists
    // per-session in localStorage.
    let attachments = { hasAttachments: () => false };
    let draft = null;
    const sendState = createComposerSendState({
      textarea,
      sendButton,
      getAttachments: () => attachments,
      setHasDraft: (hasDraft) => {
        toolbar.setHasDraft(hasDraft);
        draft?.changed(hasDraft);
      },
      setCommandDraft: (command) => {
        const changesMode = !command !== !toolbar.commandDraft;
        toolbar.setCommandDraft(command);
        // The text box has another height in command mode.
        if (changesMode) void tick().then(() => autoResizeTextarea());
      },
      setMessageDraft: toolbar.setMessageDraft,
    });
    const { updateSendEnabled, getDraftMode, setDraftMode } = sendState;
    let submission = null;
    let steerQueue = null;

    attachments = setupAttachmentManager({
      documentImpl: document,
      windowImpl: window,
      textarea,
      fileInput,
      attachButton,
      attachmentList,
      updateSendEnabled,
    });

    const textareaControls = setupTextareaControls({
      windowImpl: window,
      textarea,
      shell,
      form,
      steerDraft: () => submission?.submitDraft({ steer: true }),
      isMobileTextInputMode,
      getSlashSelector: () => _slashSelectorApi,
      getMentionSelector: () => _mentionSelectorApi,
      getThinkingSelector: () => _thinkingSelectorApi,
      getModelSelector: () => _modelSelectorApi,
      compactShortcut,
      updateSendEnabled,
      updateComposerHeight: updateComposerHeightVar,
    });
    const autoResizeTextarea = textareaControls.autoResize;

    setupComposerExpansion({
      sessionId,
      machineId,
      shell,
      expandButton,
      textarea,
      storage: getComposerStorage({ windowImpl: window }),
      onHeightChange: updateComposerHeightVar,
    });

    const draftOwner = { machineId, sessionId };
    draft = openDraft(draftOwner, {
      read: () => ({
        text: textarea?.value || '',
        files: attachments.files(),
        textAttachments: attachments.textAttachments(),
        ...getDraftMode(),
      }),
      receive: (returned, { wasBeingSent = false, lostImages = 0 } = {}) => {
        addDraftToComposer(returned, {
          textarea,
          attachments,
          autoResizeTextarea,
          updateSendEnabled,
          getDraftMode,
          setDraftMode,
        });
        // The line above the text says it too, but only while it is a command.
        const needsRunWarning = getDraftMode().mayHaveRun && !toolbar.commandDraft;
        if (!wasBeingSent && !lostImages && !needsRunWarning) return;
        const wasAtBottom = isAtBottom({ documentImpl: document, windowImpl: window });
        if (needsRunWarning) toolbar.addDraftNotice(t('command.mayHaveRun'));
        if (wasBeingSent) toolbar.addDraftNotice(t('composer.draftWasBeingSent'));
        if (lostImages) {
          toolbar.addDraftNotice(t('composer.draftImagesLost', { count: lostImages }));
        }
        // The notice must not cover the last messages, which it asks to check.
        if (wasAtBottom) {
          void tick().then(() =>
            scrollToBottom(false, { documentImpl: document, windowImpl: window }),
          );
        }
      },
      wasDelivered: (sent) =>
        sent.commandId ? submission.hasCommandStarted(sent.commandId) : hasArrived(sent),
    });
    const hasArrived = (sent) => wasDelivered(sent, { machineId, findSessionId: () => sessionId });
    const describeSend = (message) => ({
      message,
      lastEntryId: getEntries().at(-1)?.id,
      pending: queueStore.items.filter((item) => isSameMessage(item.text, message)).length,
    });
    const startSendingDraft = (sending, message) =>
      startSend(draftOwner, sending, describeSend(message));
    const trackDelivery = (message) => {
      const sent = describeSend(message);
      return () => hasArrived(sent);
    };
    const startSendingCommand = (sending, commandId) =>
      startSend(draftOwner, sending, { commandId });
    disposers.push(() => {
      draft.close();
      attachments.dispose();
    });

    function setStatus(text, cls) {
      if (text === 'idle' && hasUnansweredSends(draftOwner)) return;
      setChatStatus(text, cls);
    }

    // Ctrl+L opens the popover with the Compact button focused; Enter
    // confirms. It does not compact on the key press alone: a compaction
    // costs a model call and cannot be undone, and pi's terminal uses the
    // same keys for the model selector, so a stray press must be harmless.
    function compactShortcut() {
      if (!compaction || confirmCompactInPopover()) return;
      // No usage recorded yet, so there is no popover to open.
      showToast(t('composer.compactShortcutUnavailable'), { duration: 4000 });
    }

    submission = setupChatSubmission({
      windowImpl: window,
      form,
      textarea,
      sendButton,
      cancelButton,
      attachments,
      chatApi: __piChatApi,
      sessionId,
      setStatus,
      autoResizeTextarea,
      updateSendEnabled,
      isRunning: () => toolbar.isRunning,
      isExternalRun: () => toolbar.externalRun,
      isOffline: () => toolbar.isOffline,
      machineName: () => viewedMachineName(machineId),
      isCompacting: () => !!compaction?.isCompacting,
      isCommandRunning: () => toolbar.isCommandRunning,
      isMessageDraft: () => toolbar.isMessageDraft,
      requestCompaction: (instructions, id) => compaction?.request(instructions, id) ?? false,
      onReloaded: () => _slashSelectorApi?.forgetCommands?.(),
      queueDraft: () => steerQueue?.enqueueFromComposer(),
      startSend: startSendingDraft,
      sendInTurn: (request, options) => sendInTurn(draftOwner, request, options),
      holdBackSends: () => holdBackSends(draftOwner),
      showStopWaiting: toolbar.setStopWaiting,
      removeQueued: async (position) => queueApi?.remove(position),
      trackDelivery,
      startSendCommand: startSendingCommand,
      returnDraft: (unsent, options) => returnDraft(draftOwner, unsent, options),
      FormDataImpl: FormData,
      CustomEventImpl: CustomEvent,
    });

    disposers.push(submission.dispose);
    toolbar.changeToCommand = () => {
      setDraftMode({ ...getDraftMode(), isCommand: true });
      updateSendEnabled();
      textarea.focus();
    };
    toolbar.sendAsMessage = () => void submission.submitDraft({ asMessage: true });

    const askQuestionHandlers = setupAskQuestionHandlers({
      documentImpl: document,
      sendChatMessage: submission.sendChatMessage,
    });
    disposers.push(askQuestionHandlers.dispose);

    steerQueue = setupSteerQueue({
      windowImpl: window,
      store: queueStore,
      textarea,
      attachments,
      sendChatMessage: submission.sendChatMessage,
      autoResizeTextarea,
      updateSendEnabled,
      queueApi,
      getLiveEntries,
      compactBlocked: () => compaction?.blockedMessage || '',
      startSend: startSendingDraft,
      sendInTurn: (request, options) => sendInTurn(draftOwner, request, options),
      trackDelivery,
      returnDraft: (unsent) => returnDraft(draftOwner, unsent),
    });
    disposers.push(steerQueue.dispose);

    const workerStatus = setupWorkerStatusPolling({
      windowImpl: window,
      chatApi: __piChatApi,
      sessionId,
      machineId,
      setStatus,
      setStatusStale: toolbar.setStatusStale,
      unansweredSends: () => unansweredSends(draftOwner),
      noteArrivedSends: (asked, arrived) => noteArrivedSends(draftOwner, asked, arrived),
      setModelLabel,
      setThinkingLabel,
      updateContextUsage,
      getKnownModelLabel: toolbar.getKnownModelLabel,
      setKnownModelLabel: toolbar.setKnownModelLabel,
      getKnownThinkingLevel: toolbar.getKnownThinkingLevel,
      setKnownThinkingLevel: toolbar.setKnownThinkingLevel,
      setExternalRun: toolbar.setExternalRun,
      setOwnRun: toolbar.setOwnRun,
      setExtensionStatuses: extensionStatusStore?.replace,
      setCompaction: compaction?.applyStatus,
      setCommands: (commands) => sessionRuntime.commands?.apply(commands),
      setStartError: toolbar.setStartError,
      setSendError: toolbar.setSendError,
      setJobLeft: toolbar.setJobLeft,
      getWorkerModelUpdate: () => onWorkerModelUpdate,
      setIntervalImpl: setInterval,
      clearIntervalImpl,
      CustomEventImpl: CustomEvent,
    });
    disposers.push(workerStatus.dispose);
    submission.setRefreshWorkerStatus(workerStatus.refresh);
    compaction?.setRefreshStatus(workerStatus.refresh);

    const contextPopover = setupContextPopover({
      documentImpl: document,
      windowImpl: window,
      updateContextUsage,
      // Blocked (say, a response is running): keep the popover and its reason.
      onCompact: () => {
        if (compaction?.blockedReason) return false;
        void submission.sendChatMessage('/compact', []);
        return true;
      },
    });
    disposers.push(contextPopover.dispose);
    positionPopover = contextPopover.position;
    confirmCompactInPopover = contextPopover.confirmCompact;

    return true;
  }

  let _modelSelectorApi = null;
  let _thinkingSelectorApi = null;
  let _slashSelectorApi = null;
  let _mentionSelectorApi = null;

  function initPiChatControls() {
    setupCwdCopy({ documentImpl: document, windowImpl: window });
    if (!setupPiChatComposer()) return;

    _modelSelectorApi = selectorLoaders.loadModelSelector();
    _thinkingSelectorApi = selectorLoaders.loadThinkingSelector();
    _slashSelectorApi = selectorLoaders.loadSlashSelector();
    _mentionSelectorApi = selectorLoaders.loadMentionSelector();
    for (const selector of [
      _modelSelectorApi,
      _thinkingSelectorApi,
      _slashSelectorApi,
      _mentionSelectorApi,
    ]) {
      disposers.push(() => selector?.dispose?.());
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPiChatControls);
  } else {
    initPiChatControls();
  }

  navigateInitialChatLeaf({ entries: getEntries(), leafId, urlTargetId, byId, navigateTo });

  // Document/window listeners and the status poll outlive the {#key sessionId}
  // remount, so they must be torn down or they keep acting on the old session.
  return function dispose() {
    document.removeEventListener('DOMContentLoaded', initPiChatControls);
    for (const disposeController of disposers.splice(0)) disposeController?.();
  };
}
