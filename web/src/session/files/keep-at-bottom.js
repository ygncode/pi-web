import { tick } from 'svelte';
import { isAtBottom, scrollToBottom } from '../live/live-scroll.js';

/** Call it before the chat grows: who reads its end stays there. */
export function keepAtBottom() {
  if (isAtBottom()) void tick().then(() => scrollToBottom(false));
}
