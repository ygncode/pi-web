import { showToast } from '../../../shared/toast.js';
import { t } from '../../../shared/i18n.js';
import { isServiceMode } from '../../../shared/line-events.js';
import { addDraftToComposer } from './draft-store.js';
import { createDoubleTapCheck } from './double-tap.js';
import { isRefusal } from './message-delivery.js';
import { stoppedSteersDraft } from './steer-queue.js';
import { copyName } from './stopped-copies.js';
import { createWaitingStop } from './waiting-stop.js';
import { COMMAND_STATUS_CLASS, COMPACTING_STATUS_CLASS } from './chat-toolbar-state.svelte.js';
import { parseBashCommand } from './bash-command.js';
import { isReloadCommand, parseCompactCommand } from './slash-command.js';

// Of the website, from another browser. The page itself goes on showing the chat.
const isSignedOut = ({ status }) => status === 401 && isServiceMode();

export function setupChatSubmission({
  windowImpl = window,
  form,
  textarea,
  sendButton,
  cancelButton,
  attachments,
  chatApi,
  sessionId = '',
  setStatus = () => {},
  autoResizeTextarea = () => {},
  updateSendEnabled = () => {},
  isRunning = () => false,
  isExternalRun = () => false,
  isOffline = () => false,
  machineName = () => '',
  isCompacting = () => false,
  isCommandRunning = () => false,
  isMessageDraft = () => false,
  requestCompaction = async () => false,
  onReloaded = () => {},
  queueDraft = () => {},
  FormDataImpl = FormData,
  CustomEventImpl = CustomEvent,
  notify = (message) => showToast(message, { duration: 4000 }),
  // Keeps the draft in case the app dies before the answer, see draft-store.js.
  startSend = () => () => {},
  // Finds out whether a message without an answer arrived, see message-delivery.js.
  trackDelivery = () => async () => false,
  startSendCommand = () => () => {},
  // Makes a request once it may leave, and takes back those that wait, see draft-store.js.
  sendInTurn = (request) => request(''),
  holdBackSends = () => [],
  showStopWaiting = () => {},
  // Deletes a message from the session's queue on the server.
  removeQueued = async () => {},
  // Takes back a draft that was not sent, also after this composer is gone.
  returnDraft = (draft) =>
    addDraftToComposer(draft, { textarea, attachments, autoResizeTextarea, updateSendEnabled }),
} = {}) {
  let disposed = false;
  let refreshWorkerStatus = async () => {};
  const waitingStop = createWaitingStop({ showWaiting: showStopWaiting });
  let stopCount = 0;
  // After a Stop only the server knows what became of a request that was on its way.
  async function sendAndCheckStop(request, options) {
    const stopsBefore = stopCount;
    try {
      return await sendInTurn(request, options);
    } finally {
      if (stopCount !== stopsBefore) void refreshWorkerStatus();
    }
  }
  const onRunEvent = (event) => waitingStop.onRun(event.detail?.state);
  windowImpl.addEventListener('pi-run-event', onRunEvent);

  // The server keeps them in the queue, as pi has forgotten them. Only what is safe on
  // this device may go there.
  async function takeBack(steers) {
    const copies = steers
      .filter(({ position }) => position)
      .map((steer) => copyName(sessionId, steer));
    if (!(await returnDraft(stoppedSteersDraft(steers), { copies }))) return;
    for (const { position } of steers) {
      if (position) await removeQueued(position).catch(() => {});
    }
  }

  const { isSecondTap, forget: forgetTap } = createDoubleTapCheck();
  textarea?.addEventListener('input', forgetTap);
  // Capture: the popovers of the composer keep their clicks from bubbling up to here.
  form?.addEventListener(
    'click',
    ({ target }) => {
      if (!sendButton?.contains(target) && !cancelButton?.contains(target)) forgetTap();
    },
    { capture: true },
  );
  sendButton?.addEventListener('click', (event) => {
    if (isSecondTap(event, 'send')) event.preventDefault();
  });

  if (cancelButton) {
    cancelButton.addEventListener('click', async (event) => {
      if (isSecondTap(event, 'stop')) return;
      cancelButton.disabled = true;
      setStatus('cancelling', 'running');
      stopCount++;
      const unanswered = holdBackSends();
      try {
        const response = await waitingStop.send((signal) =>
          chatApi.cancelChat(sessionId, { signal, unanswered }),
        );
        const data = await response.json().catch(() => ({}));
        if (data.steers?.length) void takeBack(data.steers);
        if (disposed) return;
        if (data.external) {
          notify(t('composer.cancelExternalRun'));
          setStatus('running', 'running');
          refreshWorkerStatus();
          return;
        }
        if (data.compacting) {
          // pi before 0.85.0 cannot cancel a compaction: it is still running.
          notify(t('composer.compactCannotCancel'));
          setStatus(t('composer.compactingStatus'), COMPACTING_STATUS_CLASS);
          refreshWorkerStatus();
          return;
        }
        if (!response.ok) throw new Error(data.error || 'cancel failed');
        setStatus('idle', '');
        refreshWorkerStatus();
      } catch (error) {
        if (error.isDropped) refreshWorkerStatus();
        else setStatus(error.message || String(error), 'error');
        // What Stop took back from pi is there when its answer got lost.
        windowImpl.dispatchEvent(new CustomEventImpl('pi-queue-event'));
      } finally {
        cancelButton.disabled = false;
      }
    });
  }

  function isRefusedOffline() {
    if (!isOffline()) return false;
    notify(t('composer.machineOffline', { name: machineName() }));
    return true;
  }

  // Every send from this page goes through here: the composer, "send now" on
  // a queued row, and question answers.
  // `onNoAnswer` is called when nobody can tell whether it reached the server.
  async function sendChatMessage(
    message,
    files = attachments.files(),
    { onNoAnswer = () => notify(t('composer.draftWasBeingSent')) } = {},
  ) {
    if (!message && files.length === 0) {
      setStatus('message or image required', 'error');
      return false;
    }
    if (isRefusedOffline()) return false;
    // "/compact [instructions]" compacts. It is never sent as a message: pi
    // would hand the text to the model. No pending bubble either.
    const compactCommand = parseCompactCommand(message);
    if (compactCommand) {
      if (files.length > 0) {
        notify(t('composer.compactNoImages'));
        return false;
      }
      try {
        return await sendAndCheckStop((id) =>
          requestCompaction(compactCommand.customInstructions, id),
        );
      } catch (error) {
        if (!error.isHeldBack) throw error;
        notify(t('composer.compactCancelled'));
        return false;
      } finally {
        void refreshWorkerStatus();
      }
    }
    const body = new FormDataImpl();
    body.set('message', message);
    for (const file of files) body.append('images', file);
    sendButton.dataset.sending = '1';
    sendButton.disabled = true;
    // pi takes no prompts while it compacts, so the server queues the message
    // for afterwards: it is neither a steer nor the start of a run, and the
    // queue panel shows it instead of a pending bubble.
    const heldForCompaction = isCompacting();
    const steer = isRunning() && !isExternalRun();
    setStatus('sending', 'running');
    // "/reload" is not a message either: the server starts pi again.
    const reload = isReloadCommand(message);
    const showsAsSent = !heldForCompaction && !reload && !disposed;
    const hasArrived = trackDelivery(message);
    if (showsAsSent) {
      windowImpl.dispatchEvent(
        new CustomEventImpl('pi-chat-message-sent', { detail: { message, steer } }),
      );
    }
    let isRefused = false;
    try {
      const response = await sendAndCheckStop((id) => {
        body.set('sendId', id);
        return chatApi.sendChat(sessionId, body);
      });
      const data = await response.json();
      isRefused = isRefusal(response, data);
      if (data.stopped) throw Object.assign(new Error(data.error), { isHeldBack: true });
      if (reload && response.status === 409) {
        notify(t(isCommandRunning() ? 'command.blocksThis' : 'composer.reloadBlocked'));
        void refreshWorkerStatus();
        return false;
      }
      if (isSignedOut(response)) notify(t('service.signedOut'));
      if (!response.ok) throw new Error(data.error || 'chat request failed');
      if (disposed) return true;
      if (data.status === 'reloaded') {
        setStatus('idle', '');
        notify(t('composer.reloaded'));
        onReloaded();
        void refreshWorkerStatus();
        return true;
      }
      setStatus(data.status || 'queued', 'running');
      if (data.external) {
        // A terminal pi is running this session, so the server parked the
        // message in the chat queue instead of sending it now.
        notify(t('composer.queuedBehindExternalRun'));
        windowImpl.dispatchEvent(new CustomEventImpl('pi-chat-message-queued'));
      }
      if (data.compacting) {
        notify(t('composer.queuedBehindCompaction'));
        windowImpl.dispatchEvent(new CustomEventImpl('pi-chat-message-queued'));
      }
      return true;
    } catch (error) {
      const mayHaveArrived = !isRefused && !error.isHeldBack;
      if (mayHaveArrived && (await hasArrived())) {
        void refreshWorkerStatus();
        return true;
      }
      // Stop has a status of its own.
      if (!error.isHeldBack) setStatus(error.message || String(error), 'error');
      if (showsAsSent && !disposed) {
        windowImpl.dispatchEvent(
          new CustomEventImpl('pi-chat-message-failed', { detail: { message, steer } }),
        );
      }
      if (mayHaveArrived) onNoAnswer();
      return false;
    } finally {
      delete sendButton.dataset.sending;
      sendButton.disabled = false;
      updateSendEnabled();
    }
  }

  // The status names the last command that started, also when it is over already.
  async function hasCommandStarted(id) {
    try {
      const response = await chatApi.getWorkerStatus(sessionId);
      return response.ok && (await response.json()).lastBashId === id;
    } catch {
      return false;
    }
  }

  // 'started', 'unknown' when the answer got lost, so that it may have run, or 'refused',
  // also when Stop held it back.
  async function runCommand(command, id) {
    let response = null;
    let data = {};
    try {
      response = await sendAndCheckStop(
        () => {
          // Shows Stop.
          if (!isRunning()) setStatus(t('command.status'), COMMAND_STATUS_CLASS);
          return chatApi.runBash(sessionId, { ...command, id });
        },
        { id },
      );
      data = await response.json().catch(() => ({}));
    } catch (error) {
      if (error.isHeldBack) data.stopped = true;
      // No answer.
    }
    if (data.stopped) {
      notify(t('command.stoppedBeforeStart'));
      return 'refused';
    }
    const isAnswered = response && (response.ok || isRefusal(response, data));
    if (!isAnswered && !(await hasCommandStarted(id))) {
      notify(t('command.mayHaveRun'));
      return 'unknown';
    }
    if (isAnswered && !response.ok) {
      const reasons = {
        bash: 'command.alreadyRunning',
        compacting: 'command.blockedCompacting',
        external: 'command.blockedExternal',
      };
      const reason = isSignedOut(response)
        ? 'service.signedOut'
        : response.status === 404 && !data.error
          ? 'command.needsUpdate'
          : reasons[data.reason];
      notify(reason ? t(reason) : t('command.failed', { error: data.error || response.status }));
      return 'refused';
    }
    if (disposed) return 'started';
    if (data.bash) {
      windowImpl.dispatchEvent(new CustomEventImpl('pi-command-started', { detail: data.bash }));
    }
    void refreshWorkerStatus();
    return 'started';
  }

  // While a run is active the draft is queued for after it, unless the user asks
  // to steer: then it is sent now and the server folds it into the active turn.
  // A command runs at once, also beside a response, as in pi's terminal. Only here:
  // a queued message or an answer that starts with "!" stays a message.
  async function submitDraft({ steer = false, asMessage = false } = {}) {
    if (isRefusedOffline()) return;
    const typed = textarea.value.trim();
    const filesToSend = attachments.files().slice();
    const textAttachmentsToSend = attachments.textAttachments().slice();
    // Checked on what was typed, before attachments are composed in: quoted
    // text goes in front, and "> quote … /compact" is no longer recognised as
    // the command by anything downstream, so the model would get all of it.
    if (parseCompactCommand(typed) && textAttachmentsToSend.length > 0) {
      notify(t('composer.compactNoAttachments'));
      return;
    }
    if (isReloadCommand(typed) && textAttachmentsToSend.length + filesToSend.length > 0) {
      notify(t('composer.reloadNoAttachments'));
      return;
    }
    const command = asMessage || isMessageDraft() ? null : parseBashCommand(typed);
    if (command) {
      if (textAttachmentsToSend.length + filesToSend.length > 0) {
        notify(t('command.noAttachments'));
        return;
      }
      // Not crypto.randomUUID(): browsers have it only on https.
      const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
      // Until there is an answer, it may have run.
      const endSend = startSendCommand({ text: typed, isCommand: true, mayHaveRun: true }, id);
      textarea.value = '';
      autoResizeTextarea();
      updateSendEnabled();
      const outcome = await runCommand(command, id);
      if (outcome !== 'started') void refreshWorkerStatus();
      const isUnknown = outcome === 'unknown';
      endSend({ mayHaveArrived: isUnknown });
      if (outcome !== 'started') {
        returnDraft({ text: typed, isCommand: true, mayHaveRun: isUnknown });
      }
      return;
    }
    const message = attachments.composeMessage(typed);
    if (!message && filesToSend.length === 0) {
      if (isRunning()) return;
      setStatus('message or image required', 'error');
      return;
    }
    if (isRunning() && !steer) {
      queueDraft();
      return;
    }

    // Optimistically move the draft out of the composer immediately. If the
    // request fails before pi accepts it, restore the draft so the user can retry.
    const draft = { text: typed, files: filesToSend, textAttachments: textAttachmentsToSend };
    const endSend = startSend(draft, message);
    textarea.value = '';
    attachments.clear();
    autoResizeTextarea();
    updateSendEnabled();

    let mayHaveArrived = false;
    const sent = await sendChatMessage(message, filesToSend, {
      onNoAnswer: () => (mayHaveArrived = true),
    });
    endSend({ mayHaveArrived });
    if (!sent) returnDraft(draft);
  }

  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    void submitDraft();
  });

  return {
    submitDraft,
    hasCommandStarted,
    sendChatMessage,
    setRefreshWorkerStatus: (fn) => {
      refreshWorkerStatus = typeof fn === 'function' ? fn : async () => {};
    },
    // Requests under way go on, but no longer touch the page.
    dispose: () => {
      disposed = true;
      windowImpl.removeEventListener('pi-run-event', onRunEvent);
    },
  };
}
