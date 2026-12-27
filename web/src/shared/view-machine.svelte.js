// Which machine a piece of the UI belongs to. Moving to another machine does not
// reload the page, so there are three answers, and mixing them up sends an
// action to the wrong machine:
//
//   currentMachineId()  the address bar. Changes first. Only for the router.
//   pageMachineId()     the shell (sidebar, machine menu, ⌘K). Reactive.
//   viewMachine()       one session page, settings page or schedules page. Fixed
//                       for its whole life: it stays on screen for a moment
//                       after the address changed, and its requests, timers and
//                       teardown run even later.
//
// See docs/architecture/machines.md.
import { getContext, hasContext, setContext } from 'svelte';
import { currentMachineId } from './machine.js';

const VIEW_MACHINE = Symbol('pi:view-machine');

// Null until the router has set it; then the address bar is the answer.
let pageMachine = $state.raw(null);
// The machine this tab was opened on. Lists start with it and keep that order, so
// that nothing moves under the pointer when the user goes to another machine.
let firstMachine = null;

export function setPageMachine(machineId) {
  if (pageMachine === null || machineId === null) firstMachine = machineId;
  pageMachine = machineId;
}

export function firstMachineId() {
  return firstMachine ?? currentMachineId();
}

export function pageMachineId() {
  return pageMachine ?? currentMachineId();
}

// Called by the component that is rebuilt per machine, while it initialises.
export function setViewMachine(machineId) {
  setContext(VIEW_MACHINE, machineId);
}

// Call it while a component initialises and keep the result. A component that
// mounts late still gets the machine of the view it is part of.
export function viewMachine() {
  return hasContext(VIEW_MACHINE) ? getContext(VIEW_MACHINE) : pageMachineId();
}
