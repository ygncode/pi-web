// Context compaction as this tab sees it. The server owns the truth: every
// tab polls /api/worker-status, which carries the compaction in progress or
// how the last one ended, so a tab that did not start it (or was reloaded
// mid-way) shows the same thing. This class turns that into what the popover
// button, the status label and the announcements need. Live-only.
import { showToast } from '../../../shared/toast.js';
import { t } from '../../../shared/i18n.js';
import { COMPACTING_STATUS_CLASS } from './chat-toolbar-state.svelte.js';
import { formatTokensDetail } from './context-usage.js';

// What to tell the user when a manual compaction ends. `kind` is the server's
// stable classification; an unrecognised failure shows pi's message as is.
export function compactionOutcomeMessage(compaction) {
  if (!compaction) return '';
  if (compaction.reason && compaction.reason !== 'manual') return autoCompactionMessage(compaction);
  if (compaction.state === 'cancelled') return t('composer.compactCancelled');
  if (compaction.state === 'done') {
    if (!(compaction.tokensBefore > 0) || !(compaction.estimatedTokensAfter > 0)) {
      return t('composer.compactDone');
    }
    return t('composer.compactDoneWithSizes', {
      before: formatTokensDetail(compaction.tokensBefore),
      after: formatTokensDetail(compaction.estimatedTokensAfter),
    });
  }
  if (compaction.state !== 'failed') return '';
  if (compaction.kind === 'nothing_to_compact') return t('composer.compactNothing');
  if (compaction.kind === 'already_compacted') return t('composer.compactAlready');
  if (compaction.kind === 'timed_out') return t('composer.compactTimedOut');
  return t('composer.compactFailed', { error: compaction.error || t('composer.compactNoDetail') });
}

// pi compacted by itself during a response. Nobody asked, so only what
// changes something for the user is said: the context shrank, or it could not.
function autoCompactionMessage(compaction) {
  if (compaction.state === 'done') {
    if (!(compaction.tokensBefore > 0) || !(compaction.estimatedTokensAfter > 0)) {
      return t('composer.autoCompactDone');
    }
    return t('composer.autoCompactDoneWithSizes', {
      before: formatTokensDetail(compaction.tokensBefore),
      after: formatTokensDetail(compaction.estimatedTokensAfter),
    });
  }
  if (compaction.state === 'failed') {
    return t('composer.autoCompactFailed', {
      error: compaction.error || t('composer.compactNoDetail'),
    });
  }
  return '';
}

function refusalMessage(reason, fallback) {
  // A view-only session already says why chat is off, above the composer.
  if (reason === 'unavailable') return '';
  if (reason === 'running') return t('composer.compactBlockedRunning');
  if (reason === 'external') return t('composer.compactBlockedExternal');
  if (reason === 'command') return t('command.blocksThis');
  return t('composer.compactFailed', { error: fallback || t('composer.compactNoDetail') });
}

export class CompactionState {
  // The server's compaction object for this session, or null.
  latest = $state(null);
  // The last compaction that succeeded: it holds pi's estimate of the context.
  lastCompacted = null;
  requesting = $state(false);
  // Text for the polite live region: what just started or how it ended.
  announcement = $state('');

  #sessionId;
  #chatApi;
  #toolbar;
  #chatAvailable;
  #notify;
  #refreshStatus = () => {};
  #disposed = false;
  // finishedAt of the newest outcome this tab knows about. null until the
  // first status arrives: an outcome that was already there is old news.
  #seenFinishedAt = null;

  constructor({
    sessionId = '',
    chatApi = null,
    toolbar = null,
    chatAvailable = true,
    notify = (message) => showToast(message, { id: 'compaction-toast', duration: 6000 }),
  } = {}) {
    this.#sessionId = sessionId;
    this.#chatApi = chatApi;
    this.#toolbar = toolbar;
    this.#chatAvailable = chatAvailable;
    this.#notify = notify;
  }

  // A compaction somebody asked for is running: the session takes no prompts.
  isCompacting = $derived(
    this.requesting || (this.latest?.state === 'running' && this.latest.reason === 'manual'),
  );

  // Why compaction cannot start right now: '' when it can.
  blockedReason = $derived.by(() => {
    if (!this.#chatAvailable) return 'unavailable';
    if (this.isCompacting) return 'compacting';
    if (this.#toolbar?.externalRun) return 'external';
    if (this.#toolbar?.isCommandRunning) return 'command';
    if (this.#toolbar?.isRunning) return 'running';
    return '';
  });

  // Shown under the button while it is disabled.
  blockedHint = $derived.by(() => {
    if (this.blockedReason === 'running') return t('composer.compactBlockedRunning');
    if (this.blockedReason === 'external') return t('composer.compactBlockedExternal');
    if (this.blockedReason === 'command') return t('command.blocksThis');
    return '';
  });

  // For actions elsewhere that would start a compaction (send-now on a queued
  // "/compact"): why it cannot start right now, '' when it can.
  blockedMessage = $derived.by(() => {
    if (this.blockedReason === 'compacting') return t('composer.compactAlreadyRunning');
    return this.blockedHint;
  });

  setRefreshStatus = (refresh) => {
    this.#refreshStatus = typeof refresh === 'function' ? refresh : () => {};
  };

  // Fed by every worker-status poll.
  applyStatus = (compaction, lastCompacted = null) => {
    this.lastCompacted = lastCompacted || null;
    const next = compaction || null;
    const finishedAt = next?.finishedAt || 0;
    const firstStatus = this.#seenFinishedAt === null;
    // Newer, not just different: once the idle worker is reaped the server is
    // back to the last manual outcome, which can be older than one seen here.
    const justFinished = !firstStatus && finishedAt > this.#seenFinishedAt;
    if (firstStatus || justFinished) this.#seenFinishedAt = finishedAt;
    this.latest = next;
    if (justFinished) this.#say(compactionOutcomeMessage(next));
  };

  // Starts a manual compaction. Resolves true when one is now running for
  // this session (started here, or already running elsewhere) and false when
  // it was refused, in which case the user has been told why.
  // A Stop can name `id` while there is no answer.
  request = async (customInstructions = '', id = '') => {
    if (this.blockedReason === 'compacting') return true;
    if (this.blockedReason) {
      this.#say(refusalMessage(this.blockedReason));
      return false;
    }
    this.requesting = true;
    // Shows Stop.
    this.#toolbar?.setStatus?.(t('composer.compactingStatus'), COMPACTING_STATUS_CLASS);
    try {
      const response = await this.#chatApi.compactSession(this.#sessionId, {
        customInstructions,
        id,
      });
      const data = await response.json().catch(() => ({}));
      if (data.stopped) {
        this.#say(t('composer.compactCancelled'));
        return false;
      }
      if (!response.ok && data.reason !== 'compacting') {
        this.#say(refusalMessage(data.reason, data.error));
        return false;
      }
      if (response.ok) {
        // Until the next poll confirms it.
        this.latest = { state: 'running', reason: 'manual' };
        this.announcement = t('composer.compactStarted');
      }
      return true;
    } catch (error) {
      this.#say(refusalMessage('', error?.message || String(error)));
      return false;
    } finally {
      this.requesting = false;
      void this.#refreshStatus();
    }
  };

  // An outcome that arrives after the page is gone would read as the next
  // session's.
  dispose = () => {
    this.#disposed = true;
  };

  #say(message) {
    if (!message || this.#disposed) return;
    this.announcement = message;
    this.#notify(message);
  }
}
