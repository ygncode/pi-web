import { apiUrl } from '../shared/machine.js';
import { decodeBase64JSON } from '../session/data/session-data.js';
import { t } from '../shared/i18n.js';
import { machineGeneration } from '../shared/machine-generation.svelte.js';
import { readSessionCache, writeSessionCache } from '../shared/route-cache.js';
import { consumeSessionPrefetch } from './session-prefetch.js';

// The session route's HTML shell embeds the session payload (and scratchpad) in
// a <script id="pi-session-bootstrap"> so the first paint needs no round-trip to
// /api/session or /api/scratchpad. Returns { id, data, scratchpad } or null.
// The embed reflects the file when the shell was served, so it is consumed by
// the first session load only; a later visit reads the newer cached state. The
// element itself stays in the document.
let consumedBootstrap = null;

export function readSessionBootstrap({ documentImpl, atobImpl, TextDecoderImpl } = {}) {
  const doc = documentImpl || (typeof document !== 'undefined' ? document : null);
  const el = doc?.getElementById?.('pi-session-bootstrap');
  if (el && el === consumedBootstrap) return null;
  const raw = el && el.textContent ? el.textContent.trim() : '';
  if (!raw) return null;
  try {
    return decodeBase64JSON(raw, { atobImpl, TextDecoderImpl });
  } catch {
    return null;
  }
}

export function encodePayload(
  payload,
  { btoaImpl = globalThis.btoa, TextEncoderImpl = globalThis.TextEncoder } = {},
) {
  const json = JSON.stringify(payload);
  const bytes = new TextEncoderImpl().encode(json);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoaImpl(binary);
}

export function newestLeaf(entries = []) {
  for (let i = entries.length - 1; i >= 0; i -= 1) {
    const entry = entries[i];
    if (
      entry?.id &&
      entry.type !== 'session' &&
      entry.type !== 'label' &&
      entry.type !== 'session_info'
    ) {
      return entry.id;
    }
  }
  return '';
}

export function firstMessageStub(entries = []) {
  const entry = entries.find((item) => item?.type === 'message' && item.message?.role === 'user');
  let content = entry?.message?.content;
  if (Array.isArray(content)) {
    content = content.map((part) => (typeof part === 'string' ? part : part?.text || '')).join('');
  }
  if (!content) return '';
  const text = String(content)
    .slice(0, 500)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
  return `<div class="user-message" aria-hidden="true"><div class="markdown-content"><p>${text}</p></div></div>`;
}

export async function loadScratchpad(projectPath, { machineId, fetchImpl = fetch } = {}) {
  if (!projectPath) return '';
  try {
    const resp = await fetchImpl(
      apiUrl(`/api/scratchpad?project=${encodeURIComponent(projectPath)}`, machineId),
      {
        headers: { Accept: 'application/json' },
      },
    );
    if (!resp.ok) return '';
    const data = await resp.json();
    return data?.content || '';
  } catch {
    return '';
  }
}

export function buildSessionPageState({
  sessionId,
  data,
  scratchpad = '',
  btoaImpl,
  TextEncoderImpl,
} = {}) {
  const entries = Array.isArray(data?.entries) ? data.entries : [];
  const header = data?.header || {};
  const cwd = header.cwd || '';
  const sessionUUID = data?.sessionUUID || data?.SessionUUID || header.id || '';
  const title = data?.name || sessionId;
  const leafId = newestLeaf(entries);
  const total = Number.isInteger(data?.total) ? data.total : entries.length;
  const from = Number.isInteger(data?.from) ? data.from : 0;
  const chatAvailable = data?.chatAvailable ?? data?.ChatAvailable ?? true;
  let chatDisabledReason = data?.chatDisabledReason || data?.ChatDisabledReason || '';
  if (!chatAvailable && !chatDisabledReason) {
    chatDisabledReason =
      'This session can be viewed, but chat is disabled because its working directory no longer exists.';
  }
  const model = data?.model || data?.Model || '';
  const provider = data?.modelProvider || data?.ModelProvider || '';
  return {
    sessionId,
    sessionUUID,
    title,
    entries,
    cwd,
    scratchpad,
    chatAvailable,
    chatDisabledReason,
    modelLabel: model && provider ? `${model} @ ${provider}` : model,
    payloadBase64: encodePayload(
      {
        header,
        entries,
        name: title,
        leafId,
        systemPrompt: null,
        tools: null,
        renderedTools: null,
        total,
        from,
        truncated: entries.length < total,
        outline: Array.isArray(data?.outline) ? data.outline : null,
        hash: typeof data?.hash === 'string' ? data.hash : '',
      },
      { btoaImpl, TextEncoderImpl },
    ),
  };
}

// Load order: the server-embedded bootstrap (first paint after a full page
// load) → the payload this SPA last held for the session (a revisit, no
// network) → a hover prefetch → a fresh fetch. A cached payload may be stale;
// <LiveReload>'s catch-up on stream open compares it with the file and reloads
// when it grew or was rewritten. The returned `data` is the raw /api/session
// reply, which the caller writes back to the cache when the session unmounts.
export async function loadSessionPageState({
  machineId,
  sessionId = '',
  fetchImpl = fetch,
  btoaImpl,
  TextEncoderImpl,
  documentImpl,
  atobImpl,
  TextDecoderImpl,
} = {}) {
  if (!sessionId) throw new Error(t('session.missingId'));
  const generation = machineGeneration(machineId);
  const build = (data, scratchpad = '') => {
    if (machineGeneration(machineId) === generation) writeSessionCache(machineId, sessionId, data);
    return {
      ...buildSessionPageState({ sessionId, data, scratchpad, btoaImpl, TextEncoderImpl }),
      data,
    };
  };

  // Prefer the payload embedded in the page shell — no fetch on first paint.
  const boot = machineId ? null : readSessionBootstrap({ documentImpl, atobImpl, TextDecoderImpl });
  if (boot && boot.id === sessionId && boot.data) {
    consumedBootstrap = (documentImpl || document).getElementById('pi-session-bootstrap');
    return build(boot.data, boot.scratchpad || '');
  }

  // If SessionCard prefetched on hover, the response is already in-flight; reuse
  // it instead of starting a duplicate request. A rejected prefetch falls
  // through to a fresh fetch so a transient failure doesn't poison the view.
  // A cache hit wins and drops the prefetch, which a later visit must not reuse.
  const prefetched = consumeSessionPrefetch(machineId, sessionId);
  const cached = readSessionCache(machineId, sessionId);
  if (cached) {
    prefetched?.catch(() => {});
    return build(cached);
  }
  let data;
  if (prefetched) {
    try {
      data = await prefetched;
    } catch {
      data = null;
    }
  }
  if (!data) {
    const resp = await fetchImpl(
      apiUrl(`/api/session?id=${encodeURIComponent(sessionId)}&paginate=1`, machineId),
      {
        headers: { Accept: 'application/json' },
      },
    );
    if (!resp.ok)
      throw new Error(resp.status === 404 ? t('session.notFound') : t('session.loadFailed'));
    data = await resp.json();
  }
  // Scratchpad is sidebar content, not on the first-paint path: returning ''
  // here lets the session render as soon as /api/session resolves, and
  // RightSidebar fetches the scratchpad itself when the prop is empty.
  return build(data);
}
