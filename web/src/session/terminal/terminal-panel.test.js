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

it('is on unless it was turned off, and only for this machine', () => {
  expect(terminalAvailable('')).toBe(true);
  expect(terminalAvailable('pirc')).toBe(false);
  localStorage.setItem(TERMINAL_ENABLED_KEY, 'false');
  readTerminalSetting();
  expect(terminalAvailable('')).toBe(false);
});

it('is not offered in a session without a folder', () => {
  terminalPanel.hasFolder = false;
  expect(terminalAvailable('')).toBe(false);
  terminalPanel.hasFolder = true;
});

it('closes an open panel when the terminal is turned off', () => {
  openTerminalPanel();
  localStorage.setItem(TERMINAL_ENABLED_KEY, 'false');
  readTerminalSetting();
  expect(terminalPanel.open).toBe(false);
});
