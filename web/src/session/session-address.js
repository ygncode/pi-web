import { pageUrl } from '../shared/machine.js';

// Whether the address still names this session page. It changes before the page
// is replaced, so an action that finishes late uses this to leave the user on
// the page they have since chosen.
export function addressNamesSession({ sessionId, machineId, windowImpl = window }) {
  const { pathname, search } = windowImpl.location;
  return (
    pathname === pageUrl('/session', machineId) &&
    new URLSearchParams(search).get('id') === sessionId
  );
}

// Whether the address is still the start page of this machine.
export function addressIsHome(machineId, { windowImpl = window } = {}) {
  return windowImpl.location.pathname.replace(/\/$/, '') + '/' === pageUrl('/', machineId);
}
