import { ownAddresses } from '../session-links.js';

const LOCAL_HOSTS = ['localhost', '127.0.0.1', '0.0.0.0', '[::1]'];
const MESSAGE_LINK = ':is(.markdown-content, .pi-btw-md) a[href]';

/** The app a link to this computer leads to, as { appPort, path }, else null. */
export function resolveAppLink(href, addresses = []) {
  let url;
  try {
    url = new URL(href);
  } catch {
    return null;
  }
  if (url.protocol !== 'http:' || !LOCAL_HOSTS.includes(url.hostname)) return null;
  if (url.username || url.password) return null;
  const appPort = Number(url.port || 80);
  const isPiWeb = addresses.some((address) => Number(new URL(address).port) === appPort);
  return isPiWeb ? null : { appPort, path: url.pathname + url.search + url.hash };
}

// A link such as http://localhost:5173 leads nowhere from another device. A plain
// click shows the app as a preview instead; other clicks keep the browser's way.
export function watchAppLinks({ isOn, show, documentImpl = document }) {
  const onClick = (event) => {
    const anchor = event.target?.closest?.(MESSAGE_LINK);
    if (!anchor || !isOn() || event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const app = resolveAppLink(anchor.getAttribute('href'), ownAddresses(documentImpl));
    if (!app) return;
    event.preventDefault();
    show(app);
  };
  documentImpl.addEventListener('click', onClick, true);
  return () => documentImpl.removeEventListener('click', onClick, true);
}
