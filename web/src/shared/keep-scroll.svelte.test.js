/* global $effect */
import { expect, it } from 'vitest';
import { flushSync } from 'svelte';
import { keepScroll } from './keep-scroll.svelte.js';
import { machineGeneration, raiseMachineGeneration } from './machine-generation.svelte.js';

it('returns each list to where it was', () => {
  const list = document.createElement('div');
  const scrollTo = (top) => {
    list.scrollTop = top;
    list.dispatchEvent(new Event('scroll'));
  };
  // Any reactive value will do for what the list shows.
  const stop = $effect.root(() =>
    keepScroll(
      () => list,
      () => machineGeneration('list') % 2,
    ),
  );
  flushSync();
  scrollTo(120);
  raiseMachineGeneration('list');
  flushSync();
  scrollTo(0);
  raiseMachineGeneration('list');
  flushSync();
  expect(list.scrollTop).toBe(120);
  stop();
});
