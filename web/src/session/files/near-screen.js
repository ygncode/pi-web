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
    { rootMargin: '1000px' },
  );
  observer.observe(node);
  return { destroy: () => observer.disconnect() };
}
