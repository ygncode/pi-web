import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { leaveStartLogo, uncoverStartLogo } from './start-logo.js';

const logo = () => document.getElementById('start-logo');

beforeEach(() => {
  document.body.innerHTML = '<div id="start-logo"></div>';
});

afterEach(() => {
  document.body.innerHTML = '';
  localStorage.clear();
});

it('removes the logo only when its fade is over', async () => {
  let endFade;
  logo().getAnimations = () => [{ finished: new Promise((resolve) => (endFade = resolve)) }];
  leaveStartLogo();
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(logo().className).toBe('leaving');
  endFade();
  await vi.waitFor(() => expect(logo()).toBeNull());
});

it('does not stay over the page when its fade never ends', () => {
  vi.useFakeTimers();
  try {
    logo().getAnimations = () => [{ finished: new Promise(() => {}) }];
    leaveStartLogo();
    vi.advanceTimersByTime(999);
    expect(logo()).not.toBeNull();
    vi.advanceTimersByTime(1);
    expect(logo()).toBeNull();
  } finally {
    vi.useRealTimers();
  }
});

it('removes it at once without a fade, and does nothing afterwards', async () => {
  leaveStartLogo();
  uncoverStartLogo();
  await vi.waitFor(() => expect(logo()).toBeNull());
  leaveStartLogo();
  uncoverStartLogo();
});

it('keeps the translated messages for a start without this code', () => {
  leaveStartLogo();
  expect(Object.keys(JSON.parse(localStorage.getItem('pi-web-start-texts')))).toEqual([
    'failed',
    'slow',
    'hint',
    'loading',
    'retry',
  ]);
});
