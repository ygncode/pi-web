import { getJSON, postJSON } from '../shared/api.js';
import { apiUrl } from '../shared/machine.js';

const ENDPOINT = '/api/default-model';

// The form keeps provider and model as one "provider/model" value, '' for none.
function toForm({ provider = '', modelId = '', thinkingLevel = '' }) {
  return { model: provider || modelId ? `${provider}/${modelId}` : '', thinkingLevel };
}

export async function fetchDefaultModel({ machineId, ...opts } = {}) {
  return toForm(await getJSON(apiUrl(ENDPOINT, machineId), opts));
}

/** Saves `model` or `thinkingLevel`; rejects unless the machine confirms it. */
export async function saveDefaultModel(field, value, { machineId, ...opts } = {}) {
  const slash = value.indexOf('/');
  const body =
    field === 'model'
      ? { provider: value.slice(0, Math.max(slash, 0)), modelId: value.slice(slash + 1) }
      : { thinkingLevel: value };
  const saved = toForm(
    await postJSON(apiUrl(ENDPOINT, machineId), body, { keepalive: true, ...opts }),
  );
  if (saved[field] !== value) throw new Error('not persisted');
}
