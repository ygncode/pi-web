import { showToast } from '../../../shared/toast.js';
import { t } from '../../../shared/i18n.js';
import { addDraftToComposer } from './draft-store.js';
import { COMPACTING_STATUS_CLASS } from './chat-toolbar-state.svelte.js';
import { parseBashCommand } from './bash-command.js';
import { isReloadCommand, parseCompactCommand } from './slash-command.js';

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
  isCompacting = () => false,
  isCommandRunning = () => false,
  requestCompaction = async () => false,
  onReloaded = () => {},
  queueDraft = () => {},
  FormDataImpl = FormData,
  CustomEventImpl = CustomEvent,
  notify = (message) => showToast(message, { duration: 4000 }),
  // Takes back a draft that was not sent, also after this composer is gone.
  returnDraft = (draft) =>
    addDraftToComposer(draft, { textarea, attachments, autoResizeTextarea, updateSendEnabled }),
} = {}) {
  let disposed = false;
  let refreshWorkerStatus = async () => {};

  if (cancelButton) {
    cancelButton.addEventListener('click', async () => {
      cancelButton.disabled = true;
      setStatus('cancelling', 'running');
      try {
        const response = await chatApi.cancelChat(sessionId);
        const data = await response.json().catch(() => ({}));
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
        setStatus(error.message || String(error), 'error');
      } finally {
        cancelButton.disabled = false;
      }
    });
  }

  // Every send from this page goes through here: the composer, "send now" on
  // a queued row, and question answers.
  async function sendChatMessage(message, files = attachments.files()) {
    if (!message && files.length === 0) {
      setStatus('message or image required', 'error');
      return false;
    }
    // "/compact [instructions]" compacts. It is never sent as a message: pi
    // would hand the text to the model. No pending bubble either.
    const compactCommand = parseCompactCommand(message);
    if (compactCommand) {
      if (files.length > 0) {
        notify(t('composer.compactNoImages'));
        return false;
      }
      return requestCompaction(compactCommand.customInstructions);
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
    if (!heldForCompaction && !reload && !disposed) {
      windowImpl.dispatchEvent(
        new CustomEventImpl('pi-chat-message-sent', { detail: { message, steer } }),
      );
    }
    try {
      const response = await chatApi.sendChat(sessionId, body);
      const data = await response.json();
      if (reload && response.status === 409) {
        notify(t(isCommandRunning() ? 'command.blocksThis' : 'composer.reloadBlocked'));
        void refreshWorkerStatus();
        return false;
      }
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
      setStatus(error.message || String(error), 'error');
      return false;
    } finally {
      delete sendButton.dataset.sending;
      sendButton.disabled = false;
      updateSendEnabled();
    }
  }

  async function runCommand(command) {
    try {
      const response = await chatApi.runBash(sessionId, command);
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const reasons = {
          bash: 'command.alreadyRunning',
          compacting: 'command.blockedCompacting',
          external: 'command.blockedExternal',
        };
        const reason =
          response.status === 404 && !data.error ? 'command.needsUpdate' : reasons[data.reason];
        notify(reason ? t(reason) : t('command.failed', { error: data.error || response.status }));
        return false;
      }
      if (disposed) return true;
      windowImpl.dispatchEvent(new CustomEventImpl('pi-command-started', { detail: data.bash }));
      void refreshWorkerStatus();
      return true;
    } catch (error) {
      notify(t('command.failed', { error: error.message || String(error) }));
      return false;
    }
  }

  // While a run is active the draft is queued for after it, unless the user asks
  // to steer: then it is sent now and the server folds it into the active turn.
  // A command runs at once, also beside a response, as in pi's terminal. Only here:
  // a queued message or an answer that starts with "!" stays a message.
  async function submitDraft({ steer = false, asMessage = false } = {}) {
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
    const command = asMessage ? null : parseBashCommand(typed);
    if (command) {
      if (textAttachmentsToSend.length + filesToSend.length > 0) {
        notify(t('command.noAttachments'));
        return;
      }
      textarea.value = '';
      autoResizeTextarea();
      updateSendEnabled();
      if (!(await runCommand(command))) returnDraft({ text: typed });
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
    textarea.value = '';
    attachments.clear();
    autoResizeTextarea();
    updateSendEnabled();

    const sent = await sendChatMessage(message, filesToSend);
    if (!sent) {
      returnDraft({ text: typed, files: filesToSend, textAttachments: textAttachmentsToSend });
    }
  }

  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    void submitDraft();
  });

  return {
    submitDraft,
    sendChatMessage,
    setRefreshWorkerStatus: (fn) => {
      refreshWorkerStatus = typeof fn === 'function' ? fn : async () => {};
    },
    // Requests under way go on, but no longer touch the page.
    dispose: () => {
      disposed = true;
    },
  };
}
