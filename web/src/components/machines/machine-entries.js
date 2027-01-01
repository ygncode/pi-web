import { machineSessions } from '../../index/machine-sessions.svelte.js';
import { otherMachines, showsAllMachines } from '../../index/other-machines.svelte.js';
import { prefetchSession } from '../../routes/session-prefetch.js';
import { t } from '../../shared/i18n.js';
import { isServiceMode } from '../../shared/line-events.js';
import { pageUrl } from '../../shared/machine.js';
import { currentMachineName, machinesStore } from '../../shared/machines-store.svelte.js';
import { systemUsageEnabled } from '../../shared/system-usage.js';
import { firstMachineId, pageMachineId } from '../../shared/view-machine.svelte.js';

// Machine names stay hidden until there is more than one machine to tell apart.
export function hasSeveralMachines() {
  if (machinesStore.self === null) return machinesStore.machines?.length > 1;
  return !!pageMachineId() || machinesStore.machines?.length > 0;
}

// Every machine this page can switch to, the hub (id '') first. Until the list
// has loaded, the machine being viewed is listed without a status.
export function machineEntries() {
  const currentId = pageMachineId();
  const remotes =
    currentId && !machinesStore.loaded
      ? [{ id: currentId, name: currentMachineName(), status: '' }]
      : machinesStore.machines || [];
  // On the website there is no machine of its own: `self` is null once the list has loaded.
  const own =
    machinesStore.self === null || isServiceMode()
      ? []
      : [{ id: '', name: machinesStore.self?.name || t('machines.thisMachine'), status: 'ready' }];
  return [...own, ...remotes].map(({ id, name, status }) => ({
    id,
    name,
    status,
    current: id === currentId,
  }));
}

// Whether the page has no machine at all that its settings and schedules could belong to.
// Only on the website; MachineNeeded.svelte says what to do.
export function lacksMachine() {
  return isServiceMode() && machineEntries().length === 0;
}

export function viewedMachineName(machineId = pageMachineId()) {
  return currentMachineName(machineId) || t('machines.thisMachine');
}

export function machineStatusLabel(status) {
  return t(status ? `machines.status.${status}` : 'machines.checking');
}

// Whether a list of machines shows this one's CPU and memory. Over the website's live
// time requests pass one at a time, and these would hold up the others. The list of
// machines often says so before the line does.
export function showsMachineUsage({ status }) {
  const isOverLiveTime =
    machinesStore.isOverLimit ||
    ['over', 'pausing', 'paused'].includes(machinesStore.liveTime?.state);
  return status === 'ready' && !isOverLiveTime && systemUsageEnabled();
}

// Machines whose lists the sidebar shows. `current` marks the page's own; the
// order stays the same when that changes.
export function listedMachines(ownIndex = null) {
  const id = pageMachineId();
  const own = machineEntries().find((entry) => entry.current) || {
    id,
    name: viewedMachineName(),
    status: '',
    current: true,
  };
  const listed = [
    { ...own, index: ownIndex || machineSessions(id).index },
    ...(showsAllMachines() ? otherMachines.machines : []),
  ];
  const order = [firstMachineId(), '', ...(machinesStore.machines || []).map((m) => m.id)];
  return listed.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
}

// Where choosing a machine leads: the session last open there or its newest one,
// without asking when that is known.
export function machineStartUrl(machineId) {
  const sessionId = machineSessions(machineId).startSessionId();
  return pageUrl(sessionId ? `/session?id=${encodeURIComponent(sessionId)}` : '/', machineId);
}

// One small list per machine, only from machines that can answer.
export async function loadMachineList({ id, status, current }) {
  if (current || !['ready', 'pi_not_ready'].includes(status)) return false;
  const { index } = machineSessions(id);
  if (!index.loaded) await index.load();
  return true;
}

// The user is about to open this machine: fetch what it will show first.
export async function prepareMachine(entry) {
  // Once the user is there, the page itself asks for its session.
  if ((await loadMachineList(entry)) && entry.id !== pageMachineId()) {
    prefetchSession(entry.id, machineSessions(entry.id).startSessionId());
  }
}
