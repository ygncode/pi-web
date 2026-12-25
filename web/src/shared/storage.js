import { currentMachineId } from './machine.js';

// Keep the original key on the hub so existing tabs retain their preferences.
export function machineStorageKey(key, machineId = currentMachineId()) {
  return machineId ? `pi-web:machine:${machineId}:${key}` : key;
}

export function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // silently fail
  }
}
