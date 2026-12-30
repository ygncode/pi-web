import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { keepKeyboard } from './keep-keyboard.js';

let chat, iframe, stop, shown, alone, hovered, onGrabbing;

beforeEach(() => {
  vi.useFakeTimers();
  document.body.innerHTML = '<textarea></textarea><iframe></iframe>';
  chat = document.querySelector('textarea');
  iframe = document.querySelector('iframe');
  [shown, alone, hovered] = [true, false, false];
  iframe.matches = () => hovered;
  onGrabbing = vi.fn();
  stop = keepKeyboard(iframe, { mayEnter: () => shown, isAlone: () => alone, onGrabbing });
  chat.focus();
});
afterEach(() => {
  stop();
  vi.useRealTimers();
});

const press = (key, prevented = false) => {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
  if (prevented) event.preventDefault();
  document.activeElement.dispatchEvent(event);
  if (prevented) Object.defineProperty(event, 'defaultPrevented', { value: true });
};
const enterApp = () => {
  iframe.focus();
  window.dispatchEvent(new Event('blur'));
  vi.advanceTimersByTime(1);
};

it('gives the focus back when the app takes it', () => {
  enterApp();
  expect(document.activeElement).toBe(chat);
});

it('lets the user in with a click, and out again', () => {
  press('a');
  vi.advanceTimersByTime(10);
  hovered = true;
  enterApp();
  vi.advanceTimersByTime(5000);
  expect(document.activeElement).toBe(iframe);
  chat.focus();
  hovered = false;
  enterApp();
  expect(document.activeElement).toBe(chat);
});

it('lets the user in with Tab, but not with one the page used itself', () => {
  press('Tab');
  enterApp();
  expect(document.activeElement).toBe(iframe);
  chat.focus();
  press('Tab', true);
  enterApp();
  expect(document.activeElement).toBe(chat);
  press('Tab');
  chat.blur();
  chat.focus();
  enterApp();
  expect(document.activeElement).toBe(chat);
});

it('keeps the keyboard while the user types with the pointer left on the app', () => {
  hovered = true;
  vi.advanceTimersByTime(10);
  press('a');
  enterApp();
  expect(document.activeElement).toBe(chat);
  vi.advanceTimersByTime(1500);
  enterApp();
  expect(document.activeElement).toBe(iframe);
});

it('takes the focus from a hidden app, also one the user was in', () => {
  hovered = true;
  enterApp();
  expect(document.activeElement).toBe(iframe);
  shown = false;
  vi.advanceTimersByTime(300);
  expect(document.activeElement).toBe(chat);
});

it('notices a focus that moved without an event', () => {
  iframe.focus();
  vi.advanceTimersByTime(300);
  expect(document.activeElement).toBe(chat);
});

it('leaves an app alone that covers everything', () => {
  alone = true;
  enterApp();
  expect(document.activeElement).toBe(iframe);
});

const grab = (times, everyMs) => {
  for (let i = 0; i < times; i++) {
    enterApp();
    vi.advanceTimersByTime(everyMs);
  }
};

it('reports an app that takes the focus five times in a short time', () => {
  grab(4, 500);
  expect(onGrabbing).not.toHaveBeenCalled();
  grab(1, 0);
  expect(onGrabbing).toHaveBeenCalledOnce();
  expect(document.activeElement).toBe(chat);
});

it('does not report an app that takes it now and then', () => {
  grab(20, 1000);
  expect(onGrabbing).not.toHaveBeenCalled();
});

it('does not count what the user does, or while the user is nowhere', () => {
  for (let i = 0; i < 10; i++) {
    press('Tab');
    enterApp();
    chat.focus();
  }
  chat.blur();
  document.body.dispatchEvent(new Event('pointerup', { bubbles: true }));
  grab(10, 10);
  alone = true;
  grab(10, 10);
  expect(onGrabbing).not.toHaveBeenCalled();
});
