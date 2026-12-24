import { SessionIndex } from './session-index.svelte.js';

// A loaded index holding `sessions`, plus `send(change)` to deliver the next
// SSE change. Projects default to the ones the sessions belong to.
export async function loadedIndex({ sessions = [], projects, filterEnabled = false } = {}) {
  const paths = [...new Set(sessions.map((session) => session.project))];
  const index = new SessionIndex({
    fetchSnapshot: async () => ({
      epoch: 'e1',
      seq: 0,
      sessions,
      projects: projects || paths.map((path) => ({ path, enabled: true })),
      filterEnabled,
    }),
  });
  await index.refresh();
  let seq = 0;
  const send = (change) => index.applyChange({ epoch: 'e1', seq: ++seq, ...change });
  return { index, send };
}

export function row(id, name = id, project = '/repo/a', lastActivity = '2026-01-01T00:00:00Z') {
  return { id, name, project, lastActivity };
}
