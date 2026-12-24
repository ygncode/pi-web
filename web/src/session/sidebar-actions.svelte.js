// Rename / archive / unarchive / delete for the left-sidebar session and
// project rows. Archived sessions move from <agentDir>/sessions to
// <agentDir>/archives (same project-dir layout) through /api/archive.
//
// `sidebarActions.revision` bumps after every change so each sidebar list can
// refresh itself; `remountRevision` bumps only when sessions come back from the
// archive, since restored rows need a fresh paged project list. Until then the
// removed/renamed collections let every list hide or retitle rows at once.
import { SvelteMap, SvelteSet } from 'svelte/reactivity';
import { getJSON, postJSON } from '../shared/api.js';
import { confirmDialog } from '../shared/confirm-dialog.svelte.js';
import { t } from '../shared/i18n.js';
import { navigate } from '../shared/navigation.js';
import { showToast } from '../shared/toast.js';
import { renameSession } from './session-menu-actions.js';
import { sessionTitle, setSessionTitle } from './session-title.svelte.js';

export const sidebarActions = $state({ revision: 0, remountRevision: 0, archiveExpanded: false });
export const removedSessionIds = new SvelteSet();
export const removedProjects = new SvelteSet();
export const renamedSessions = new SvelteMap();

export function fetchArchive() {
  return getJSON('/api/archive');
}

export function updateArchive(body) {
  return postJSON('/api/archive', body);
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
    renamedSessions.set(session.id, saved);
    if (session.id === sessionTitle.id) setSessionTitle(saved, session.id);
    sidebarActions.revision += 1;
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
// Resolves true when the change was applied.
export async function runArchiveAction(
  action,
  { id = '', project = '', archived = false, name = '', leavesCurrent = false },
  { confirmImpl = confirmDialog } = {},
) {
  if (action === 'delete') {
    const confirmed = await confirmImpl({
      title: t('sidebar.confirmDeleteTitle', { name }),
      message: project ? t('sidebar.confirmDeleteProject') : t('sidebar.confirmDeleteSession'),
      confirmLabel: t('common.delete'),
      danger: true,
    });
    if (!confirmed) return false;
  }
  try {
    await updateArchive(project ? { action, project, archived } : { action, id, archived });
  } catch (err) {
    toast(err?.message || t('sidebar.actionFailed'));
    return false;
  }
  toast(
    t(
      {
        archive: 'sidebar.archived',
        unarchive: 'sidebar.unarchived',
        delete: 'sidebar.deleted',
      }[action],
    ),
  );
  if (action === 'unarchive') {
    removedSessionIds.clear();
    removedProjects.clear();
    sidebarActions.remountRevision += 1;
  } else if (!archived) {
    if (project) removedProjects.add(project);
    else removedSessionIds.add(id);
  }
  sidebarActions.revision += 1;
  if (action !== 'unarchive' && leavesCurrent) navigate('/');
  return true;
}
