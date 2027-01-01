import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import SwarmSettings from './SwarmSettings.svelte';

const limits = { running: 4, memoryGB: 2, diskGB: 5, load: 1 };
const original = { lead: 'Lead well.', node: 'Do the task.', limits };
let stored;
let saves;

beforeEach(() => {
  stored = { lead: 'My own.', node: original.node, limits };
  saves = [];
  vi.stubGlobal('fetch', async (url, { method = 'GET', body } = {}) => {
    expect(url).toBe('/m/pirc/api/swarm-rules');
    if (method === 'POST') {
      saves.push(JSON.parse(body));
      const change = JSON.parse(body);
      stored = { ...stored, ...change, limits: { ...stored.limits, ...change.limits } };
    }
    return Response.json({ ...stored, original });
  });
});
afterEach(() => vi.unstubAllGlobals());

const append = (field, text) => fireEvent.input(field, { target: { value: field.value + text } });

it('saves one text at a time and goes back to the original', async () => {
  render(SwarmSettings, { props: { machineId: 'pirc', machineName: 'pirc' } });
  const lead = await screen.findByRole('textbox', { name: 'Rules for the lead' });
  expect(lead).toHaveValue('My own.');
  const [saveLead, saveNode] = screen.getAllByRole('button', { name: 'Save' });
  expect(saveLead).toBeDisabled();
  // Only the changed one offers it.
  const back = screen.getByRole('button', { name: 'Back to the original' });

  const node = screen.getByRole('textbox', { name: 'Rules for the sessions it starts' });
  await append(node, ' Quickly.');
  await userEvent.click(back);
  expect(lead).toHaveValue(original.lead);
  await userEvent.click(saveLead);
  await waitFor(() => expect(saves).toEqual([{ lead: original.lead }]));
  expect(node).toHaveValue('Do the task. Quickly.'); // what is typed there stays
  await userEvent.click(saveNode);
  await waitFor(() => expect(saves[1]).toEqual({ node: 'Do the task. Quickly.' }));
});

it('keeps what is typed during a save, and what was not saved when the section is left', async () => {
  const first = render(SwarmSettings, { props: { machineId: 'pirc', machineName: 'pirc' } });
  const lead = await screen.findByRole('textbox', { name: 'Rules for the lead' });
  const answerNow = globalThis.fetch;
  let letGo;
  vi.stubGlobal('fetch', async (...args) => {
    await new Promise((resolve) => (letGo = resolve));
    return answerNow(...args);
  });
  await append(lead, ' One.');
  await userEvent.click(screen.getAllByRole('button', { name: 'Save' })[0]);
  await append(lead, ' Two.');
  letGo();
  await waitFor(() => expect(saves).toEqual([{ lead: 'My own. One.' }]));
  expect(lead).toHaveValue('My own. One. Two.');
  const leaving = new Event('beforeunload', { cancelable: true });
  window.dispatchEvent(leaving);
  expect(leaving.defaultPrevented).toBe(true);

  vi.stubGlobal('fetch', answerNow);
  first.unmount();
  const second = render(SwarmSettings, { props: { machineId: 'pirc', machineName: 'pirc' } });
  const again = await screen.findByRole('textbox', { name: 'Rules for the lead' });
  expect(again).toHaveValue('My own. One. Two.');
  await userEvent.click(screen.getAllByRole('button', { name: 'Save' })[0]);
  await waitFor(() => expect(saves).toHaveLength(2));
  second.unmount();
});

it('saves a limit, and keeps what is saved when the field is empty', async () => {
  render(SwarmSettings, { props: { machineId: 'pirc', machineName: 'pirc' } });
  const running = await screen.findByRole('spinbutton', { name: /at the same time/ });
  await userEvent.clear(running);
  await userEvent.tab();
  expect(running).toHaveValue(4);
  await userEvent.clear(running);
  await userEvent.type(running, '6');
  await userEvent.tab();
  await waitFor(() => expect(saves).toEqual([{ limits: { running: 6 } }]));
});

it('changes two limits one right after the other, and takes parts of a GB', async () => {
  render(SwarmSettings, { props: { machineId: 'pirc', machineName: 'pirc' } });
  const running = await screen.findByRole('spinbutton', { name: /at the same time/ });
  const memory = screen.getByRole('spinbutton', { name: /Free memory/ });
  const answerNow = globalThis.fetch;
  const held = [];
  vi.stubGlobal('fetch', async (...args) => {
    const answer = await answerNow(...args);
    await new Promise((resolve) => held.push(resolve));
    return answer;
  });
  await fireEvent.change(running, { target: { value: '6' } });
  await fireEvent.change(memory, { target: { value: '1.2' } });
  await waitFor(() => expect(held).toHaveLength(2));
  held.reverse().forEach((letGo) => letGo()); // also when the answers change places
  await waitFor(() => expect(stored.limits).toEqual({ ...limits, running: 6, memoryGB: 1.2 }));
  expect(running).toHaveValue(6);
  expect(memory).toHaveValue(1.2);
});
