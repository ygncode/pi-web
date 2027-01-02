import { t } from '../../../shared/i18n.js';

export function buildContextWindows(models = []) {
  const windows = {};
  (models || []).forEach((model) => {
    const provider = model.provider || '';
    const id = model.id || model.modelId || '';
    if (!id) return;
    // The toolbar label is sometimes the display name (model selector) and
    // sometimes the id (worker status), so both must resolve (#128).
    for (const key of new Set([id, model.name].filter(Boolean))) {
      windows[key.toLowerCase()] = model.contextWindow || 0;
      if (provider) {
        windows[`${provider}/${key}`.toLowerCase()] = model.contextWindow || 0;
      }
    }
  });
  return windows;
}

export function getModelContextLimit(modelId, provider = '', contextWindows = {}) {
  if (!modelId) return 128000;
  const id = modelId.toLowerCase();
  const prov = provider.toLowerCase();

  if (prov && contextWindows[`${prov}/${id}`]) {
    return contextWindows[`${prov}/${id}`];
  }
  if (contextWindows[id]) {
    return contextWindows[id];
  }

  if (id.includes('deepseek')) return 1000000;
  if (
    id.includes('gemini-1.5-pro') ||
    id.includes('gemini-2.0-pro') ||
    id.includes('gemini-2.5-pro') ||
    id.includes('gemini-3.1-pro') ||
    id.includes('agy-gemini-pro')
  ) {
    return 1000000;
  }
  if (id.includes('gemini-')) return 1000000;
  if (id.includes('claude-') || id.includes('sonnet') || id.includes('opus')) return 200000;
  if (id.includes('gpt-5')) return 272000;
  if (
    id.includes('gpt-4') ||
    id.includes('gpt4') ||
    id.includes('gpt-3.5') ||
    id.includes('o1') ||
    id.includes('o3')
  )
    return 128000;
  if (
    id.includes('llama-3') ||
    id.includes('llama3') ||
    id.includes('qwen') ||
    id.includes('glm') ||
    id.includes('mimo')
  )
    return 128000;
  if (id.includes('llama-2') || id.includes('llama2')) return 4096;
  return 128000;
}

export function collectContextUsage(entries = []) {
  let inputTokens = 0;
  let outputTokens = 0;
  let cacheReadTokens = 0;
  let cacheWriteTokens = 0;

  entries.forEach((entry) => {
    if (entry?.type !== 'message' || !entry.message) return;
    const message = entry.message;
    if (message.role === 'assistant' && message.usage) {
      inputTokens += message.usage.input || 0;
      outputTokens += message.usage.output || 0;
      cacheReadTokens += message.usage.cacheRead || 0;
      cacheWriteTokens += message.usage.cacheWrite || 0;
    }
  });

  // The newest measured response says how full the context is, unless a
  // compaction came after it: that replaced most of what the response
  // measured, and nothing has measured the context since.
  let contextTokens = 0;
  let compaction = null;
  for (let i = entries.length - 1; i >= 0; i -= 1) {
    const entry = entries[i];
    if (entry?.type === 'compaction') {
      compaction = entry;
      break;
    }
    if (entry?.type !== 'message' || !entry.message) continue;
    const msg = entry.message;
    if (msg.role !== 'assistant' || !msg.usage) continue;
    const total =
      msg.usage.totalTokens ||
      (msg.usage.input || 0) +
        (msg.usage.output || 0) +
        (msg.usage.cacheRead || 0) +
        (msg.usage.cacheWrite || 0);
    // A streaming assistant message can land with an empty/zero usage object
    // before the provider reports its totals. Skipping it keeps the indicator
    // on the last message that actually measured the context.
    if (total > 0) {
      contextTokens = total;
      break;
    }
  }

  return {
    inputTokens,
    outputTokens,
    cacheReadTokens,
    cacheWriteTokens,
    totalIOTokens: inputTokens + outputTokens + cacheReadTokens + cacheWriteTokens,
    contextTokens,
    compaction,
  };
}

// pi's own estimate of the context right after a compaction. It is only in
// the worker's memory (not in the session file), so it is used only when it
// belongs to this compaction entry; otherwise the size is unknown.
export function estimateAfterCompaction(entry, lastCompacted) {
  if (!entry || !lastCompacted) return 0;
  const sameCompaction =
    lastCompacted.firstKeptEntryId === entry.firstKeptEntryId &&
    lastCompacted.tokensBefore === entry.tokensBefore;
  return sameCompaction ? lastCompacted.estimatedTokensAfter || 0 : 0;
}

function splitModelLabel(label = '') {
  const modelName = label ? label.split(' @ ')[0].trim() : '';
  const providerName = label && label.includes(' @ ') ? label.split(' @ ')[1].trim() : '';
  return { modelName, providerName };
}

export function formatTokensDetail(n) {
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'k';
  return n.toLocaleString();
}

function formatLimit(n) {
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000) return (n / 1000).toFixed(0) + 'k';
  return n.toLocaleString();
}

