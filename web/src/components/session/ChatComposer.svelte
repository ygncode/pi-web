<script module>
  import { t } from '../../shared/i18n.js';
  import { shortcutLabel } from '../../shared/keybindings.js';
  import { runChatComposer } from './chat/chat-composer-runtime.js';
  // runChatComposer is the live-only DOM/runtime glue (used by onMount below).
  // Re-exported so existing imports and tests can reach it via this module.
  // eslint-disable-next-line no-import-assign -- re-export of an imported binding; false positive across module/instance scripts
  export { runChatComposer };
</script>

<script>
  import { onMount, tick, untrack } from 'svelte';
  import { isAtBottom, scrollToBottom } from '../../session/live/live-scroll.js';
  import { escapeHtml } from '../../session/render/session-format.js';
  import { sessionRuntime } from '../../session/session-runtime.js';
  import { getSessionModel } from '../../session/session-context.js';
  import { getSessionRuntime } from '../../session/session-runtime-context.js';
  import { focusOpenedSession } from '../../session/open-focus.js';
  import { hasSeveralMachines, viewedMachineName } from '../machines/machine-entries.js';
  import { createChatApi } from '../../session/chat/chat-api.js';
  import { icon, MessageSquare, Terminal } from '../../shared/icons.js';
  import { viewMachine } from '../../shared/view-machine.svelte.js';
  import { pageUrl } from '../../shared/machine.js';
  import { handleNavClick } from '../../shared/navigation.js';
  import { machineSessions } from '../../index/machine-sessions.svelte.js';
  import { isFlowOpen } from '../../session/swarm-flow.svelte.js';
  import MachineUnavailable from '../machines/MachineUnavailable.svelte';
  import GitFooter from './GitFooter.svelte';
  import ChatExpandButton from './chat/ChatExpandButton.svelte';
  import ChatSelectorPopups from './chat/ChatSelectorPopups.svelte';
  import ChatToolbar from './chat/ChatToolbar.svelte';
  import ContextUsage from './chat/ContextUsage.svelte';
  import DraftNotice from './chat/DraftNotice.svelte';
  import ExtensionStatusBar from './chat/ExtensionStatusBar.svelte';
  import QueuePanel from './chat/QueuePanel.svelte';
  import TextAttachmentModal from './chat/TextAttachmentModal.svelte';
  import { ChatToolbarState } from './chat/chat-toolbar-state.svelte.js';
  import { QueueStore } from './chat/queue-store.svelte.js';
  import { ExtensionStatusStore } from './chat/extension-status-store.svelte.js';
  import { CompactionState } from './chat/compaction-state.svelte.js';
  import { createQueueApi } from './chat/queue-api.js';
  import { listWithoutKept } from './chat/stopped-copies.js';

  let {
    sessionId = '',
    chatAvailable = true,
    chatDisabledReason = '',
    cwd = '',
    modelLabel = '',
    // The change to it can be older than the entries a long session opens with.
    thinkingLevel = '',
    // The machine went away while this chat was open.
    offline = false,
    onRetry = () => {},
  } = $props();

  const machineId = viewMachine();
  const machineName = $derived(viewedMachineName(machineId));
  const chatApi = createChatApi({ machineId });
  const row = $derived(machineSessions(machineId).index.session(sessionId));
  const sessionModel = getSessionModel();
  // The chat knows of the first message before the list does. A "!" command is none.
  const isNewSwarm = $derived(
    !!row?.lead &&
      !!sessionModel &&
      !sessionModel.isOutlineMissing &&
      !sessionModel.mergedEntries.some((entry) => entry.message?.role === 'user'),
  );
  const rulesHref = pageUrl('/settings?section=swarm', machineId);
  // Those on other machines are not in the list, but make it a lead.
  const hasStartedOthers = $derived(
    !!row?.lead || machineSessions(machineId).index.startedFrom(sessionId).length > 0,
  );

  // Reactive toolbar state owned here so the live runtime can mutate it while
  // <ChatToolbar> renders from it.
  const toolbar = new ChatToolbarState();
  untrack(() => {
    toolbar.setKnownThinkingLevel(thinkingLevel);
    toolbar.setThinkingLabel(thinkingLevel);
  });
  $effect.pre(() => {
    toolbar.isOffline = offline;
    // The notice must not cover the end of the chat.
    if (!offline || !isAtBottom()) return;
    void tick().then(() => scrollToBottom(false));
  });
  // Reactive queue panel state — shared with chat-composer-runtime so its
  // steer/queue glue mutates the same items <QueuePanel> renders. The queued
  // items live on the server (chat_queue table); we hydrate on mount and
  // re-fetch on SSE 'queue' events so other tabs (and the autonomous
  // backend drainer) stay in sync.
  const queueApi = untrack(() =>
    sessionId
      ? createQueueApi({
          sessionId,
          machineId,
          fetchImpl: typeof window !== 'undefined' ? window.fetch.bind(window) : undefined,
        })
      : null,
  );
  const queueStore = untrack(
    () =>
      new QueueStore({
        api: queueApi && {
          ...queueApi,
          list: () => listWithoutKept({ machineId, sessionId }, sessionId, queueApi),
        },
      }),
  );
  const extensionStatusStore = new ExtensionStatusStore({
    sessionId: untrack(() => sessionId),
    machineId,
  });
  const compaction = untrack(
    () => new CompactionState({ sessionId, chatApi, toolbar, chatAvailable }),
  );

  $effect(() => {
    const { statusText, statusClass, isRunning, isCompacting, isStatusStale, isOwnRun } = toolbar;
    const isKnown = statusText && (statusText === 'idle' || !statusClass.includes('error'));
    const state = isRunning && !isCompacting ? 'running' : isKnown ? 'idle' : 'unknown';
    const shownState = !chatAvailable ? 'idle' : isStatusStale ? 'unknown' : state;
    untrack(() => sessionRuntime.activity?.setRunState(shownState, { isOwnRun }));
  });

  // The composer runtime lives in <script module> (runChatComposer). It reads the
  // shared model + navigateTo (owned by SessionPage runtime context) at mount —
  // both are ready before this onMount. <LiveReload> mounts first, so its
  // pi-chat-message-sent listener is attached before the user can send. Live-only.
  onMount(() => {
    const target = window;
    const runtime = getSessionRuntime();
    const model = runtime.model;
    globalThis.__PI_TEST_CHAT_COMPOSER_HOOK__?.();
    const disposeChatComposer = runChatComposer({
      documentImpl: document,
      windowImpl: target,
      localEntries: model?.entries || [],
      leafId: model?.leafId || '',
      urlTargetId: model?.urlTargetId || '',
      byId: model?.byId || new Map(),
      // Live getter: steer-queue uses this on every pi-session-reload to look
      // for a matching user entry and clear the corresponding steer chip once
      // pi has folded the steer into the conversation.
      getLiveEntries: () => (model ? model.entries : []),
      navigateTo: runtime.navigateTo,
      escapeHtml,
      chatApi,
      machineId,
      FormDataImpl: target.FormData,
      CustomEventImpl: target.CustomEvent,
      setIntervalImpl: target.setInterval.bind(target),
      clearIntervalImpl: target.clearInterval.bind(target),
      toolbar,
      queueStore,
      extensionStatusStore,
      queueApi,
      compaction,
    });
    focusOpenedSession({ sessionId, machineId });

    // Initial hydration from the server-side queue + subscribe to SSE 'queue'
    // events so changes from the autonomous drainer (or another tab) show up
    // immediately. The EventSource is shared with <LiveReload> — both attach
    // their own listeners.
    void queueStore.refresh?.();
    const onQueueEvent = () => queueStore.refresh?.();
    target.addEventListener('pi-queue-event', onQueueEvent);
    return () => {
      target.removeEventListener('pi-queue-event', onQueueEvent);
      disposeChatComposer();
    };
  });
