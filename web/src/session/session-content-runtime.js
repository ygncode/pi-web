// Live wiring for the message pane (#messages). <SessionContent> renders
// model.activePath as <SessionEntry> components and runs afterRender(container)
// after each (re)render; this supplies that afterRender hook (toggle state +
// lazy highlight), the per-message copy/fork/label delegated handler, and the
// download-JSONL action (streams the stored file from /api/session/raw). Also
// builds the sessionFormat object setupSessionUi needs.

import { apiUrl, pageUrl } from '../shared/machine.js';
import { setIconElement, Loader } from '../shared/icons.js';
import { t } from '../shared/i18n.js';
import { confirmDialog, settleConfirm } from '../shared/confirm-dialog.svelte.js';
import { showToast } from '../shared/toast.js';
import { addressNamesSession } from './session-address.js';
import { openLabel } from './session-modals.svelte.js';
import { navigate } from '../shared/navigation.js';
import { sessionRuntime } from './session-runtime.js';
import { extractContent } from './tree/session-filter.js';
import {
  escapeHtml,
  formatToolCall,
  getTreeNodeDisplayHtml,
  shortenPath,
  truncate,
} from './render/session-format.js';
import {
  buildShareUrl,
  copyToClipboard,
  downloadSessionFile,
  messageText,
} from './render/session-entry-actions.js';

export function wireSessionContentRuntime({
  windowImpl,
  documentImpl,
  model,
  sessionId = '',
  machineId,
  contentRuntime,
  applyLazyHighlighting,
  confirmImpl = confirmDialog,
}) {
  const target = windowImpl;
  let disposed = false;
  let openForkQuestions = 0;
  // A toast, not an alert: the user may be on another page by now.
  const showError = (message) => showToast(message, { id: 'command-menu-toast', documentImpl });

  const sessionFormat = {
    shortenPath,
    formatToolCall,
    escapeHtml,
    truncate,
    getTreeNodeDisplayHtml: (entry, label) =>
      getTreeNodeDisplayHtml(entry, label, {
        extractContent,
        toolCallMap: model.toolCallMap,
      }),
  };

  const previousDownloadSessionJson = target.downloadSessionJson;
  target.downloadSessionJson = () => downloadSessionFile(sessionId, { machineId, documentImpl });

  // Fork a new session starting at an entry.
  const forkEntry = async (entryId, btn) => {
    openForkQuestions += 1;
    const confirmed = await confirmImpl({
      title: t('session.confirmForkTitle'),
      message: t('session.confirmForkMessage'),
      confirmLabel: t('menu.fork'),
    });
    openForkQuestions -= 1;
    if (!confirmed || disposed) return;
    const originalChildren = Array.from(btn.childNodes).map((node) => node.cloneNode(true));
    const restoreButton = () => {
      btn.replaceChildren(...originalChildren);
      btn.disabled = false;
    };
    setIconElement(btn, Loader, { size: 13, class: 'spinner', documentImpl });
    btn.disabled = true;

    target
      .fetch(apiUrl(`/api/fork-session?id=${encodeURIComponent(sessionId)}`, machineId), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entryId }),
      })
      .then((res) => res.json())
      .then((data) => {
        const isStillHere =
          !disposed && addressNamesSession({ sessionId, machineId, windowImpl: target });
        if (data.id && isStillHere) {
          navigate(pageUrl('/session?id=' + encodeURIComponent(data.id), machineId), {
            windowImpl: target,
          });
        } else {
          restoreButton();
          if (!data.id) showError(data.error || t('menu.forkFailed'));
        }
      })
      .catch(() => {
        restoreButton();
        showError(t('menu.forkFailed'));
      });
  };

  // Set/clear an entry's tree label. The modal is <LabelModal>, opened via the
  // shared sessionModals store; this owns the save (API + reactive labelMap update).
  const labelEntry = (entryId) => {
    openLabel({
      entryId,
      currentLabel: model.labelMap.get(entryId) || '',
      onSave: ({ entryId: id, label }) => {
        target
          .fetch(apiUrl(`/api/label-session?id=${encodeURIComponent(sessionId)}`, machineId), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ entryId: id, label }),
          })
          .then(async (res) => {
            const data = await res.json().catch(() => ({}));
            if (data.reason === 'running') throw new Error(t('session.labelBlocked'));
            if (!res.ok || data.error) throw new Error(data.error || t('session.labelSaveFailed'));
            if (label) model.labelMap.set(id, label);
            else model.labelMap.delete(id);
          })
          .catch((err) => showError(err?.message || t('session.labelSaveFailed')));
      },
    });
  };

  // After each (re)render of <SessionContent>, re-apply persisted collapse/toggle
  // state and lazy-highlight any pending code blocks.
  if (contentRuntime) {
    contentRuntime.afterRender = (container) => {
      sessionRuntime.toggleState?.applyToNode(container);
      applyLazyHighlighting(documentImpl);
    };
  }

  // One delegated handler for the per-entry copy/fork/label buttons in the chat and
  // in the Steps panel; survives their re-renders.
  let pressedButton = null;
  const notePress = (e) => (pressedButton = e.target.closest?.('button') || null);
  const onEntryAction = (e) => {
    if (!e.target.closest?.('#messages, .steps-panel')) return;
    // A tap on a message shows its buttons at once, and would press the one that
    // appears under the finger. A key or a script presses without a pointer.
    if (e.detail > 0 && pressedButton !== e.target.closest('button')) return;
    const copyMessageBtn = e.target.closest?.('.copy-message-btn');
    if (copyMessageBtn) {
      e.stopPropagation();
      const text = messageText(model.byId.get(copyMessageBtn.dataset.entryId));
      if (text) {
        copyToClipboard(text, copyMessageBtn, { documentImpl, navigatorImpl: target.navigator });
      }
      return;
    }
    const copyBtn = e.target.closest?.('.copy-link-btn');
    if (copyBtn) {
      e.stopPropagation();
      const url = buildShareUrl(copyBtn.dataset.entryId, {
        documentImpl,
        windowImpl: target,
        getCurrentLeafId: () => model.currentLeafId,
        URLImpl: target.URL,
        sessionId,
        machineId,
      });
      copyToClipboard(url, copyBtn, { documentImpl, navigatorImpl: target.navigator });
      return;
    }
    const forkBtn = e.target.closest?.('.fork-btn');
    if (forkBtn) {
      e.stopPropagation();
      forkEntry(forkBtn.dataset.entryId, forkBtn);
      return;
    }
    const labelBtn = e.target.closest?.('.label-btn');
    if (labelBtn) {
      e.stopPropagation();
      labelEntry(labelBtn.dataset.entryId);
    }
  };
  documentImpl.addEventListener('pointerdown', notePress, true);
  documentImpl.addEventListener('click', onEntryAction);

  return {
    sessionFormat,
    dispose: () => {
      disposed = true;
      if (openForkQuestions) settleConfirm(false);
      documentImpl.removeEventListener('pointerdown', notePress, true);
      documentImpl.removeEventListener('click', onEntryAction);
      if (previousDownloadSessionJson === undefined) delete target.downloadSessionJson;
      else target.downloadSessionJson = previousDownloadSessionJson;
    },
  };
}
