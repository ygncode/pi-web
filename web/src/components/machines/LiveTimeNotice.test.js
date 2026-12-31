import { afterEach, beforeEach, expect, it } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import { machinesStore } from '../../shared/machines-store.svelte.js';
import { pirc, resetMachines, setMachines } from './machines.test-helpers.js';
import LiveTimeNotice from './LiveTimeNotice.svelte';

const notice = () => document.querySelector('[data-live-time]');
const until = Date.UTC(2027, 0, 1);
const told = (state, usedHours) => {
  machinesStore.liveTime = { state, usedHours, hours: 60, pauseHours: 180, until };
};

beforeEach(() => {
  localStorage.clear();
  resetMachines();
  setMachines([pirc], null);
});
afterEach(() => {
  cleanup();
  resetMachines();
});

it('says nothing while there is enough live time', () => {
  render(LiveTimeNotice);
  expect(notice()).toBeNull();
});

it.each([
  ['near', 48, /48 of 60 hours/],
  ['over', 60, /when they are finished/],
  ['pausing', 120, /120 hours.*At 180 hours.*sessions, schedules/s],
  ['paused', 180, /paused here until.*go on running.*remove a machine/s],
])('%s: says what happens', (state, used, text) => {
  told(state, used);
  render(LiveTimeNotice);
  expect(notice().textContent).toMatch(text);
  expect(notice().textContent).not.toMatch(/undefined|NaN|[{}]/);
});

it('says each step once, also after a reload, and the pause after each reload', async () => {
  told('near', 48);
  const first = render(LiveTimeNotice);
  await fireEvent.click(notice().querySelector('button'));
  expect(notice()).toBeNull();
  first.unmount();
  render(LiveTimeNotice);
  expect(notice()).toBeNull();
  cleanup();
  for (const [state, again] of [
    ['pausing', false],
    ['paused', true],
  ]) {
    told(state, 130);
    render(LiveTimeNotice);
    await fireEvent.click(notice().querySelector('button'));
    expect(notice()).toBeNull();
    cleanup();
    // Built again, as on the way to Settings and back.
    render(LiveTimeNotice);
    expect(notice()).toBeNull();
    machinesStore.liveTimeRead = ''; // a reload
    cleanup();
    render(LiveTimeNotice);
    expect(!!notice()).toBe(again);
    cleanup();
  }
});

it('says it for a website that only sends the limit on the line', () => {
  machinesStore.isOverLimit = true;
  render(LiveTimeNotice);
  expect(notice().dataset.liveTime).toBe('over');
});

it.each(['namesNotice', 'displayNotice'])(
  'waits for the notice with the same place: %s',
  (name) => {
    told('paused', 180);
    machinesStore[name] = true;
    render(LiveTimeNotice);
    expect(notice()).toBeNull();
  },
);
