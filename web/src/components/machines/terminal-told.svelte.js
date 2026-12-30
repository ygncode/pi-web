// On the piremotecontrol website: of which machines this browser has said that
// the website can open a terminal there. Nobody turns that on by hand.
const KEY = 'pi-web:v1:service:terminal-told';

// Where the setup command and `pi install` put it. Often not in PATH.
export const PI_WEB = '~/.pi/agent/bin/pi-web';

function read() {
  try {
    const ids = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(ids) ? ids : [];
  } catch {
    return [];
  }
}

let told = $state(read());

/** Also what another tab said meanwhile. */
export const refreshTold = () => (told = read());

export const untoldTerminals = (machines) =>
  (machines ?? []).filter(({ id, terminal }) => terminal === true && !told.includes(id));

export function markTerminalsTold(machines) {
  const known = [...read(), ...told];
  told = [...known, ...machines.map(({ id }) => id).filter((id) => !known.includes(id))];
  try {
    localStorage.setItem(KEY, JSON.stringify(told));
  } catch {} // Said again on the next visit.
}
