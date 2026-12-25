// The machine this page belongs to. Pages under /m/<id>/ use that machine;
// every other page uses the pi-web serving them (the hub). Switching machine is
// a full page load, so this never changes while a page is open.
const MACHINE_PATH = /^\/m\/([a-z0-9-]+)(?=\/|$)/;

export function currentMachineId({ windowImpl = globalThis.window } = {}) {
  return windowImpl?.location?.pathname?.match(MACHINE_PATH)?.[1] || '';
}

// `path` on the given machine ('' = the hub), for page links.
export function pageUrl(path, machineId = currentMachineId()) {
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
