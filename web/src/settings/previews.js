import { t } from '../shared/i18n.js';
import { getJSON, postJSON } from '../shared/api.js';

// The hub's own: another machine's app would need an address on that machine.
const ENDPOINT = '/api/previews';

export const fetchPreviews = () => getJSON(ENDPOINT);
export const switchPreviews = (on) => postJSON(ENDPOINT, { action: 'switch', on });
export const openPreview = (appPort, sessionId) =>
  postJSON(ENDPOINT, { action: 'open', appPort, sessionId });
export const closePreview = (appPort) => postJSON(ENDPOINT, { action: 'close', appPort });
export const closeAllPreviews = () => postJSON(ENDPOINT, { action: 'close-all' });

const ERROR_KEYS = {
  off: 'previews.errorOff',
  bad_port: 'previews.errorBadPort',
  own_port: 'previews.errorOwnPort',
  no_port: 'previews.errorNoPort',
  address: 'previews.errorAddress',
};

export const previewErrorText = (err) =>
  ERROR_KEYS[err.code] ? t(ERROR_KEYS[err.code], { error: err.message }) : err.message;

export const previewName = ({ title, appPort }) =>
  title || t('previews.untitled', { port: String(appPort) });
