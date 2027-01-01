import { t } from '../shared/i18n.js';
import { getJSON, postJSON } from '../shared/api.js';

// Only for the pi-web that serves the page: neither a hub nor the website passes it on.
const ENDPOINT = '/api/telegram';

export const fetchTelegram = () => getJSON(ENDPOINT);
export const changeTelegram = (action, values = {}) => postJSON(ENDPOINT, { action, ...values });

const ERROR_KEYS = {
  folder: 'telegram.errorFolder',
  token_form: 'telegram.errorTokenForm',
  token: 'telegram.errorToken',
  webhook: 'telegram.errorWebhook',
  unreachable: 'telegram.errorUnreachable',
  not_saved: 'telegram.errorNotSaved',
  not_here: 'telegram.stateNotHere',
  not_set_up: 'telegram.errorGone',
  cannot_pair: 'telegram.errorGone',
};

export const telegramErrorText = (err) =>
  ERROR_KEYS[err.code] ? t(ERROR_KEYS[err.code]) : err.message;

const STATE_KEYS = {
  off: 'telegram.stateOff',
  connecting: 'telegram.connecting',
  online: 'telegram.stateOnline',
  offline: 'telegram.stateOffline',
  conflict: 'telegram.stateConflict',
  token: 'telegram.stateToken',
  file: 'telegram.stateFile',
  not_here: 'telegram.stateNotHere',
};

export const telegramStateText = (state) => (STATE_KEYS[state] ? t(STATE_KEYS[state]) : state);

/** These do not go away by themselves. */
export const isTelegramProblem = (state) =>
  ['conflict', 'token', 'file', 'not_here'].includes(state);

export const personName = ({ name, username, id }) =>
  username ? `${name} (@${username})`.trim() : name || String(id);
