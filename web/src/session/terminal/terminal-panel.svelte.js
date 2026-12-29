// Whether the terminal is turned on, and whether its panel is open. The panel
// stays open from one session to the next. The terminals themselves belong to
// the server, see docs/architecture/terminal.md.
export const TERMINAL_ENABLED_KEY = 'pi-web:v1:terminal:enabled';

export const terminalPanel = $state({
  enabled: true,
  // Whether the session on screen has a folder to open a shell in.
  hasFolder: true,
  open: false,
  maximized: false,
  // The user just asked for a terminal. A panel that merely stayed open in
  // another project must not start a shell there, or take the focus.
  asked: false,
});

/** Terminals run on this pi-web's own computer only, not on its other machines. */
export function terminalAvailable(machineId) {
  return terminalPanel.enabled && terminalPanel.hasFolder && machineId === '';
}

/** The setting as this browser knows it. The server decides, and refuses while it is off. */
export function readTerminalSetting(storage = globalThis.localStorage) {
  try {
    terminalPanel.enabled = (storage.getItem(TERMINAL_ENABLED_KEY) ?? 'true') === 'true';
  } catch {
    terminalPanel.enabled = true;
  }
  if (!terminalPanel.enabled) closeTerminalPanel();
}

export function openTerminalPanel() {
  terminalPanel.asked = true;
  terminalPanel.open = true;
}

export function closeTerminalPanel() {
  terminalPanel.open = false;
  terminalPanel.asked = false;
  terminalPanel.maximized = false;
}

export function toggleTerminalPanel() {
  if (terminalPanel.open) closeTerminalPanel();
  else openTerminalPanel();
}
