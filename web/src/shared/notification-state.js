// What the service worker (sw.js) has to know to show a notification while no page
// is open. It has no translations and no localStorage, but it can read a cache.
import { t } from './i18n.js';

const CACHE = 'pi-notifications';
// The same as in sw.js.
const SOUND_PAUSE_MS = 30000;

async function save(name, value) {
  try {
    const cache = await globalThis.caches.open(CACHE);
    await cache.put(`/${name}`, new Response(JSON.stringify(value)));
  } catch {
    // Not on https, or no space. The service worker then does without.
  }
}

export function saveNotificationTexts() {
  return save('texts', {
    responseOne: t('notification.responseOne'),
    responseMany: t('notification.responseMany'),
    responseOnMachineOne: t('notification.responseOnMachineOne'),
    responseOnMachineMany: t('notification.responseOnMachineMany'),
  });
}

// Whether a notification made a sound in the last 30 seconds.
export async function notificationJustSounded() {
  try {
    const cache = await globalThis.caches.open(CACHE);
    const { at, byPage } = await (await cache.match('/sound')).json();
    const age = Date.now() - at;
    return !byPage && age >= 0 && age < SOUND_PAUSE_MS;
  } catch {
    return false;
  }
}

export function noteDoneSound() {
  return save('sound', { at: Date.now(), byPage: true });
}
