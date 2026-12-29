// Loaded with import() the first time a terminal opens, so that no other page
// pays for it.
import '@xterm/xterm/css/xterm.css';

export { Terminal } from '@xterm/xterm';
export { FitAddon } from '@xterm/addon-fit';
