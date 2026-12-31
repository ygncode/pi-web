import { getSessionRuntime } from '../session-runtime-context.js';
import { t } from '../../shared/i18n.js';

// A session is sent without the pictures of tool results. Until one arrives, an
// empty picture of the same size keeps its place.
function sourceOf({ omitted, mimeType, data, width, height }) {
  if (!omitted) return `data:${mimeType || 'image/png'};base64,${data}`;
  const empty = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"/>`;
  return `data:image/svg+xml,${encodeURIComponent(empty)}`;
}

/**
 * Svelte action for the <img> of a picture in a tool result: use:resultImage={{ image,
 * entryId, name }}. Sets its address, and loads the picture once it is near the screen
 * or the enlarged view asks for it.
 */
export function resultImage(node, params) {
  const { loadImages } = getSessionRuntime();
  let { image, entryId, name = '' } = params;
  let isLoading = false;

  async function load() {
    if (!image.omitted || isLoading || !loadImages) return;
    isLoading = true;
    try {
      await loadImages(entryId);
    } catch (error) {
      node.removeAttribute('src');
      node.alt = t('session.loadEarlierFailed', { error: error.message });
    }
    isLoading = false;
  }

  const observer =
    window.IntersectionObserver &&
    new window.IntersectionObserver((seen) => seen.some((e) => e.isIntersecting) && load(), {
      rootMargin: '600px',
    });

  function show() {
    node.alt = name;
    node.src = sourceOf(image);
    observer?.disconnect();
    if (!image.omitted) return;
    if (observer) observer.observe(node);
    else void load();
  }

  // A click on a missing picture loads it, instead of zooming into nothing.
  function onClick(event) {
    if (!image.omitted) return;
    event.stopPropagation();
    void load();
  }

  node.addEventListener('click', onClick);
  node.addEventListener('pi-picture-needed', load);
  show();
  return {
    update(next) {
      if (next.image === image && next.entryId === entryId) return;
      ({ image, entryId, name = '' } = next);
      show();
    },
    destroy() {
      observer?.disconnect();
      node.removeEventListener('click', onClick);
      node.removeEventListener('pi-picture-needed', load);
    },
  };
}
