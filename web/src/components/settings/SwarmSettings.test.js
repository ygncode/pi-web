import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import SwarmSettings from './SwarmSettings.svelte';

const original = { lead: 'Lead well.', node: 'Do the task.' };
let stored;
let saves;

beforeEach(() => {
  stored = { lead: 'My own.', node: original.node };
  saves = [];
  vi.stubGlobal('fetch', async (url, { method = 'GET', body } = {}) => {
    expect(url).toBe('/m/pirc/api/swarm-rules');
    if (method === 'POST') {
      saves.push(JSON.parse(body));
      stored = { ...stored, ...JSON.parse(body) };
    }
    return Response.json({ ...stored, original });
  });
});
afterEach(() => vi.unstubAllGlobals());

it('saves one text at a time and goes back to the original', async () => {
  render(SwarmSettings, { props: { machineId: 'pirc', machineName: 'pirc' } });
  const lead = await screen.findByRole('textbox', { name: 'Rules for the lead' });
  expect(lead).toHaveValue('My own.');
  const [saveLead, saveNode] = screen.getAllByRole('button', { name: 'Save' });
  expect(saveLead).toBeDisabled();
  // Only the changed one offers it.
  const back = screen.getByRole('button', { name: 'Back to the original' });

  const node = screen.getByRole('textbox', { name: 'Rules for the sessions it starts' });
  await userEvent.type(node, ' Quickly.');
  await userEvent.click(back);
  expect(lead).toHaveValue(original.lead);
  await userEvent.click(saveLead);
  await waitFor(() => expect(saves).toEqual([{ lead: original.lead }]));
  expect(node).toHaveValue('Do the task. Quickly.'); // what is typed there stays
  await userEvent.click(saveNode);
  await waitFor(() => expect(saves[1]).toEqual({ node: 'Do the task. Quickly.' }));
});
