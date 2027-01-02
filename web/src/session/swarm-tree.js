// The answer of /api/swarm as a tree for SwarmFlow.svelte. Pure.

// How a session stands, the most urgent first.
function stateOf(session, started, isPaused) {
  if (session.question) return 'needs';
  if (session.state === 'running') return 'working';
  if (session.state === 'held') return 'held';
  if (session.state === 'offline') return 'offline';
  // It is not known how its run ended, so not "done".
  if (session.machine && !session.endKnown) return 'idle';
  if (isPaused && session.ended) return 'paused';
  if (session.ended === 'failed' || session.ended === 'cut_off') return 'failed';
  if (started.some(({ state }) => ['working', 'held', 'waits'].includes(state))) return 'waits';
  return session.ended === 'stopped' ? 'stopped' : 'done';
}

/** { lead, nodes }: nodes has all of them, lead is null without one. Each node has its
 * session, state, `started` nodes, and `asks` when it or one below it has a question. */
export function swarmTree({ sessions = [], paused = false }) {
  const shown = sessions.filter(({ state }) => state !== 'archived');
  // On its own machine or here. Another machine chooses its ids, also one that is used here.
  const starterOf = ({ startedBy, machine = '', level = 1 }) => {
    const found = sessions.filter((up) => up.id === startedBy && (up.level ?? 0) < level);
    return found.find((up) => (up.machine || '') === machine) || found.find((up) => !up.machine);
  };
  // What an archived session started is below the one above it.
  function parentOf(session) {
    let up = starterOf(session);
    for (let level = 0; up?.state === 'archived' && level < sessions.length; level += 1) {
      up = starterOf(up);
    }
    return up?.state === 'archived' ? undefined : up;
  }
  const nodes = [];
  const seen = new Set();
  function nodeOf(session) {
    seen.add(session);
    const started = shown
      .filter((other) => !seen.has(other) && parentOf(other) === session)
      .map(nodeOf);
    const node = { session, started, state: stateOf(session, started, paused) };
    node.asks = node.state === 'needs' || started.some(({ asks }) => asks);
    nodes.push(node);
    return node;
  }
  const first = shown.find((session) => !parentOf(session));
  return { lead: first ? nodeOf(first) : null, nodes };
}

/** Reached through the website: this pi-web has no pages of that computer. */
export const isOnWebsite = ({ machine }) => !!machine && machine.includes(' ');

/** The same id on two machines is two sessions. */
export const keyOfNode = ({ session }) => `${session.machine || ''}/${session.id}`;

/** Those that are done and started nobody are shown together. */
export function splitDone(started) {
  const isDone = (node) => node.state === 'done' && node.started.length === 0;
  return { shown: started.filter((node) => !isDone(node)), done: started.filter(isDone) };
}
