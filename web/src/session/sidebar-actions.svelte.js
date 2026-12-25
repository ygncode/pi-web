// Rename / archive / unarchive / delete for the left-sidebar session and
// project rows. Archived sessions move from <agentDir>/sessions to
// <agentDir>/archives (same project-dir layout) through /api/archive.
// Every open tab hears about the change over SSE; the refresh after each action
// covers this tab when its stream is down.
// `machineId` says which machine the row belongs to; the same session id or path
// may exist on several.
import { apiUrl, currentMachineId, pageUrl } from '../shared/machine.js';
import { sessionIndex } from '../index/session-index.svelte.js';
import { otherMachines } from '../index/other-machines.svelte.js';
import { getJSON, postJSON } from '../shared/api.js';
import { confirmDialog } from '../shared/confirm-dialog.svelte.js';
import { t } from '../shared/i18n.js';
import { currentMachineName, machinesStore } from '../shared/machines-store.svelte.js';
import { navigate } from '../shared/navigation.js';
import { showToast } from '../shared/toast.js';
import { renameSession } from './session-menu-actions.js';
import { sessionTitle, setSessionTitle } from './session-title.svelte.js';

export const sidebarActions = $state({ archiveExpanded: false });

export function createSessionOn(path, machineId) {
  return postJSON(apiUrl('/api/new-session', machineId), { path });
}

export function fetchArchive(machineId) {
  return getJSON(apiUrl('/api/archive', machineId));
}

export function updateArchive(body, machineId) {
  return postJSON(apiUrl('/api/archive', machineId), body);
}

const findOtherMachine = (machineId) => otherMachines.machines.find(({ id }) => id === machineId);

function refreshIndex(machineId) {
  if (machineId === currentMachineId()) sessionIndex.refresh();
  else findOtherMachine(machineId)?.index.refresh();
}

function toast(message) {
  showToast(message, { id: 'sidebar-action-toast', duration: 2500 });
}

// Prompts for a new name and renames the session. Resolves to the saved name,
// or '' when cancelled/failed.
export async function renameSessionRow(
  session,
  { machineId = currentMachineId(), windowImpl = window } = {},
) {
  const isOpenSession = () => machineId === currentMachineId() && session.id === sessionTitle.id;
  const current = (isOpenSession() && sessionTitle.name) || session.name || '';
  const next = windowImpl.prompt(t('menu.renamePrompt'), current);
  const trimmed = next ? next.trim() : '';
  if (!trimmed || trimmed === current) return '';
  try {
    const data = await renameSession(session.id, trimmed, { machineId });
    const saved = data?.name || trimmed;
    if (isOpenSession()) setSessionTitle(saved, session.id);
    refreshIndex(machineId);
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
  {
    machineId = currentMachineId(),
    id = '',
    project = '',
    archived = false,
    name = '',
    leavesCurrent = false,
  },
  { confirmImpl = confirmDialog } = {},
) {
  if (action === 'delete') {
    const message = project ? t('sidebar.confirmDeleteProject') : t('sidebar.confirmDeleteSession');
    const showMachine = currentMachineId() || machinesStore.machines.length > 0;
    const machineName =
      machineId === currentMachineId()
        ? currentMachineName()
        : findOtherMachine(machineId)?.name || machineId;
    const confirmed = await confirmImpl({
      title: t('sidebar.confirmDeleteTitle', { name }),
      message: showMachine
        ? `${t('machines.confirmDeleteOn', { name: machineName })} ${message}`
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
      machineId,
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
  refreshIndex(machineId);
  const openSessionStayed = failed.some((session) => session.id === sessionTitle.id);
  if (action !== 'unarchive' && leavesCurrent && !openSessionStayed) navigate(pageUrl('/'));
  return true;
}
