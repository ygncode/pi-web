import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import {
  confirmRequest,
  saveConfirmInput,
  settleConfirm,
} from '../../shared/confirm-dialog.svelte.js';
import { jsonResponse } from './machines.test-helpers.js';
import MachineControl from './MachineControl.svelte';

const mini = { id: 'mini', name: 'mini-pc', status: 'ready', control: 1, controlOn: true };
const win = { id: 'win', name: 'setkyar-win' };
const mac = { id: 'mac', name: 'personal-mac' };
const phone = { id: 'vps', name: 'vps' };

function website({ pairs = [], secondFactor = true, available = true, running = [] } = {}) {
  const posts = [];
  const refusals = [];
  const fetchImpl = vi.fn(async (url, { body } = {}) => {
    if (url === '/m/mini/api/control') return jsonResponse({ running });
    if (!body) return jsonResponse({ available, secondFactor, pairs });
    posts.push([url, JSON.parse(body)]);
    if (refusals.length) return refusals.shift();
    const change = JSON.parse(body);
    if (change.to) {
      pairs = pairs.filter(({ from, to }) => from !== change.from || to !== change.to);
      if (change.allowed) pairs = [...pairs, change];
    }
    return jsonResponse({ ok: true });
  });
  return { fetchImpl, posts, refusals };
}

const toggle = (id) => document.querySelector(`[data-control-from="${id}"] input`);
const asks = (id) => document.querySelector(`[data-control-asks="${id}"] input`);
async function show(site, machine = mini) {
  const machines = [machine, win, mac, phone];
  render(MachineControl, { machine, machines, fetchImpl: site.fetchImpl });
  await waitFor(() => expect(toggle('win')).not.toBeNull());
}
const dialog = async () => {
  await waitFor(() => expect(confirmRequest.current).not.toBeNull());
  return confirmRequest.current;
};

afterEach(() => {
  settleConfirm(false);
  cleanup();
});

it('allows a computer only with a code, and shows what is saved', async () => {
  const site = website();
  site.refusals.push(jsonResponse({ code: 'wrong_code' }, 400));
  await show(site);
  await fireEvent.click(toggle('win'));
  const asked = await dialog();
  expect(toggle('win').checked).toBe(false);
  expect(asked.title).toContain('setkyar-win');
  expect(asked.message).toContain('not a sandbox');
  await saveConfirmInput('111111');
  expect(confirmRequest.current.error).toMatch(/not right/);
  await saveConfirmInput('222222');
  await waitFor(() => expect(toggle('win').checked).toBe(true));
  expect(site.posts.at(-1)[1]).toEqual({
    ...{ from: 'win', to: 'mini', allowed: true, withoutAsking: false },
    code: '222222',
  });
  expect(asks('win').checked).toBe(true);
});

it('names every computer that is reached through it, in both directions', async () => {
  const site = website({
    pairs: [
      { from: 'mini', to: 'mac' },
      { from: 'mac', to: 'win' },
      { from: 'vps', to: 'win' },
    ],
  });
  await show(site);
  await fireEvent.click(toggle('win'));
  const { message } = await dialog();
  expect(message).toContain('mini-pc may ask personal-mac for work');
  expect(message).toMatch(/personal-mac, vps may ask setkyar-win|vps, personal-mac may ask/);
});

it('ends it without a code and offers to stop what runs', async () => {
  const site = website({
    pairs: [{ from: 'win', to: 'mini', withoutAsking: true }],
    running: [
      { id: 'a.jsonl', name: 'Tests', computer: 'win' },
      { id: 'b.jsonl', name: 'Of another', computer: 'mac' },
    ],
  });
  await show(site);
  await fireEvent.click(toggle('win'));
  expect((await dialog()).message).toBe(
    'Tests\n\nThis stops only the work on mini-pc. Work that was started from there on other computers goes on.',
  );
  expect(site.posts).toEqual([
    ['/api/machines/control', { from: 'win', to: 'mini', allowed: false }],
  ]);
  settleConfirm(true);
  await waitFor(() => expect(site.posts).toHaveLength(2));
  expect(site.posts[1][0]).toBe('/m/mini/api/chat/cancel?id=a.jsonl');
  await waitFor(() => expect(toggle('win').checked).toBe(false));
});

it('asks for a code to end the questions, and for none to have them again', async () => {
  const site = website({ pairs: [{ from: 'win', to: 'mini', withoutAsking: false }] });
  await show(site);
  await fireEvent.click(asks('win'));
  expect((await dialog()).message).toContain('at any time');
  await saveConfirmInput('333333');
  await waitFor(() => expect(asks('win').checked).toBe(false));
  await waitFor(() => expect(asks('win').disabled).toBe(false));
  await fireEvent.click(asks('win'));
  await waitFor(() => expect(asks('win').checked).toBe(true));
  expect(site.posts.at(-1)[1]).not.toHaveProperty('code');
});

it('warns beside a computer that works without asking, and only there', async () => {
  const to = 'mini';
  const pairs = [
    { from: 'win', to, withoutAsking: true },
    { from: 'mac', to, withoutAsking: false },
  ];
  await show(website({ pairs }));
  const warnings = [...document.querySelectorAll('[data-control-without]')];
  expect(warnings.map((warning) => warning.textContent.trim())).toEqual([
    'setkyar-win may work on mini-pc without asking you.',
  ]);
});

it('without two-step sign-in nothing can be allowed, but everything ended', async () => {
  const site = website({ secondFactor: false, pairs: [{ from: 'mac', to: 'mini' }] });
  await show(site);
  expect(toggle('win').disabled).toBe(true);
  expect(toggle('mac').disabled).toBe(false);
  const isPale = (id) => toggle(id).closest('.settings-row-disabled') !== null;
  expect([isPale('win'), isPale('mac')]).toEqual([true, false]);
  expect(document.querySelector('[data-control-two-step] a')).not.toBeNull();
});

it('says what is missing on the computer', async () => {
  await show(website(), { ...mini, controlOn: false });
  expect(document.querySelector('[data-control-off] code').textContent).toContain(
    'remote control on',
  );
  cleanup();
  await show(website(), { ...mini, control: 0, controlOn: null });
  expect(document.querySelector('[data-control-old]')).not.toBeNull();
});

it.each([
  ['an older website', () => jsonResponse({ error: 'not found' }, 404)],
  ['one that does not offer it', () => jsonResponse({ available: false })],
])('shows nothing on %s', async (_, answer) => {
  const fetchImpl = vi.fn(async () => answer());
  render(MachineControl, { machine: mini, machines: [mini, win], fetchImpl });
  await waitFor(() => expect(fetchImpl).toHaveBeenCalled());
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(document.querySelector('[data-machine-control]')).toBeNull();
});
