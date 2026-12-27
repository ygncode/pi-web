// An id can come to mean another computer: its machine was removed and added
// again, or got a new URL. Each time the id's generation goes up, and whatever was
// built or requested for an older one is dropped instead of shown.
import { SvelteMap } from 'svelte/reactivity';

const generations = new SvelteMap();

export function machineGeneration(machineId) {
  return generations.get(machineId) || 0;
}

export function raiseMachineGeneration(machineId) {
  generations.set(machineId, machineGeneration(machineId) + 1);
}
