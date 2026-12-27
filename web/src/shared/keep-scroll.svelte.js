// Keeps the scroll position of a list whose content is replaced when the user
// goes elsewhere: `key()` names what the list shows. Call it while a component
// initialises; `element()` may be null until the list is rendered.
export function keepScroll(element, key) {
  // eslint-disable-next-line svelte/prefer-svelte-reactivity -- read on a move, never rendered
  const positions = new Map();

  $effect(() => {
    const list = element();
    const shown = key();
    if (!list) return;
    const kept = positions.get(shown);
    if (kept !== undefined && list.scrollTop !== kept) list.scrollTop = kept;
    const onScroll = () => positions.set(shown, list.scrollTop);
    list.addEventListener('scroll', onScroll, { passive: true });
    return () => list.removeEventListener('scroll', onScroll);
  });
}
