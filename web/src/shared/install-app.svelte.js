// Adding pi-web to the home screen or the dock. Chrome and Edge offer it with an
// event, once and early; Safari has only its own menu.
const offer = $state({ event: null });

export function watchInstallOffer(windowImpl = window) {
  windowImpl.addEventListener('beforeinstallprompt', (event) => {
    // Settings has the button, so the browser need not show a bar of its own.
    event.preventDefault();
    offer.event = event;
  });
  windowImpl.addEventListener('appinstalled', () => {
    offer.event = null;
  });
}

// 'button', 'share-menu' (iPhone, iPad), 'file-menu' (Safari on a Mac), or '' where
// it is installed already or cannot be.
export function installWay(windowImpl = window) {
  const { navigator } = windowImpl;
  const isApp =
    navigator.standalone ||
    ['standalone', 'window-controls-overlay'].some(
      (mode) => windowImpl.matchMedia?.(`(display-mode: ${mode})`).matches,
    );
  if (isApp || !windowImpl.isSecureContext) return '';
  if (offer.event) return 'button';
  const agent = navigator.userAgent;
  // An iPad says that it is a Mac, but no Mac has a touch screen.
  if (/iPhone|iPad|iPod/.test(agent)) return 'share-menu';
  if (!agent.includes('Macintosh')) return '';
  if (navigator.maxTouchPoints > 1) return 'share-menu';
  return /Version\/\S+ Safari\//.test(agent) ? 'file-menu' : '';
}

// The browser asks whether to install. It takes each offer only once.
export function installApp() {
  const { event } = offer;
  offer.event = null;
  return event?.prompt();
}
