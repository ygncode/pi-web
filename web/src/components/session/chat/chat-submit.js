import { showToast } from '../../../shared/toast.js';
import { t } from '../../../shared/i18n.js';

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
  queueDraft = () => {},
  FormDataImpl = FormData,
  CustomEventImpl = CustomEvent,
  notify = (message) => showToast(message, { duration: 4000 }),
} = {}) {
  let refreshWorkerStatus = async () => {};

  if (cancelButton) {
    cancelButton.addEventListener('click', async () => {
      cancelButton.disabled = true;
      setStatus('cancelling', 'running');
      try {
        const response = await chatApi.cancelChat(sessionId);
        const data = await response.json().catch(() => ({}));
        if (data.external) {
          notify(t('composer.cancelExternalRun'));
          setStatus('running', 'running');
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

  async function sendChatMessage(message, files = attachments.files()) {
    if (!message && files.length === 0) {
      setStatus('message or image required', 'error');
      return false;
    }
    const body = new FormDataImpl();
    body.set('message', message);
    for (const file of files) body.append('images', file);
    sendButton.dataset.sending = '1';
    sendButton.disabled = true;
    const steer = isRunning() && !isExternalRun();
    setStatus('sending', 'running');
    windowImpl.dispatchEvent(
      new CustomEventImpl('pi-chat-message-sent', { detail: { message, steer } }),
    );
    try {
      const response = await chatApi.sendChat(sessionId, body);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'chat request failed');
      setStatus(data.status || 'queued', 'running');
      if (data.external) {
        // A terminal pi is running this session, so the server parked the
        // message in the chat queue instead of sending it now.
        notify(t('composer.queuedBehindExternalRun'));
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

  // While a run is active the draft is queued for after it, unless the user asks
  // to steer: then it is sent now and the server folds it into the active turn.
  async function submitDraft({ steer = false } = {}) {
    const typed = textarea.value.trim();
    const filesToSend = attachments.files().slice();
    const textAttachmentsToSend = attachments.textAttachments().slice();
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
      textarea.value = typed;
      attachments.restore({ files: filesToSend, textAttachments: textAttachmentsToSend });
      autoResizeTextarea();
      updateSendEnabled();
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
  };
}
