// Rename / archive / unarchive / delete for the left-sidebar session and
// project rows; the session's own menu renames through here too. Archived
// sessions move from <agentDir>/sessions to <agentDir>/archives (same
// project-dir layout) through /api/archive.
// Every open tab hears about the change over SSE; the refresh after each action
// covers this tab when its stream is down.
// `machineId` says which machine the row belongs to; the same session id or path
// may exist on several.
import { apiUrl, pageUrl } from '../shared/machine.js';
import { pageMachineId } from '../shared/view-machine.svelte.js';
import { machineSessions } from '../index/machine-sessions.svelte.js';
import { otherMachines } from '../index/other-machines.svelte.js';
import { defaultUpdateProject } from '../index/sessions.js';
import { getJSON, postJSON } from '../shared/api.js';
import { forgetDrafts } from '../components/session/chat/draft-store.js';
import { confirmDialog } from '../shared/confirm-dialog.svelte.js';
import { t } from '../shared/i18n.js';
import { currentMachineName, machinesStore } from '../shared/machines-store.svelte.js';
import { navigate } from '../shared/navigation.js';
import { showToast } from '../shared/toast.js';
import { renameSession } from './session-menu-actions.js';
import { sessionTitle, setSessionTitle } from './session-title.svelte.js';

export const sidebarActions = $state({ archiveExpanded: false });

export function fetchArchive(machineId) {
  return getJSON(apiUrl('/api/archive', machineId));
}

export function updateArchive(body, machineId) {
  return postJSON(apiUrl('/api/archive', machineId), body);
}

const findOtherMachine = (machineId) => otherMachines.machines.find(({ id }) => id === machineId);

function refreshIndex(machineId) {
  machineSessions(machineId).index.refresh();
}

function toast(message) {
  showToast(message, { id: 'sidebar-action-toast', duration: 2500 });
}

// Asks for a new name and renames the session. An empty or unchanged name
// changes nothing.
export function askAndRenameSession(session, { machineId = pageMachineId() } = {}) {
  const isOpenSession = () =>
    machineId === sessionTitle.machineId && session.id === sessionTitle.id;
  // On one line, as the lists show it: the field cannot hold a line break.
  const current = ((isOpenSession() && sessionTitle.name) || session.name || '')
    .replace(/\s+/g, ' ')
    .trim();
  return confirmDialog({
    title: t('menu.renamePrompt'),
    confirmLabel: t('menu.rename'),
    input: current,
    save: async (text) => {
      const name = text.trim();
      if (!name || name === current) return;
      let saved;
      try {
        saved = (await renameSession(session.id, name, { machineId })).name || name;
      } catch (err) {
        throw new Error(`${t('git.renameFailed')}: ${err.message}`, { cause: err });
      }
      if (isOpenSession()) setSessionTitle(saved, session.id, machineId);
      refreshIndex(machineId);
      toast(t('menu.renamed'));
    },
  });
}

