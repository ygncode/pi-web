// State of the activity view on one session page: its rows, and which run the
// Steps panel shows. The panel is a tab of the right sidebar, or a sheet at 900px
// and below.
import { SvelteSet } from 'svelte/reactivity';
import { isTreeMetadata } from '../tree/session-tree.js';
import { sessionRuntime } from '../session-runtime.js';
import { squash } from '../annotations/annotation-range.js';
import { buildRows, indexToolResults, keepUnchangedRows, resultText } from './activity-rows.js';

// How long the end of a run waits for confirmRunEnd() before calls without a result
// count as interrupted.
const LATE_RESULTS_MS = 10_000;

const stepText = (step) =>
  step.kind === 'thought'
    ? step.text
    : JSON.stringify(step.call.arguments ?? '') +
      resultText(step.result) +
      (step.result?.details?.diff || '');

export class ActivityView {
  #model;
  #previousRows = [];
  #idleTimer = null;
  #sawOwnRun = false;

  enabled = $state(true);
  // 'running', 'ended', 'idle' or 'unknown', see buildRows().
  runState = $state('unknown');
  // Below the entries, the chat shows text being written or a message just sent, so
  // the last run is over.
  hasNewerContent = $state(false);

  isOpen = $state(false);
  isNarrow = $state(false);
  // A run is found by any of its steps: earlier messages can add steps in front.
  #openAt = $state('');
  expanded = new SvelteSet();
  // The step to scroll to; a new object for every request.
  requested = $state.raw(null);
  panelElement = $state.raw(null);

  #results = $derived(indexToolResults(this.#model.entries));
  #newestEntryId = $derived(this.#model.entries.findLast((entry) => !isTreeMetadata(entry))?.id);
  rows = $derived.by(() => {
    if (!this.enabled) return [];
    const path = this.#model.activePath;
    // The agent works on the branch with the newest entry, which may not be this one.
    const isWorkedOn = path.some((entry) => entry.id === this.#newestEntryId);
    const isOver = this.hasNewerContent && this.runState === 'running';
    const runState = isOver ? 'unknown' : this.runState;
    const rows = buildRows(path, {
      results: this.#results,
      runState: isWorkedOn ? runState : 'idle',
      previousRows: this.#previousRows,
    });
    this.#previousRows = keepUnchangedRows(this.#previousRows, rows);
    return this.#previousRows;
  });
  // Without a choice of the user, the newest run.
  openRun = $derived(
    this.isOpen
      ? this.rows.find((row) => row.steps?.some((step) => step.id === this.#openAt)) ||
          this.rows.findLast((row) => row.kind === 'activity')
      : undefined,
  );

  constructor(model, { enabled = true } = {}) {
    this.#model = model;
    this.enabled = enabled;
  }

  toggleRun(run) {
    if (this.openRun === run) this.close();
    else this.#open(run);
  }

  close() {
    if (this.isNarrow) this.isOpen = false;
    else sessionRuntime.rightSidebar?.hideSteps();
  }

  /** `isOwnRun`: this pi-web's own worker runs it, so the news that it ended is reliable. */
  setRunState(state, { isOwnRun = false } = {}) {
    if (state === 'idle' && (this.#idleTimer || this.runState === 'ended')) return;
    clearTimeout(this.#idleTimer);
    this.#idleTimer = null;
    // The last results can reach the page after the news that the run ended.
    if (state === 'idle' && this.#sawOwnRun) {
      this.runState = 'unknown';
      this.#idleTimer = setTimeout(() => this.confirmRunEnd(), LATE_RESULTS_MS);
    } else {
      this.runState = state;
    }
    if (state !== 'unknown') this.#sawOwnRun = state === 'running' && isOwnRun;
  }

  /** The page has everything the run wrote. */
  confirmRunEnd() {
    if (!this.#idleTimer) return;
    clearTimeout(this.#idleTimer);
    this.#idleTimer = null;
    this.runState = 'ended';
  }

  dispose() {
    clearTimeout(this.#idleTimer);
  }

  toggleStep(step) {
    if (!this.expanded.delete(step.id)) this.expanded.add(step.id);
  }

  #open(run, step, showsAll = false) {
    if (this.openRun !== run) this.expanded.clear();
    this.#openAt = run.id;
    if (this.isNarrow) {
      sessionRuntime.rightSidebar?.collapse();
      this.isOpen = true;
    } else {
      sessionRuntime.rightSidebar?.showSteps();
    }
    if (step) this.expanded.add(step.id);
    this.requested = step ? { id: step.id, showsAll } : null;
  }

  #find(entryId, quote = '') {
    const belongs = (step) => step.entryId === entryId || step.resultEntryId === entryId;
    const run = this.rows.find((row) => row.steps?.some(belongs));
    if (!run) return null;
    const steps = run.steps.filter(belongs);
    const quoted = quote && steps.find((step) => squash(stepText(step)).includes(squash(quote)));
    return { run, step: quoted || steps[0] };
  }

  /** The line in the chat that stands for an entry which is not shown itself. */
  lineOf(entryId) {
    const found = this.#find(entryId);
    return found && document.getElementById(`activity-${found.run.id}`);
  }

  /** Opens the panel at the step an entry holds; returns the run's line, null without one. */
  reveal(entryId, { quote = '' } = {}) {
    const found = this.#find(entryId, quote);
    if (!found) return null;
    this.#open(found.run, found.step, Boolean(quote));
    return document.getElementById(`activity-${found.run.id}`);
  }
}
