// The user's shell commands that are not in the session file yet: running, or
// finished while a response is still being written. The server has the list and
// sends it with the `bash` event and in every /api/worker-status answer.
const HANDOVER_MS = 3000;

export class LiveCommands {
  #model;
  #now;
  #known = $state.raw([]);
  // Gone from the server's list, but the page has no entry yet. They stay until
  // the reload that brings it, so that the output does not blink.
  #leaving = $state.raw([]);

  constructor(model, { now = Date.now } = {}) {
    this.#model = model;
    this.#now = now;
  }

  list = $derived.by(() => {
    const entries = this.#model?.entries || [];
    const isSaved = ({ command, startedAt }) =>
      entries.some(
        ({ message }) =>
          message?.role === 'bashExecution' &&
          message.command === command &&
          message.timestamp >= startedAt,
      );
    return [...this.#leaving, ...this.#known].filter((command) => !isSaved(command));
  });

  /** Takes the server's list. Returns whether a command started or ended. */
  apply = (commands) => {
    const next = commands || [];
    const isIn = (list, { startedAt }) => list.some((other) => other.startedAt === startedAt);
    const gone = this.#known.filter(
      (command) => !isIn(next, command) && !['failed', 'not_started'].includes(command.state),
    );
    const isRunning = (list) => list.some(({ state }) => state === 'running');
    const changed = isRunning(next) !== isRunning(this.#known);
    const now = this.#now();
    this.#leaving = [
      ...this.#leaving.filter(
        (command) => !isIn(next, command) && now - command.leftAt < HANDOVER_MS,
      ),
      ...gone.map((command) => ({ ...command, leftAt: now })),
    ];
    this.#known = next;
    return changed;
  };

  add = (command) => {
    if (this.#known.some(({ startedAt }) => startedAt === command.startedAt)) return;
    this.apply([...this.#known, command]);
  };

  /** The page has just read the session file. */
  settle = () => {
    this.#leaving = [];
  };
}
