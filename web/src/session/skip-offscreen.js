// A long chat is slow because the browser styles and lays out all of it with each change.
// session.css lets it skip the messages that are off screen and have `data-measured`.
// They get that only after they were laid out once, because the browser then keeps their
// height: everything that scrolls to a place relies on right heights. Short chats are
// left alone.

const MANY_ROWS = 300;

/** Svelte action for the list of messages, which are its children: use:skipOffscreen={rows}. */
export function skipOffscreen(list, rows, { windowImpl = window } = {}) {
  let frame = 0;
  let width = 0;

  const measured = () => list.querySelectorAll(':scope > [data-measured]');
  function mark() {
    frame = 0;
    for (const message of list.children) message.dataset.measured ??= '';
  }
  // The height is kept at the end of a frame, so the first one is too early.
  function markLater() {
    windowImpl.cancelAnimationFrame(frame);
    if (rows.length < MANY_ROWS) return;
    frame = windowImpl.requestAnimationFrame(() => {
      frame = windowImpl.requestAnimationFrame(mark);
    });
  }

  // With another width the heights are others too.
  const observer =
    windowImpl.ResizeObserver &&
    new windowImpl.ResizeObserver(([{ contentRect }]) => {
      if (width && contentRect.width !== width) {
        for (const message of measured()) delete message.dataset.measured;
        markLater();
      }
      width = contentRect.width;
    });
  // The list has no box of its own.
  if (list.parentElement) observer?.observe(list.parentElement);
  markLater();

  return {
    update(next) {
      rows = next;
      markLater();
    },
    destroy() {
      windowImpl.cancelAnimationFrame(frame);
      observer?.disconnect();
    },
  };
}
