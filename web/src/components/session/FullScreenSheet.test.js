import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createRawSnippet, tick } from 'svelte';
import { cleanup, render } from '@testing-library/svelte';
import FullScreenSheet from './FullScreenSheet.svelte';

let frames;

beforeEach(() => {
  frames = [];
  vi.stubGlobal('requestAnimationFrame', (callback) => frames.push(callback));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

async function openSheet(props = {}) {
  const children = createRawSnippet(() => ({ render: () => '<input aria-label="Name" />' }));
  render(FullScreenSheet, { open: true, title: 'Sheet', children, ...props });
  await tick();
  await tick();
  expect(frames).toHaveLength(1);
}

it('moves the focus into the sheet when it opens', async () => {
  await openSheet();
  frames[0]();
  expect(document.activeElement).toBe(document.querySelector('[role="dialog"]'));
});

it('leaves the focus in a field used before the first frame', async () => {
  await openSheet();
  const field = document.querySelector('input');
  field.focus();
  frames[0]();
  expect(document.activeElement).toBe(field);
});

const headerButtons = () =>
  [...document.querySelectorAll('.pi-sheet-header button')].map((button) =>
    button.getAttribute('aria-label'),
  );

it('has a title and one close button on mobile, also without a desktop close-X', async () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  await openSheet({ showClose: false });
  expect(headerButtons()).toEqual(['Close']);
  expect(document.querySelector('.pi-sheet-header h2').textContent).toBe('Sheet');
});

it('keeps the back link and the optional close-X on desktop', async () => {
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
  await openSheet();
  expect(headerButtons()).toEqual(['Close Sheet', 'Close']);
  cleanup();
  frames = [];
  await openSheet({ showClose: false });
  expect(headerButtons()).toEqual(['Close Sheet']);
});
