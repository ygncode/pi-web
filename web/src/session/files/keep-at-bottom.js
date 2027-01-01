import { tick } from 'svelte';
import { isAtBottom, scrollToBottom } from '../live/live-scroll.js';

// Several files can arrive at once. After the first has made the chat longer and before
// it has scrolled, the chat is not at its end, but the others belong there too.
let isStaying = false;

/** Call it before the chat grows: who reads its end stays there. */
export function keepAtBottom() {
  if (!isStaying && !isAtBottom()) return;
  isStaying = true;
  void tick().then(() => scrollToBottom(false));
  setTimeout(() => (isStaying = false));
}
