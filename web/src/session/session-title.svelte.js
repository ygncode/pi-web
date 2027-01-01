import { shownSessionName } from '../index/sessions.js';

// Shared reactive title of the open session. SessionHeader renders it and owns
// the document.title sync; the sidebar rows show it for the open session;
// CommandMenu (manual rename) and LiveReload (auto-title SSE) update it through
// setSessionTitle instead of poking the DOM. `id` and `machineId` say which
// session the name belongs to, so a row never shows the previous session's name
// mid-switch.
export const sessionTitle = $state({ id: '', machineId: '', name: '' });

export function setSessionTitle(name, id, machineId) {
  const trimmed = String(name ?? '').trim();
  if (!trimmed) return;
  sessionTitle.name = shownSessionName(trimmed, id || sessionTitle.id);
  if (id) sessionTitle.id = id;
  if (machineId !== undefined) sessionTitle.machineId = machineId;
}
