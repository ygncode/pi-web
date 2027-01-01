import { mount, unmount } from 'svelte';
import EmbeddedFile from '../../components/session/EmbeddedFile.svelte';
import { keepAtBottom } from './keep-at-bottom.js';

/**
 * Svelte action for an element with rendered Markdown: shows the pictures, videos and
 * sounds of ![](file) in their place. `html` is what the element holds, `folders` where
 * a relative name may lead besides the session's folder.
 */
export function embedFiles(node, params) {
  let shown = [];
  let { html } = params;

  function clear() {
    for (const component of shown) void unmount(component);
    shown = [];
  }

  function show({ sessionId, machineId, folders = [], gallery }) {
    const targets = [...node.querySelectorAll('.embedded-file')];
    if (targets.length) keepAtBottom();
    shown = targets.map((target) => {
      const { file: name, label } = target.dataset;
      return mount(EmbeddedFile, {
        target,
        props: { name, label, sessionId, machineId, folders, gallery },
      });
    });
  }

  if (params.sessionId) show(params);
  return {
    update(next) {
      if (next.html === html) return;
      html = next.html;
      clear();
      if (next.sessionId) show(next);
    },
    destroy: clear,
  };
}