// Runs archive / unarchive / delete for a session ({ id }) or a whole project
// ({ project }). Delete always asks for confirmation first. `leavesCurrent`
// says the open session is among the ones moving away, so the page leaves it.
// `sessionIds` are the sessions of the project, whose drafts go with them.
// Resolves true when the change was applied, even if a project action left
// some of its sessions behind.
export async function runArchiveAction(
  action,
  {
    machineId = pageMachineId(),
    id = '',
    project = '',
    sessionIds = [id],
    archived = false,
    name = '',
    leavesCurrent = false,
  },
  { confirmImpl = confirmDialog } = {},
) {
  if (action === 'delete') {
    const message = project ? t('sidebar.confirmDeleteProject') : t('sidebar.confirmDeleteSession');
    const showMachine = pageMachineId() || machinesStore.machines.length > 0;
    const machineName =
      machineId === pageMachineId()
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
  const openSessionId = machineSessions(machineId).openSessionId;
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
  if (action === 'delete') {
    const kept = failed.map((failure) => failure.id);
    void forgetDrafts(
      machineId,
      sessionIds.filter((sessionId) => !kept.includes(sessionId)),
    );
  }
  refreshIndex(machineId);
  const openSessionStayed = failed.some(({ id: failedId }) => failedId === openSessionId);
  // The user may have moved on while the request was running.
  const stillThere =
    machineId === pageMachineId() && machineSessions(machineId).openSessionId === openSessionId;
  if (action !== 'unarchive' && leavesCurrent && !openSessionStayed && stillThere) {
    navigate(pageUrl('/', machineId));
  }
  return true;
}

export async function showProject(path, machineId) {
  try {
    await defaultUpdateProject(path, 'enable', machineId);
  } catch (err) {
    toast(err?.message || t('sidebar.actionFailed'));
  }
  refreshIndex(machineId);
}

/** Hides a project from the lists, at once and with Undo: nothing in it changes. */
export async function hideProject({ path, name, isRunning, isOpen, focusFrom = null }, machineId) {
  try {
    await defaultUpdateProject(path, 'hide', machineId);
  } catch (err) {
    const isTooOld = err?.message === 'unknown action';
    showToast(isTooOld ? t('sidebar.hideTooOld') : err?.message || t('sidebar.actionFailed'), {
      id: 'sidebar-action-toast',
      duration: 4000,
    });
    return;
  }
  refreshIndex(machineId);
  const what = t(isOpen ? 'sidebar.projectHiddenLater' : 'sidebar.projectHidden', { name });
  const safe = t(isRunning ? 'sidebar.hiddenKeepsRunning' : 'sidebar.hiddenKeepsAll');
  showToast(`${what} ${safe}`, {
    id: 'sidebar-action-toast',
    duration: 8000,
    action: {
      label: t('sidebar.undo'),
      focusFrom,
      onSelect: () => {
        // The button goes; whoever used the keyboard stays in the sidebar.
        if (focusFrom) document.querySelector('.sidebar-tab.active')?.focus();
        showProject(path, machineId);
      },
    },
  });
}

/** Turns reports on or off for the swarm that this session leads. */
export async function askAboutReports({ id, name }, { machineId }) {
  const url = apiUrl(`/api/swarm?id=${encodeURIComponent(id)}`, machineId);
  try {
    const { reports } = await getJSON(url);
    const isConfirmed = await confirmDialog({
      title: t('swarm.reportsTitle', { name }),
      message: t(reports ? 'swarm.reportsOn' : 'swarm.reportsOff'),
      confirmLabel: t(reports ? 'swarm.reportsTurnOff' : 'swarm.reportsTurnOn'),
    });
    if (isConfirmed) await postJSON(url, { reports: !reports });
  } catch (err) {
    showToast(`${t('sidebar.actionFailed')}: ${err.message}`, {
      id: 'sidebar-action',
      duration: 4000,
    });
  }
}

/** what: 'pause', 'stop' or 'resume', for the swarm that this session leads. */
export async function changeSwarm(what, { id, name }, { machineId }) {
  const isConfirmed =
    what !== 'stop' ||
    (await confirmDialog({
      title: t('swarm.stopTitle', { name }),
      message: t('swarm.stopMessage'),
      confirmLabel: t('swarm.stop'),
      danger: true,
    }));
  if (!isConfirmed) return;
  try {
    const url = apiUrl(`/api/swarm?id=${encodeURIComponent(id)}`, machineId);
    const { paused } = await postJSON(url, { [what]: true });
    // beta.64 has swarms but no pause, and answers as if all was well.
    if (paused !== (what !== 'resume')) throw new Error(t('swarm.pauseTooOld'));
  } catch (err) {
    showToast(`${t('sidebar.actionFailed')}: ${err.message}`, {
      id: 'sidebar-action',
      duration: 4000,
    });
  }
}
