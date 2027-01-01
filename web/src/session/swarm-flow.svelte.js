// Which leads show their swarm as a picture instead of the chat. For the life of the
// page, so that Back from one of its sessions leads to the picture again.
import { SvelteSet } from 'svelte/reactivity';

const open = new SvelteSet();
const keyOf = (machineId, sessionId) => `${machineId}/${sessionId}`;

export const isFlowOpen = (machineId, sessionId) => open.has(keyOf(machineId, sessionId));

export const closeFlow = (machineId, sessionId) => open.delete(keyOf(machineId, sessionId));

export function toggleFlow(machineId, sessionId) {
  const key = keyOf(machineId, sessionId);
  if (!open.delete(key)) open.add(key);
}
