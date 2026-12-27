import { pageUrl } from '../shared/machine.js';

// Links to sessions that a message, a btw chat or an artifact contains. They were
// written with an address of the computer the agent runs on, such as
// http://127.0.0.1:31415, which leads elsewhere or nowhere from another device.
//
// The text comes from models and tools. Only links to a session page of an address
// known to be this pi-web's or one of its machines' are changed, and only the
// parameters that name a session and an entry are kept.

const SESSION_PATH = /^(?:\/m\/([a-z0-9-]+))?\/session$/;
const SESSION_ID = /^[^/\\]+\.jsonl$/;
const LOOPBACK_HOSTS = ['127.0.0.1', 'localhost', '[::1]'];
// The message pane with its streaming preview and Markdown artifacts, and btw.
const MESSAGE_LINK = ':is(.markdown-content, .pi-btw-md) a[href]';
const CORRECTING_EVENTS = ['pointerover', 'pointerdown', 'focusin', 'click'];

// The server names its own addresses in the page. The address bar cannot tell
// them: it may show a forwarded port or a proxy.
export function ownAddresses(documentImpl = document) {
  const meta = documentImpl.querySelector('meta[name="pi-web-addresses"]');
  return (meta?.content || '').split(' ').filter(Boolean);
}

function parseUrl(href, base) {
  try {
    return new URL(href, base);
  } catch {
    return null;
  }
}

function isLoopback(url) {
  return url.protocol === 'http:' && LOOPBACK_HOSTS.includes(url.hostname);
}

function isSameServer(url, address) {
  const other = parseUrl(address);
  if (!other) return false;
  return (
    url.origin === other.origin || (isLoopback(url) && isLoopback(other) && url.port === other.port)
  );
}

// The session a link in text written on `machineId` leads to, as { machineId, id,
// leafId, targetId }. Null for every other link. `machines` is the hub's list.
export function resolveSessionLink(href, { origin, machineId, addresses = [], machines = [] }) {
  const url = parseUrl(href, origin);
  if (!url || url.username || url.password) return null;
  const [, linkedMachine] = url.pathname.match(SESSION_PATH) || [null, null];
  const id = url.searchParams.get('id');
  if (linkedMachine === null || !SESSION_ID.test(id || '')) return null;

  const target = (targetMachine) => ({
    machineId: targetMachine,
    id,
    leafId: url.searchParams.get('leafId') || '',
    targetId: url.searchParams.get('targetId') || '',
  });
  const isRelative = !parseUrl(href) && url.origin === origin;
  if (isRelative) return target(linkedMachine ?? machineId);
  // A machine's own machines (/m/<id>/ on its address) cannot be reached from here.
  // In text from another machine, loopback is that machine. pi-web publishes the
  // port it listens on, so the port in the machine's URL is also its local one.
  if (machineId && isLoopback(url)) {
    if (linkedMachine) return null;
    const machine = machines.find((candidate) => candidate.id === machineId);
    const port = machine && parseUrl(machine.url)?.port;
    return port && port === url.port ? target(machineId) : null;
  }
  if ([origin, ...addresses].some((address) => isSameServer(url, address))) {
    return target(linkedMachine ?? '');
  }
  if (linkedMachine) return null;
  const machine = machines.find((candidate) => parseUrl(candidate.url)?.origin === url.origin);
  return machine ? target(machine.id) : null;
}

function sessionLinkPath({ machineId, id, leafId, targetId }) {
  const params = new URLSearchParams({ id });
  if (leafId) params.set('leafId', leafId);
  if (targetId) params.set('targetId', targetId);
  return pageUrl(`/session?${params}`, machineId);
}

// Corrects the address of a link as soon as the user points at it, focuses it or
// presses it. Opening it in a new tab and copying it then work as well, and the
// app's own click handler (interceptSpaLinkClick) switches to the session.
// `openHere(target)` may take a plain click by returning true.
export function watchSessionLinks({
  machineId,
  getMachines,
  openHere = () => false,
  documentImpl = document,
  windowImpl = window,
}) {
  const { origin } = windowImpl.location;
  const addresses = ownAddresses(documentImpl);
  // A corrected address is not read again: http://127.0.0.1 may be the hub in the
  // address bar and another machine in its text.
  const targets = new WeakMap();

  const onEvent = (event) => {
    const anchor = event.target?.closest?.(MESSAGE_LINK);
    if (!anchor) return;
    if (!targets.has(anchor)) {
      const target = resolveSessionLink(anchor.getAttribute('href'), {
        origin,
        machineId,
        addresses,
        machines: getMachines(),
      });
      // Not remembered: the list of machines may still be loading.
      if (!target) return;
      targets.set(anchor, target);
      anchor.setAttribute('href', origin + sessionLinkPath(target));
    }
    if (event.type !== 'click' || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (openHere(targets.get(anchor))) event.preventDefault();
  };
  for (const type of CORRECTING_EVENTS) documentImpl.addEventListener(type, onEvent, true);
  return () => {
    for (const type of CORRECTING_EVENTS) documentImpl.removeEventListener(type, onEvent, true);
  };
}
