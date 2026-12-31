import { cleanVersion } from './version.js';

// Canonical external links, defined once instead of being copy-pasted across
// the session command menu, the home menu, and the settings panes.
export const REPO_URL = 'https://github.com/ygncode/pi-web';
export const USER_DOCS_URL = 'https://ygncode.github.io/pi-web';
export const UPDATE_BY_HAND_URL = `${USER_DOCS_URL}/remote-access#the-first-update-by-hand`;
export const releaseUrl = (version) => `${REPO_URL}/releases/tag/${cleanVersion(version)}`;
export const TELEGRAM_INVITE_URL = 'https://t.me/+NJvFOTTa0wNjNTc9';
export const REMOTE_ACCESS_URL = `${USER_DOCS_URL}/remote-access`;
