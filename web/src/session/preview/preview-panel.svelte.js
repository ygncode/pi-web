import { closePreview, fetchPreviews, openPreview } from '../../settings/previews.js';

// The Preview tab, and its sheet on the mobile layout. Previews belong to the
// server; this holds the list and which one is on screen. See
// docs/sequence-flows/previews.md.
export const previewPanel = $state({
  on: false,
  list: [],
  // The app port on screen, 0 for the form that adds one, null for the best match.
  chosen: null,
  path: '/',
  // Grows to load the app again.
  loads: 0,
  // App ports whose page kept taking the keyboard. Only the user shows them again.
  grabbing: [],
  sheetOpen: false,
  error: null,
});

/** Previews show apps on this pi-web's own computer only. */
export function previewAvailable(machineId) {
  return previewPanel.on && machineId === '';
}

/** What to show: the chosen one, else one of this session, else any. */
export function previewOnScreen({ list, chosen }, sessionId) {
  if (chosen === 0) return null;
  return (
    list.find(({ appPort }) => appPort === chosen) ||
    list.find((preview) => preview.sessionId === sessionId) ||
    list[0] ||
    null
  );
}

// Replies can arrive in another order than the requests.
let newest = 0;

// An app that is only slow to answer would lose what the user did in it, because
// showing it again loads it again. So the first "not running" is asked again.
const ASK_AGAIN_MS = 500;
let doubted = new Set();

function withoutFirstMiss(previews) {
  const wasRunning = new Set(
    previewPanel.list.filter(({ running }) => running).map(({ appPort }) => appPort),
  );
  const missed = previews.filter(
    ({ appPort, running }) => !running && wasRunning.has(appPort) && !doubted.has(appPort),
  );
  doubted = new Set(missed.map(({ appPort }) => appPort));
  if (doubted.size) setTimeout(refreshPreviews, ASK_AGAIN_MS);
  return previews.map((preview) =>
    doubted.has(preview.appPort) ? { ...preview, running: true } : preview,
  );
}

async function update(request) {
  const own = ++newest;
  const reply = await request();
  if (own !== newest) return;
  const { on } = reply;
  const previews = withoutFirstMiss(reply.previews);
  const wasRunning = new Map(previewPanel.list.map(({ appPort, running }) => [appPort, running]));
  // An app that came back has to be loaded again.
  if (previews.some(({ appPort, running }) => running && wasRunning.get(appPort) === false)) {
    previewPanel.loads++;
  }
  previewPanel.on = on;
  previewPanel.list = previews;
}

/** Without an answer the last list stays. */
export async function refreshPreviews() {
  try {
    await update(fetchPreviews);
  } catch {
    // The next refresh may work.
  }
}

/** Takes the page of an app away; the app itself keeps running. */
export function stopGrabbing(appPort) {
  if (!previewPanel.grabbing.includes(appPort)) previewPanel.grabbing.push(appPort);
}

/** Loads an app for the user, also one that was taken away. */
export function loadAgain(appPort) {
  previewPanel.grabbing = previewPanel.grabbing.filter((port) => port !== appPort);
  previewPanel.loads++;
}

/**
 * Shows an app, and opens a preview for it if there is none. Without `byUser`, an app
 * that was taken away for grabbing the keyboard stays away.
 */
export async function showApp(appPort, { sessionId = '', path = '/', byUser = true } = {}) {
  previewPanel.error = null;
  const isOpen = previewPanel.list.some((preview) => preview.appPort === appPort);
  try {
    if (!isOpen) await update(() => openPreview(appPort, sessionId));
    previewPanel.path = path;
    previewPanel.chosen = appPort;
    if (byUser) loadAgain(appPort);
    else previewPanel.loads++;
  } catch (err) {
    previewPanel.chosen = 0;
    previewPanel.error = err;
  }
}

export function choosePreview(appPort) {
  previewPanel.error = null;
  previewPanel.path = '/';
  previewPanel.chosen = appPort;
}

export async function endPreview(appPort) {
  previewPanel.error = null;
  try {
    await update(() => closePreview(appPort));
    previewPanel.chosen = null;
    previewPanel.path = '/';
  } catch (err) {
    previewPanel.error = err;
  }
}
