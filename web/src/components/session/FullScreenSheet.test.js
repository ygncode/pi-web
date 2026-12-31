import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRawSnippet, tick } from 'svelte';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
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

it('stays open while it is locked, also on the back gesture', async () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  window.history.replaceState({}, '');
  const children = createRawSnippet(() => ({ render: () => '<p>Busy</p>' }));
  const props = { open: true, title: 'Sheet', children, locked: true };
  const { rerender } = render(FullScreenSheet, props);
  await tick();
  await tick();
  frames[0]();
  await tick();
  const panel = document.querySelector('[role="dialog"]');
  const marker = window.history.state.__piSheet;
  expect(marker).toBeTruthy();

  await fireEvent.keyDown(document, { key: 'Escape' });
  await fireEvent.click(document.querySelector('.pi-sheet-backdrop'));
  expect(document.querySelector('.pi-sheet-close-x').disabled).toBe(true);
  window.history.back();
  await new Promise((resolve) => window.addEventListener('popstate', resolve, { once: true }));
  await tick();
  expect(panel.classList.contains('open')).toBe(true);
  expect(window.history.state.__piSheet).toBe(marker);

  await rerender({ ...props, locked: false });
  await fireEvent.keyDown(document, { key: 'Escape' });
  await waitFor(() => expect(panel.classList.contains('open')).toBe(false));
  await waitFor(() => expect(window.history.state.__piSheet).toBeUndefined());
});

describe('the focus after closing', () => {
  let before, field;

  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    before = document.body.appendChild(document.createElement('button'));
    field = document.body.appendChild(document.createElement('textarea'));
    before.focus();
  });
  afterEach(() => {
    before.remove();
    field.remove();
    vi.useRealTimers();
  });

  async function openThenClose(onClose) {
    const children = createRawSnippet(() => ({ render: () => '<p>Text</p>' }));
    const props = { open: true, title: 'Sheet', children, onClose };
    const { rerender } = render(FullScreenSheet, props);
    await tick();
    await tick();
    frames[0]();
    expect(document.activeElement.getAttribute('role')).toBe('dialog');
    return { close: () => rerender({ ...props, open: false }) };
  }

  it('goes back at once, so that nothing typed is lost', async () => {
    const { close } = await openThenClose();
    await close();
    expect(document.activeElement).toBe(before);
  });

  it('goes back too when the sheet closes before its first frame', async () => {
    const children = createRawSnippet(() => ({ render: () => '<p>Text</p>' }));
    const props = { open: true, title: 'Sheet', children };
    const { rerender } = render(FullScreenSheet, props);
    await tick();
    await tick();
    await rerender({ ...props, open: false });
    frames[0]();
    await tick();
    expect(document.activeElement).toBe(before);
    expect(document.querySelector('[role="dialog"]').classList.contains('open')).toBe(false);
  });

  it('stays where the user put it while the sheet slides away', async () => {
    const { close } = await openThenClose();
    await close();
    field.focus();
    vi.advanceTimersByTime(1000);
    expect(document.activeElement).toBe(field);
  });

  it('stays where the page put it, before or while closing', async () => {
    const first = await openThenClose();
    field.focus();
    await first.close();
    vi.advanceTimersByTime(1000);
    expect(document.activeElement).toBe(field);
    cleanup();
    frames = [];
    before.focus();

    const second = await openThenClose(() => field.focus());
    await second.close();
    vi.advanceTimersByTime(1000);
    expect(document.activeElement).toBe(field);
  });
});
