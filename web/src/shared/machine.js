// Machine ids and URLs. Pages under /m/<id>/ show that machine; every other page
// shows the pi-web serving them, the hub (id '').
const MACHINE_PATH = /^\/m\/([a-z0-9-]+)(?=\/|$)/;

// The machine in the address bar. It changes before anything on screen does, so
// only the router asks for it. Everything else uses view-machine.svelte.js.
export function currentMachineId({ windowImpl = globalThis.window } = {}) {
  return windowImpl?.location?.pathname?.match(MACHINE_PATH)?.[1] || '';
}

// `path` on the given machine, for page links. The machine has no default: a
// guess would send an action to whichever machine the user went to meanwhile.
export function pageUrl(path, machineId) {
  if (typeof machineId !== 'string') throw new Error(`no machine given for ${path}`);
  return machineId ? `/m/${machineId}${path}` : path;
}

// Same for /api and /events. Only for data the machine owns; the hub's
// own data (themes, sounds, push, version, /api/machines) keeps its plain URL.
export function apiUrl(path, machineId) {
  return pageUrl(path, machineId);
}

// The app route behind a pathname: /m/pirc/session → /session.
export function routePath(pathname) {
  return pathname.replace(MACHINE_PATH, '') || '/';
}
