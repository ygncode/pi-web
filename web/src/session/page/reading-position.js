import { tick } from 'svelte';
import { sessionRuntime } from '../session-runtime.js';

// Where the user was reading in a session, so that coming back to it does not lose
// the place. Kept in memory, by machine and session. At the bottom nothing is
// kept: the page then follows new messages, as on a first visit.
//
// The position is an entry and its distance from the top, because heights change
// between visits (images, highlighted code, entries loaded in front).
const positions = new Map();
const keyOf = (machineId, sessionId) => `${machineId}/${sessionId}`;
const AT_BOTTOM_PX = 80;

// An entry, or the line of the activity view that stands for several.
const PLACES = '[id^="entry-"], .activity';
const entryIdOf = (el) => el.dataset.entryId || el.id.slice('entry-'.length);
const findPlace = (entryId) =>
  document.getElementById(`entry-${entryId}`) || sessionRuntime.activity?.lineOf(entryId);

/** The place at the top of the pane; null at the bottom. */
function currentPosition(content) {
  if (content.scrollHeight - content.scrollTop - content.clientHeight < AT_BOTTOM_PX) return null;
  const { top } = content.getBoundingClientRect();
  const first = [...content.querySelectorAll(PLACES)].find(
    (place) => place.getBoundingClientRect().bottom > top,
  );
  return first && { id: entryIdOf(first), offset: first.getBoundingClientRect().top - top };
}

function scrollToPosition(content, { id, offset }) {
  const place = findPlace(id);
  if (!place) return false;
  const { top, bottom } = place.getBoundingClientRect();
  // A run is one line in one view and may be many screens long in the other.
  const keptOffset = Math.max(offset, top - bottom);
  content.scrollTop += top - content.getBoundingClientRect().top - keptOffset;
  sessionRuntime.followScroll?.leaveBottom();
  return true;
}

export function watchReadingPosition({ machineId, sessionId }) {
  const content = document.getElementById('content');
  if (!content) return () => {};
  const key = keyOf(machineId, sessionId);
  let frame = 0;
  const remember = () => {
    frame = 0;
    // Hidden behind the notice about an unusable machine.
    if (!content.clientHeight) return;
    const position = currentPosition(content);
    if (position) positions.set(key, position);
    else if (position === null) positions.delete(key);
  };
  const onScroll = () => (frame ||= requestAnimationFrame(remember));
  content.addEventListener('scroll', onScroll, { passive: true });
  return () => {
    cancelAnimationFrame(frame);
    content.removeEventListener('scroll', onScroll);
  };
}

/** Returns whether there was a place to go back to. */
export function restoreReadingPosition({ machineId, sessionId }) {
  const position = positions.get(keyOf(machineId, sessionId));
  const content = document.getElementById('content');
  return Boolean(content && position) && scrollToPosition(content, position);
}

/** Turns the activity view on or off without losing the place. */
export async function showActivityView(activity, enabled) {
  const content = document.getElementById('content');
  const position = content && currentPosition(content);
  if (!enabled && activity.isNarrow) activity.close();
  else if (!enabled) sessionRuntime.rightSidebar?.undoShowSteps();
  activity.enabled = enabled;
  await tick();
  if (!content) return;
  if (position) scrollToPosition(content, position);
  else if (position === null) content.scrollTop = content.scrollHeight;
}
