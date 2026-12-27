// State of the activity view on one session page: its rows, and which run the
// Steps panel shows. The panel is a tab of the right sidebar, or a sheet at 900px
// and below.
import { SvelteSet } from 'svelte/reactivity';
import { sessionRuntime } from '../session-runtime.js';
import { squash } from '../annotations/annotation-range.js';
import { buildRows, indexToolResults, keepUnchangedRows, resultText } from './activity-rows.js';

const stepText = (step) =>
  step.kind === 'thought'
    ? step.text
    : JSON.stringify(step.call.arguments ?? '') +
      resultText(step.result) +
      (step.result?.details?.diff || '');

export class ActivityView {
  #model;
  #previousRows = [];

  enabled = $state(true);
  // 'running', 'idle' or 'unknown', see buildRows().
  runState = $state('unknown');
  // The preview shows the text the agent is writing, so its last run is over.
  answering = $state(false);

  isOpen = $state(false);
  isNarrow = $state(false);
  // A run is found by any of its steps: earlier messages can add steps in front.
  #openAt = $state('');
  expanded = new SvelteSet();
  // The step to scroll to; a new object for every request.
  requested = $state.raw(null);
  panelElement = $state.raw(null);

  #results = $derived(indexToolResults(this.#model.entries));
  rows = $derived.by(() => {
    if (!this.enabled) return [];
    const isAnswering = this.answering && this.runState === 'running';
    const rows = buildRows(this.#model.activePath, {
      results: this.#results,
      runState: isAnswering ? 'unknown' : this.runState,
    });
    this.#previousRows = keepUnchangedRows(this.#previousRows, rows);
    return this.#previousRows;
  });
  openRun = $derived(
    this.isOpen && this.enabled
      ? this.rows.find((row) => row.steps?.some((step) => step.id === this.#openAt))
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

  openNewest() {
    const run = this.rows.findLast((row) => row.kind === 'activity');
    if (run) this.#open(run);
    else this.isOpen = true;
  }

  close() {
    this.isOpen = false;
  }

  toggleStep(step) {
    if (!this.expanded.delete(step.id)) this.expanded.add(step.id);
  }

  #open(run, step, showsAll = false) {
    if (this.openRun !== run) this.expanded.clear();
    if (this.isNarrow) sessionRuntime.rightSidebar?.collapse();
    this.#openAt = run.id;
    this.isOpen = true;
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
