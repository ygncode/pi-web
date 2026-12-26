import { apiUrl } from '../../shared/machine.js';

export function chatUrl(path, sessionId) {
  return apiUrl(`${path}?id=${encodeURIComponent(sessionId)}`);
}

export function cancelChat(sessionId, { fetchImpl = fetch } = {}) {
  return fetchImpl(chatUrl('/api/chat/cancel', sessionId), { method: 'POST' });
}

export function sendChat(sessionId, body, { fetchImpl = fetch } = {}) {
  return fetchImpl(chatUrl('/api/chat', sessionId), { method: 'POST', body });
}

// Compaction is its own endpoint: "/compact" sent as a chat message would
// reach the model as text. 202 = accepted; 409 carries a `reason`
// ("running", "compacting", "external").
export function compactSession(
  sessionId,
  { customInstructions = '' } = {},
  { fetchImpl = fetch } = {},
) {
  return fetchImpl(chatUrl('/api/compact', sessionId), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ customInstructions }),
  });
}

export function getWorkerStatus(sessionId, { fetchImpl = fetch } = {}) {
  return fetchImpl(chatUrl('/api/worker-status', sessionId));
}

export function listModels({ fetchImpl = fetch, refresh = false } = {}) {
  return fetchImpl(apiUrl(refresh ? '/api/models?refresh=1' : '/api/models'));
}

export function getCommands(sessionId, { load = false } = {}, { fetchImpl = fetch } = {}) {
  const url = chatUrl('/api/commands', sessionId) + (load ? '&load=1' : '');
  return fetchImpl(url);
}

export function getFiles(sessionId, query, { signal, fetchImpl = fetch } = {}) {
  const url = chatUrl('/api/files', sessionId) + '&q=' + encodeURIComponent(query || '');
  return fetchImpl(url, { signal });
}

export function setModel(sessionId, { provider, modelId }, { fetchImpl = fetch } = {}) {
  return fetchImpl(chatUrl('/api/set-model', sessionId), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ provider, modelId }),
  });
}

export function setThinkingLevel(sessionId, level, { fetchImpl = fetch } = {}) {
  return fetchImpl(chatUrl('/api/set-thinking-level', sessionId), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ level }),
  });
}
