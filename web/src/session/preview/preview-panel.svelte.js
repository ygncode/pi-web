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

async function update(request) {
  const own = ++newest;
  const { on, previews } = await request();
  if (own !== newest) return;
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

/** Shows an app, and opens a preview for it if there is none. */
export async function showApp(appPort, { sessionId = '', path = '/' } = {}) {
  previewPanel.error = null;
  const isOpen = previewPanel.list.some((preview) => preview.appPort === appPort);
  try {
    if (!isOpen) await update(() => openPreview(appPort, sessionId));
    previewPanel.path = path;
    previewPanel.chosen = appPort;
    previewPanel.loads++;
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
