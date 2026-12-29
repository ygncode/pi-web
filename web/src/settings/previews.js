import { getJSON, postJSON } from '../shared/api.js';

// The hub's own: another machine's app would need an address on that machine.
const ENDPOINT = '/api/previews';

export const fetchPreviews = () => getJSON(ENDPOINT);
export const switchPreviews = (on) => postJSON(ENDPOINT, { action: 'switch', on });
export const openPreview = (appPort) => postJSON(ENDPOINT, { action: 'open', appPort });
export const closePreview = (appPort) => postJSON(ENDPOINT, { action: 'close', appPort });
export const closeAllPreviews = () => postJSON(ENDPOINT, { action: 'close-all' });
