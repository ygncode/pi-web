import { otherMachines, showsAllMachines } from '../../index/other-machines.svelte.js';
import { t } from '../../shared/i18n.js';
import { currentMachineId } from '../../shared/machine.js';
import { currentMachineName, machinesStore } from '../../shared/machines-store.svelte.js';

// Machine names stay hidden until there is more than one machine to tell apart.
export function hasSeveralMachines() {
  return !!currentMachineId() || machinesStore.machines?.length > 0;
}

// Every machine this page can switch to, the hub (id '') first. Until the list
// has loaded, the machine being viewed is listed without a status.
export function machineEntries() {
  const currentId = currentMachineId();
  const remotes =
    currentId && !machinesStore.loaded
      ? [{ id: currentId, name: currentMachineName(), status: '' }]
      : machinesStore.machines || [];
  return [
    { id: '', name: machinesStore.self?.name || t('machines.thisMachine'), status: 'ready' },
    ...remotes,
  ].map(({ id, name, status }) => ({ id, name, status, current: id === currentId }));
}

export function viewedMachineName() {
  return currentMachineName() || t('machines.thisMachine');
}

export function machineStatusLabel(status) {
  return t(status ? `machines.status.${status}` : 'machines.checking');
}

// Machines whose lists the sidebar shows, with the page's own (`current`) first.
// `index` is the page's own session index.
export function listedMachines(index) {
  const own = machineEntries().find((entry) => entry.current) || {
    id: currentMachineId(),
    name: viewedMachineName(),
    status: '',
    current: true,
  };
  return [{ ...own, index }, ...(showsAllMachines() ? otherMachines.machines : [])];
}
