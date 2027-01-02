import { mount } from 'svelte';
import App from './App.svelte';
import { openStartSession, opensStartSession } from './routes/start-session.js';
import { SHORTCUTS_KEY, applyShortcutSetting } from './shared/keybindings.js';
import { themeFontsLoaded } from './shared/fonts.js';
import { saveNotificationTexts } from './shared/notification-state.js';
import { watchForUpdate } from './shared/update-notice.js';
import { watchInstallOffer } from './shared/install-app.svelte.js';
import { loadActiveLocale } from './shared/i18n.js';
import { applySettingsBoot } from './shared/settings-boot.js';
import { readStoredSettings } from './shared/settings-store.js';
import { createLineEventSource, isServiceMode } from './shared/line-events.js';

function defaultTarget() {
  if (typeof document === 'undefined') return null;
  return document.getElementById('spa-root') || document.getElementById('app');
}

export function mountApp({ target = defaultTarget(), props = {} } = {}) {
  if (!target) return null;
  return mount(App, { target, props });
}

const appTarget = typeof document !== 'undefined' ? defaultTarget() : null;
if (appTarget && !appTarget.dataset.piWebSvelteMounted) {
  appTarget.dataset.piWebSvelteMounted = 'true';
  // On the piremotecontrol website every machine's events come over its line.
  if (isServiceMode()) window.EventSource = createLineEventSource();
  applySettingsBoot();
  // Until the server has answered, the keys this browser knows from last time.
  applyShortcutSetting(readStoredSettings()[SHORTCUTS_KEY]);
  const language = loadActiveLocale().then(saveNotificationTexts);
  watchInstallOffer();
  watchForUpdate();
  const mountOnPage = () => {
    try {
      mountApp({ target: appTarget });
    } catch (err) {
      reportError(err);
      window.dispatchEvent(new Event('pi:start-failed'));
    }
  };
  const start = () => {
    if (opensStartSession()) openStartSession().finally(mountOnPage);
    else mountOnPage();
  };
  // Before the session is chosen: what becomes of that choice, the app has to hear.
  Promise.all([language, themeFontsLoaded()]).then(start);
}
