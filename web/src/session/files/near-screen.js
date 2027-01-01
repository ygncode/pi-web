const SCROLLS = /auto|scroll/;

// The margin of an observer counts only at its root. At the window, what lies just
// outside the scrolled part of the chat would never be near.
function scrollerOf(node) {
  for (let parent = node.parentElement; parent; parent = parent.parentElement)
    if (SCROLLS.test(window.getComputedStyle(parent).overflowY)) return parent;
  return null;
}

/** Svelte action: calls `onNear` once, when the element comes near the visible part. */
export function nearScreen(node, onNear) {
  if (!window.IntersectionObserver) {
    onNear();
    return undefined;
  }
  const observer = new window.IntersectionObserver(
    (seen) => {
      if (!seen.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      onNear();
    },
    { root: scrollerOf(node), rootMargin: '1000px' },
  );
  observer.observe(node);
  return { destroy: () => observer.disconnect() };
}
