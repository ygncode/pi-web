import { afterEach, expect, it } from 'vitest';
import { cleanup, render, waitFor } from '@testing-library/svelte';
import { jsonResponse } from '../machines/machines.test-helpers.js';
import ThisPiWebSettings from './ThisPiWebSettings.svelte';

afterEach(cleanup);

async function open(info) {
  render(ThisPiWebSettings, { fetchImpl: async () => jsonResponse(info) });
  await waitFor(() => expect(document.querySelector('[data-this-pi-web-token]')).not.toBeNull());
  return document.querySelector('[data-this-pi-web]').textContent;
}
const commands = () => [...document.querySelectorAll('code')].map((el) => el.textContent);

it('says that only this computer can use it without a token', async () => {
  const text = await open({ name: 'mini', token: false, website: null });
  expect(text).toContain('mini');
  expect(text).toContain('No access token is set');
  expect(text).toContain('Not set up for a website');
  expect(commands()).toEqual([]);
});

it('shows the commands for the token and for ending the connection', async () => {
  const disconnect = '/opt/pi-web remote disconnect';
  const text = await open({
    name: 'mini',
    token: true,
    website: { host: 'app.piremotecontrol.com', status: 'x', disconnect },
  });
  expect(text).toContain('Set up for app.piremotecontrol.com');
  expect(commands()).toEqual(['/pi-web token', disconnect]);
});

it('shows how to find out why a key cannot be used', async () => {
  const text = await open({
    name: 'mini',
    token: true,
    website: { host: '', status: '/opt/pi-web remote status', disconnect: 'x' },
  });
  expect(text).toContain('cannot be used');
  expect(commands()).toEqual(['/pi-web token', '/opt/pi-web remote status']);
});
