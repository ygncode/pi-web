export function isRunningStatus(text, cls) {
  return (
    String(cls).split(' ').includes('running') ||
    text === 'running' ||
    text === 'sending' ||
    text === 'queued' ||
    text === 'accepted' ||
    text === 'cancelling'
  );
}

// Status class while a manual compaction runs: the session is busy ("running":
// the stop button shows, Enter queues), but no response is being written, so
// the message pane shows no working preview for it.
export const COMPACTING_STATUS_CLASS = 'running compacting';

// Status class while only a shell command runs. Not "running": messages are sent
// at once, not queued, because the command may never end.
export const COMMAND_STATUS_CLASS = 'command';

// Reactive toolbar state shared between the live runtime (chat-composer-runtime.js)
// and the declarative <ChatToolbar>. The runtime mutates these fields; the
// component reads them through bindings. Replaces the former imperative
// getElementById/textContent DOM mutation. Live-only.
export class ChatToolbarState {
  statusText = $state('');
  statusClass = $state('');
  // The last status request got no usable answer: the status may be out of date.
  isStatusStale = $state(false);
  modelLabel = $state('');
  thinkingLevel = $state('');
  knownModelLabel = $state('');
  knownThinkingLevel = $state('');
  // The machine cannot be reached: nothing is sent, and the text stays in the box.
  isOffline = $state(false);
  // Running outside pi-web (e.g. a terminal pi): shown, but not cancellable here.
  externalRun = $state(false);
  // The server said that its own worker runs the session. Not true for a message
  // that is only being sent.
  isOwnRun = $state(false);
  // Why the scheduled run this session was created for never started.
  startError = $state('');
  // Why pi did not take the last message.
  sendError = $state('');
  // pi was closed while a background job still ran.
  isJobLeft = $state(false);
  // Stop was pressed some seconds ago and nothing has answered yet.
  isStopWaiting = $state(false);
  // Text or attachments waiting in the composer: while a run is active this
  // decides whether the action button stops the run or queues the draft.
  hasDraft = $state(false);
  // Set while what is typed would run as a shell command (see bash-command.js).
  commandDraft = $state.raw(null);
  // Set while what is typed starts with "!" but stays a message.
  isMessageDraft = $state(false);
  // What the user must know about a draft that came back after the app was closed.
  draftNotices = $state([]);

  // Injected by the runtime once the context-usage controller exists.
  updateContextUsage = () => {};
  // Injected by the runtime: sends the draft although it starts with "!".
  sendAsMessage = () => {};
  // The opposite, without running it yet.
  changeToCommand = () => {};

  isRunning = $derived(isRunningStatus(this.statusText, this.statusClass));
  // Busy with a manual compaction rather than a response (see COMPACTING_STATUS_CLASS).
  isCompacting = $derived(this.statusClass.split(' ').includes('compacting'));

  isCommandRunning = $derived(this.statusClass === COMMAND_STATUS_CLASS);

  setStatus = (text, cls = '') => {
    this.statusText = text;
    this.statusClass = cls;
  };

  setStatusStale = (isStale) => {
    this.isStatusStale = isStale;
  };

  setModelLabel = (label) => {
    if (label) this.modelLabel = label;
    this.updateContextUsage();
  };

  setOwnRun = (isOwnRun) => {
    this.isOwnRun = isOwnRun;
  };

  setExternalRun = (external) => {
    this.externalRun = !!external;
  };

  setStartError = (error) => {
    this.startError = error;
  };

  setStopWaiting = (isWaiting) => {
    this.isStopWaiting = isWaiting;
  };

  setSendError = (error) => {
    this.sendError = error;
  };

  setJobLeft = (isJobLeft) => {
    this.isJobLeft = isJobLeft;
  };

  setHasDraft = (hasDraft) => {
    if (this.hasDraft && !hasDraft) this.draftNotices = [];
    this.hasDraft = !!hasDraft;
  };

  setCommandDraft = (command) => {
    this.commandDraft = command;
  };

  setMessageDraft = (isMessage) => {
    this.isMessageDraft = isMessage;
  };

  addDraftNotice = (notice) => {
    if (!this.draftNotices.includes(notice)) this.draftNotices.push(notice);
  };

  setThinkingLabel = (level) => {
    this.thinkingLevel = level || '';
  };

  getKnownModelLabel = () => this.knownModelLabel;
  setKnownModelLabel = (label) => {
    this.knownModelLabel = label;
  };
  getKnownThinkingLevel = () => this.knownThinkingLevel;
  setKnownThinkingLevel = (level) => {
    this.knownThinkingLevel = level;
  };
}
