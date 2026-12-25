// Rename / archive / unarchive / delete for the left-sidebar session and
// project rows. Archived sessions move from <agentDir>/sessions to
// <agentDir>/archives (same project-dir layout) through /api/archive.
// Every open tab hears about the change over SSE; the refresh after each action
// covers this tab when its stream is down.
import { apiUrl, currentMachineId, pageUrl } from '../shared/machine.js';
import { sessionIndex } from '../index/session-index.svelte.js';
import { getJSON, postJSON } from '../shared/api.js';
import { confirmDialog } from '../shared/confirm-dialog.svelte.js';
import { t } from '../shared/i18n.js';
import { currentMachineName, machinesStore } from '../shared/machines-store.svelte.js';
import { navigate } from '../shared/navigation.js';
import { showToast } from '../shared/toast.js';
import { renameSession } from './session-menu-actions.js';
import { sessionTitle, setSessionTitle } from './session-title.svelte.js';

export const sidebarActions = $state({ archiveExpanded: false });

export function fetchArchive() {
  return getJSON(apiUrl('/api/archive'));
}

export function updateArchive(body) {
  return postJSON(apiUrl('/api/archive'), body);
}

function toast(message) {
  showToast(message, { id: 'sidebar-action-toast', duration: 2500 });
}

// Prompts for a new name and renames the session. Resolves to the saved name,
// or '' when cancelled/failed.
export async function renameSessionRow(session, { windowImpl = window } = {}) {
  const current = (session.id === sessionTitle.id && sessionTitle.name) || session.name || '';
  const next = windowImpl.prompt(t('menu.renamePrompt'), current);
  const trimmed = next ? next.trim() : '';
  if (!trimmed || trimmed === current) return '';
  try {
    const data = await renameSession(session.id, trimmed);
    const saved = data?.name || trimmed;
    if (session.id === sessionTitle.id) setSessionTitle(saved, session.id);
    sessionIndex.refresh();
    toast(t('menu.renamed'));
    return saved;
  } catch (err) {
    toast(err?.message || t('git.renameFailed'));
    return '';
  }
}

// Runs archive / unarchive / delete for a session ({ id }) or a whole project
// ({ project }). Delete always asks for confirmation first. `leavesCurrent`
// says the open session is among the ones moving away, so the page leaves it.
// Resolves true when the change was applied, even if a project action left
// some of its sessions behind.
export async function runArchiveAction(
  action,
  { id = '', project = '', archived = false, name = '', leavesCurrent = false },
  { confirmImpl = confirmDialog } = {},
) {
  if (action === 'delete') {
    const message = project ? t('sidebar.confirmDeleteProject') : t('sidebar.confirmDeleteSession');
    const showMachine = currentMachineId() || machinesStore.machines.length > 0;
    const confirmed = await confirmImpl({
      title: t('sidebar.confirmDeleteTitle', { name }),
      message: showMachine
        ? `${t('machines.confirmDeleteOn', { name: currentMachineName() })} ${message}`
        : message,
      confirmLabel: t('common.delete'),
      danger: true,
    });
    if (!confirmed) return false;
  }
  let moved;
  let failed;
  try {
    const result = await updateArchive(
      project ? { action, project, archived } : { action, id, archived },
    );
    moved = result?.count || 0;
    failed = result?.failed || [];
  } catch (err) {
    toast(err?.message || t('sidebar.actionFailed'));
    return false;
  }
  toast(
    failed.length
      ? t('sidebar.someFailed', { failed: failed.length, total: moved + failed.length })
      : t(
          {
            archive: 'sidebar.archived',
            unarchive: 'sidebar.unarchived',
            delete: 'sidebar.deleted',
          }[action],
        ),
  );
  sessionIndex.refresh();
  const openSessionStayed = failed.some((session) => session.id === sessionTitle.id);
  if (action !== 'unarchive' && leavesCurrent && !openSessionStayed) navigate(pageUrl('/'));
  return true;
}
