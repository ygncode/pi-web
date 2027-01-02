import { t } from './i18n.js';
import { showToast } from './toast.js';

// A page that was open during an update asks for parts the new pi-web no longer has.
// Vite reports every import() that fails. Without a connection they fail too, so this
// looks whether the program of this page is still there.
export function watchForUpdate({
  ownScript = document.querySelector('script[type="module"][src*="/static/assets/"]')?.src,
  reload = () => window.location.reload(),
} = {}) {
  let isSaid = false;
  async function onPartMissing() {
    if (isSaid || !ownScript) return;
    const answer = await fetch(ownScript, { method: 'HEAD', cache: 'no-store' }).catch(() => null);
    if (isSaid || answer?.status !== 404) return;
    isSaid = true;
    showToast(t('app.updated'), {
      id: 'app-updated',
      duration: 60_000,
      action: { label: t('app.reload'), onSelect: reload },
    });
  }
  window.addEventListener('vite:preloadError', onPartMissing);
  return () => window.removeEventListener('vite:preloadError', onPartMissing);
}