// `previous` is the snapshot this function last rendered (the controller keeps
// it). Live updates can arrive with a half-written assistant entry or before the
// worker has reported a model, so anything missing falls back to the snapshot
// instead of flickering to 0% or hiding the indicator. Returns the new snapshot.
export function updateContextUsage({
  documentImpl = document,
  entries = [],
  knownModelLabel = '',
  contextWindows = {},
  positionPopover = () => {},
  previous = null,
  lastCompacted = null,
} = {}) {
  const el = documentImpl.getElementById('pi-chat-context-usage');
  if (!el) return previous;

  const usage = collectContextUsage(entries);
  // Right after a compaction the last measured number is stale. Show pi's
  // estimate when there is one and "?" when there is not; never the old value.
  const afterCompaction = !!usage.compaction;
  const estimate = estimateAfterCompaction(usage.compaction, lastCompacted);
  const unknown = afterCompaction && estimate <= 0;
  const approximate = afterCompaction && estimate > 0;
  let contextTokens = usage.contextTokens > 0 ? usage.contextTokens : previous?.contextTokens || 0;
  if (afterCompaction) contextTokens = estimate;
  if (!afterCompaction && contextTokens <= 0 && usage.totalIOTokens <= 0) {
    el.style.display = 'none';
    return previous;
  }

  const { modelName, providerName } = splitModelLabel(knownModelLabel);
  const limit =
    !modelName && previous?.limit
      ? previous.limit
      : getModelContextLimit(modelName, providerName, contextWindows);
  const percent = Math.min(100, Math.max(0, Math.round((contextTokens / limit) * 100)));
  const approx = approximate ? '~' : '';

  const fillPath = el.querySelector('.pi-context-fill');
  const textSpan = el.querySelector('.pi-context-text');

  if (fillPath) fillPath.setAttribute('stroke-dasharray', `${percent}, 100`);
  if (textSpan) textSpan.textContent = unknown ? '?' : `${approx}${percent}%`;

  const formatNumber = (num) => num.toLocaleString();
  let title = `Click for details (${formatNumber(contextTokens)} / ${formatNumber(limit)} tokens used in context)`;
  if (unknown) title = t('composer.contextUnknownAfterCompaction');
  if (approximate) {
    title = t('composer.contextEstimatedAfterCompaction', {
      used: formatNumber(contextTokens),
      limit: formatNumber(limit),
    });
  }
  el.setAttribute('title', title);

  el.classList.remove('warning', 'danger');
  if (percent >= 90) el.classList.add('danger');
  else if (percent >= 70) el.classList.add('warning');

  const popoverBox = documentImpl.getElementById('pi-chat-context-popover');
  const valInput = popoverBox ? popoverBox.querySelector('#pi-popover-val-input') : null;
  const valCacheRead = popoverBox ? popoverBox.querySelector('#pi-popover-val-cache-read') : null;
  const valCacheWrite = popoverBox ? popoverBox.querySelector('#pi-popover-val-cache-write') : null;
  const valOutput = popoverBox ? popoverBox.querySelector('#pi-popover-val-output') : null;
  const valTotal = popoverBox ? popoverBox.querySelector('#pi-popover-val-total') : null;

  const usedSpan = popoverBox ? popoverBox.querySelector('.pi-popover-used') : null;
  const limitSpan = popoverBox ? popoverBox.querySelector('.pi-popover-limit') : null;
  const popoverBar = popoverBox ? popoverBox.querySelector('.pi-popover-progress-bar') : null;

  if (valInput) valInput.textContent = formatTokensDetail(usage.inputTokens);
  if (valCacheRead) valCacheRead.textContent = formatTokensDetail(usage.cacheReadTokens);
  if (valCacheWrite) valCacheWrite.textContent = formatTokensDetail(usage.cacheWriteTokens);
  if (valOutput) valOutput.textContent = formatTokensDetail(usage.outputTokens);
  if (valTotal) valTotal.textContent = formatTokensDetail(usage.totalIOTokens);

  if (usedSpan) {
    usedSpan.textContent = unknown ? '?' : approx + formatTokensDetail(contextTokens);
  }
  if (limitSpan) limitSpan.textContent = formatLimit(limit);
  if (popoverBar) popoverBar.style.width = `${percent}%`;

  if (popoverBox) {
    popoverBox.classList.remove('warning', 'danger');
    if (percent >= 90) popoverBox.classList.add('danger');
    else if (percent >= 70) popoverBox.classList.add('warning');
  }

  if (popoverBox && popoverBox.style.display !== 'none') {
    positionPopover();
  }

  el.style.display = 'inline-flex';

  // Nothing measured is carried across a compaction: the snapshot's number
  // must never come back as the fallback for a later half-written entry.
  return { contextTokens: afterCompaction ? 0 : contextTokens, limit };
}

export function createContextUsageController({
  documentImpl = document,
  getEntries = () => [],
  chatApi,
  getKnownModelLabel = () => '',
  positionPopover = () => {},
  getLastCompacted = () => null,
} = {}) {
  let contextWindows = {};
  let modelsPending = false;
  let lastShown = null;
  let disposed = false;

  const render = () => {
    if (disposed) return;
    lastShown = updateContextUsage({
      documentImpl,
      entries: getEntries(),
      knownModelLabel: getKnownModelLabel(),
      contextWindows,
      positionPopover,
      previous: lastShown,
      lastCompacted: getLastCompacted(),
    });
  };

  // Hold the first paint until /api/models settles: drawing against the
  // heuristic fallback limit and then swapping in the registry value makes the
  // percentage visibly jump.
  const update = () => {
    if (modelsPending) return;
    render();
  };

  if (chatApi && typeof chatApi.listModels === 'function') {
    modelsPending = true;
    chatApi
      .listModels()
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error();
      })
      .then((data) => {
        contextWindows = buildContextWindows(data.models || []);
      })
      .catch(() => {})
      .then(() => {
        modelsPending = false;
        render();
      });
  }

  return {
    update,
    getContextWindows: () => contextWindows,
    dispose: () => {
      disposed = true;
    },
  };
}
