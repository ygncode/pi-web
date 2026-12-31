import { apiUrl } from '../../shared/machine.js';

export function chatUrl(path, sessionId, machineId) {
  return apiUrl(`${path}?id=${encodeURIComponent(sessionId)}`, machineId);
}

// Every request goes to `machineId`, wherever the address bar points by then.
export function createChatApi({ machineId } = {}) {
  const urlFor = (path, sessionId) => chatUrl(path, sessionId, machineId);

  function postJSON(path, sessionId, body, fetchImpl) {
    return fetchImpl(urlFor(path, sessionId), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  }

  return {
    // takeSteers: the answer has what pi had not used yet, and pi forgets it.
    // unanswered: ids of messages the server refuses if they arrive after this.
    cancelChat(sessionId, { fetchImpl = fetch, signal, unanswered = [] } = {}) {
      const ids = unanswered.map((id) => `&unanswered=${encodeURIComponent(id)}`).join('');
      return fetchImpl(urlFor('/api/chat/cancel', sessionId) + '&takeSteers=1' + ids, {
        method: 'POST',
        signal,
      });
    },

    sendChat(sessionId, body, { fetchImpl = fetch } = {}) {
      return fetchImpl(urlFor('/api/chat', sessionId), { method: 'POST', body });
    },

    // Commands are never sent as chat messages: there "!command" is only text.
    // 202 = accepted; 409 carries a `reason` ("bash", "compacting", "external").
    runBash(sessionId, { id, command, excludeFromContext }, { fetchImpl = fetch } = {}) {
      return postJSON('/api/bash', sessionId, { id, command, excludeFromContext }, fetchImpl);
    },

    stopBash(sessionId, { fetchImpl = fetch } = {}) {
      return fetchImpl(urlFor('/api/bash/stop', sessionId), { method: 'POST' });
    },

    // Compaction is its own endpoint: "/compact" sent as a chat message would
    // reach the model as text. 202 = accepted; 409 carries a `reason`
    // ("running", "compacting", "external").
    compactSession(
      sessionId,
      { customInstructions = '', id = '' } = {},
      { fetchImpl = fetch } = {},
    ) {
      return postJSON('/api/compact', sessionId, { customInstructions, id }, fetchImpl);
    },

    // sends: ids of messages without an answer; `arrived` names those the server has.
    getWorkerStatus(sessionId, { fetchImpl = fetch, sends = [] } = {}) {
      const ids = sends.map((id) => `&send=${encodeURIComponent(id)}`).join('');
      return fetchImpl(urlFor('/api/worker-status', sessionId) + ids);
    },

    listModels({ fetchImpl = fetch, refresh = false } = {}) {
      return fetchImpl(apiUrl(refresh ? '/api/models?refresh=1' : '/api/models', machineId));
    },

    getCommands(sessionId, { load = false } = {}, { fetchImpl = fetch } = {}) {
      return fetchImpl(urlFor('/api/commands', sessionId) + (load ? '&load=1' : ''));
    },

    getFiles(sessionId, query, { signal, fetchImpl = fetch } = {}) {
      const url = urlFor('/api/files', sessionId) + '&q=' + encodeURIComponent(query || '');
      return fetchImpl(url, { signal });
    },

    setModel(sessionId, { provider, modelId }, { fetchImpl = fetch } = {}) {
      return postJSON('/api/set-model', sessionId, { provider, modelId }, fetchImpl);
    },

    setThinkingLevel(sessionId, level, { fetchImpl = fetch } = {}) {
      return postJSON('/api/set-thinking-level', sessionId, { level }, fetchImpl);
    },
  };
}
