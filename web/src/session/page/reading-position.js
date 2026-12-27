// Where the user was reading in a session, so that coming back to it does not lose
// the place. Kept in memory, by machine and session. At the bottom nothing is
// kept: the page then follows new messages, as on a first visit.
//
// The position is an entry and its distance from the top, because heights change
// between visits (images, highlighted code, entries loaded in front).
const positions = new Map();
const keyOf = (machineId, sessionId) => `${machineId}/${sessionId}`;
const AT_BOTTOM_PX = 80;

export function watchReadingPosition({ machineId, sessionId, documentImpl = document }) {
  const content = documentImpl.getElementById('content');
  if (!content) return () => {};
  const key = keyOf(machineId, sessionId);
  let frame = 0;
  const remember = () => {
    frame = 0;
    // Hidden behind the notice about an unusable machine.
    if (!content.clientHeight) return;
    if (content.scrollHeight - content.scrollTop - content.clientHeight < AT_BOTTOM_PX) {
      positions.delete(key);
      return;
    }
    const { top } = content.getBoundingClientRect();
    const entries = content.querySelectorAll('[id^="entry-"]');
    const first = [...entries].find((entry) => entry.getBoundingClientRect().bottom > top);
    if (first) {
      positions.set(key, { id: first.id, offset: first.getBoundingClientRect().top - top });
    }
  };
  const onScroll = () => (frame ||= requestAnimationFrame(remember));
  content.addEventListener('scroll', onScroll, { passive: true });
  return () => {
    cancelAnimationFrame(frame);
    content.removeEventListener('scroll', onScroll);
  };
}

/** Returns whether there was a place to go back to. */
export function restoreReadingPosition({ machineId, sessionId, documentImpl = document }) {
  const position = positions.get(keyOf(machineId, sessionId));
  const content = documentImpl.getElementById('content');
  const entry = position && documentImpl.getElementById(position.id);
  if (!content || !entry) return false;
  const top = entry.getBoundingClientRect().top - content.getBoundingClientRect().top;
  content.scrollTop += top - position.offset;
  return true;
}
