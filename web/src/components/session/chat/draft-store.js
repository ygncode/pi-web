// Unsent composer content, kept in memory per machine and session. While a
// composer is open its own elements hold the draft; this keeps it in between.
//
// Requests outlive the composer that started them. Content that comes back
// after that (a failed send, a queued message taken off for editing) goes to
// the composer open for that session now, or waits here for the next one.
const drafts = new Map();
const openComposers = new Map();

const keyOf = ({ machineId, sessionId }) => JSON.stringify([machineId, sessionId]);

const isEmpty = ({ text = '', files = [], textAttachments = [] }) =>
  !text.trim() && files.length === 0 && textAttachments.length === 0;

// `isCommand`: a text that starts with "!" may run. Only for one text that says so:
// a message that comes back stays a message, and so do two texts put together.
// `mayHaveRun`: such a command whose answer got lost.
function mergeDrafts(first, second) {
  const [only, other] = first.text?.trim() ? [first, second] : [second, first];
  const isCommand = only.isCommand && !other.text?.trim();
  const both = (key) => [...new Set([...(first[key] || []), ...(second[key] || [])])];
  return {
    text: [first.text, second.text].filter((text) => text?.trim()).join('\n\n'),
    files: both('files'),
    textAttachments: both('textAttachments'),
    ...(isCommand && { isCommand, mayHaveRun: Boolean(only.mayHaveRun) }),
  };
}

/** Puts `draft` in front of what the session's composer holds, open or not. */
export function returnDraft(owner, draft) {
  if (isEmpty(draft)) return;
  const key = keyOf(owner);
  const receive = openComposers.get(key);
  if (receive) receive(draft);
  else drafts.set(key, mergeDrafts(draft, drafts.get(key) || {}));
}

/**
 * Registers the open composer; `receive(draft)` gets the kept draft now and any
 * returned later. Call the result with the unsent content when it closes.
 */
export function openDraft(owner, receive) {
  const key = keyOf(owner);
  openComposers.set(key, receive);
  const kept = drafts.get(key);
  drafts.delete(key);
  if (kept) receive(kept);
  return (unsent) => {
    if (openComposers.get(key) === receive) openComposers.delete(key);
    returnDraft(owner, unsent);
  };
}

export function addDraftToComposer(
  draft,
  {
    textarea,
    attachments,
    autoResizeTextarea = () => {},
    updateSendEnabled = () => {},
    getDraftMode = () => ({}),
    setDraftMode = () => {},
  },
) {
  const typed = textarea.value;
  const { selectionStart, selectionEnd } = textarea;
  const merged = mergeDrafts(draft, {
    text: typed,
    files: attachments.files(),
    textAttachments: attachments.textAttachments(),
    ...getDraftMode(),
  });
  textarea.value = merged.text;
  setDraftMode(merged);
  if (typed.trim()) {
    const shift = merged.text.length - typed.length;
    textarea.setSelectionRange(selectionStart + shift, selectionEnd + shift);
  }
  if (draft.files?.length || draft.textAttachments?.length) {
    attachments.restore({ files: merged.files, textAttachments: merged.textAttachments });
  }
  autoResizeTextarea();
  updateSendEnabled();
}
