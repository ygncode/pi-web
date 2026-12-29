import { beforeEach, expect, it } from 'vitest';
import {
  openTerminalPanel,
  readTerminalSetting,
  terminalAvailable,
  terminalPanel,
  TERMINAL_ENABLED_KEY,
} from './terminal-panel.svelte.js';

beforeEach(() => {
  localStorage.clear();
  readTerminalSetting();
});

it('is off until the setting is on, and only for this machine', () => {
  expect(terminalAvailable('')).toBe(false);
  localStorage.setItem(TERMINAL_ENABLED_KEY, 'true');
  readTerminalSetting();
  expect(terminalAvailable('')).toBe(true);
  expect(terminalAvailable('pirc')).toBe(false);
});

it('closes an open panel when the terminal is turned off', () => {
  localStorage.setItem(TERMINAL_ENABLED_KEY, 'true');
  readTerminalSetting();
  openTerminalPanel();
  localStorage.setItem(TERMINAL_ENABLED_KEY, 'false');
  readTerminalSetting();
  expect(terminalPanel.open).toBe(false);
});