</script>

<form
  id="pi-chat-composer"
  class="pi-chat-composer"
  data-session-id={sessionId}
  data-chat-available={chatAvailable}
  data-chat-disabled-reason={chatDisabledReason}
>
  <input
    id="pi-chat-images"
    name="images"
    type="file"
    accept="image/*"
    multiple
    hidden
    disabled={!chatAvailable}
  />
  {#if offline}<MachineUnavailable code="machine_offline" compact {onRetry} />{/if}
  {#if (hasStartedOthers || row?.paused || row?.held) && !isFlowOpen(machineId, sessionId)}
    {#await import('./SwarmQuestions.svelte') then { default: SwarmQuestions }}
      <SwarmQuestions {sessionId} {machineId} />
    {/await}
  {/if}
  <QueuePanel store={queueStore} />
  <ExtensionStatusBar store={extensionStatusStore} />
  {#if toolbar.startError}
    <div class="pi-chat-start-error" role="alert">
      {t('composer.scheduleStartError', { error: toolbar.startError })}
    </div>
  {/if}
  {#if toolbar.sendError}
    <div class="pi-chat-start-error" role="alert">
      {t('composer.sendError', { error: toolbar.sendError })}
    </div>
  {/if}
  {#if isNewSwarm}
    <p class="swarm-new-hint">
      {t('swarm.newHint')}
      <a href={rulesHref} onclick={(event) => handleNavClick(event, rulesHref)}
        >{t('swarm.readRules')}</a
      >
    </p>
  {/if}
  <DraftNotice notices={toolbar.draftNotices} />
  <DraftNotice notices={toolbar.isStopWaiting ? [t('composer.stopNoAnswer')] : []} />
  <DraftNotice notices={toolbar.isJobLeft ? [t('composer.jobLeft')] : []} />
  <div class="pi-chat-shell" class:command-mode={toolbar.commandDraft}>
    <ChatExpandButton {chatAvailable} />
    {#if cwd}<div class="pi-chat-toolbar pi-chat-cwd-bar">
        {#if machineId || hasSeveralMachines()}<span class="pi-chat-machine" data-composer-machine
            >{t('machines.runningOn', { name: machineName })}</span
          >{/if}<span class="pi-chat-cwd" title={t('composer.copyPath')} data-cwd={cwd}
          >cwd: {cwd}</span
        ><span class="pi-chat-focus-shortcut"
          >{t('composer.focusShortcut', { key: shortcutLabel('focus-composer') })}</span
        >
      </div>{/if}
    {#if !chatAvailable}<div class="pi-chat-disabled-notice">{chatDisabledReason}</div>{/if}
    <div aria-live="polite">
      {#if toolbar.commandDraft}
        <div class="pi-chat-command-mode">
          <!-- eslint-disable-next-line svelte/no-at-html-tags -- trusted: Lucide icon SVG -->
          {@html icon(Terminal, { size: 14 })}
          <span class="pi-chat-command-mode-text"
            ><strong>{t('command.mode')}</strong>
            {toolbar.commandDraft.mayHaveRun
              ? t('command.mayHaveRun')
              : toolbar.commandDraft.excludeFromContext
                ? t('command.modeNotShared')
                : t('command.modeShared')}</span
          >
          <button type="button" onclick={() => toolbar.sendAsMessage()}
            >{t('command.sendAsMessage')}</button
          >
        </div>
      {:else if toolbar.isMessageDraft}
        <div class="pi-chat-command-mode">
          <!-- eslint-disable-next-line svelte/no-at-html-tags -- trusted: Lucide icon SVG -->
          {@html icon(MessageSquare, { size: 14 })}
          <span class="pi-chat-command-mode-text"><strong>{t('command.messageMode')}</strong></span>
          <button type="button" onclick={() => toolbar.changeToCommand()}
            >{t('command.changeToCommand')}</button
          >
        </div>
      {/if}
    </div>
    <textarea
      id="pi-chat-message"
      name="message"
      rows="1"
      autocomplete="off"
      spellcheck={!toolbar.commandDraft}
      autocapitalize={toolbar.commandDraft ? 'off' : undefined}
      autocorrect={toolbar.commandDraft ? 'off' : undefined}
      placeholder={t('composer.placeholder')}
      disabled={!chatAvailable}
    ></textarea>
    <div id="pi-chat-attachments" class="pi-chat-attachments"></div>
    <ChatSelectorPopups />
    <ChatToolbar {chatAvailable} {toolbar} {modelLabel} />
    <ContextUsage popover {compaction} />
    <div class="sr-only" role="status" aria-live="polite">{compaction.announcement}</div>
  </div>
  <TextAttachmentModal />
  <GitFooter {sessionId} />
</form>
