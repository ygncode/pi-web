import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import AutoUpdateNotice from './AutoUpdateNotice.svelte';
import AutoUpdateSetting from './AutoUpdateSetting.svelte';
import { jsonResponse } from './machines.test-helpers.js';

const q = (selector) => document.querySelector(selector);
const at = '2027-01-05T19:10:00Z';
const off = { on: false, from: '02:00', until: '05:00', releaseHours: 12, idleMinutes: 30 };

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function answer(status, change = (body) => jsonResponse({ ...status, ...body })) {
  const requests = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url, init = {}) => {
      if (init.method !== 'POST') return jsonResponse(status);
      const body = JSON.parse(init.body);
      requests.push({ url, body });
      return change(body);
    }),
  );
  return requests;
}

async function showSwitch(status, change) {
  const requests = answer(status, change);
  const onSaved = vi.fn();
  render(AutoUpdateSetting, { name: 'mini', onSaved });
  await waitFor(() => expect(q('[data-auto-update]')).not.toBeNull());
  return { requests, onSaved, input: q('[data-auto-update-switch]') };
}

describe('the switch for automatic updates', () => {
  it('is off, says when it would update, and is switched on by a click', async () => {
    const { requests, onSaved, input } = await showSwitch(off);
    expect(input.checked).toBe(false);
    expect(input.getAttribute('aria-label')).toContain('mini');
    for (const part of ['02:00', '05:00', '30 minutes', '12 hours']) {
      expect(q('[data-auto-update]').textContent).toContain(part);
    }
    expect(requests).toEqual([]);
    await fireEvent.click(input);
    await waitFor(() => expect(input.checked).toBe(true));
    expect(requests).toEqual([{ url: '/api/auto-update', body: { on: true } }]);
    expect(onSaved).toHaveBeenCalledOnce();
  });

  it('stays as it is when the computer does not save it', async () => {
    const { onSaved, input } = await showSwitch(off, () =>
      jsonResponse({ error: 'this could not be saved' }, 500),
    );
    await fireEvent.click(input);
    await waitFor(() => expect(q('[role="alert"]')?.textContent).toContain('could not be saved'));
    expect(input.checked).toBe(false);
    expect(onSaved).not.toHaveBeenCalled();
  });

  it.each([
    ['no_service', 'started by hand'],
    ['platform', 'Windows'],
    ['pinned', 'one version'],
    ['npm_command', 'package manager'],
    ['something_new', '/pi-web update'],
  ])('says why it does not apply: %s', async (problem, text) => {
    const { input } = await showSwitch({ ...off, problem });
    expect(input.disabled).toBe(true);
    expect(q('[data-auto-update-problem]').textContent).toContain(text);
    expect(q('[data-auto-update]').textContent).not.toContain('02:00');
  });

  it('can be switched off where it does not apply any more', async () => {
    const { input } = await showSwitch({ ...off, on: true, problem: 'no_service' });
    expect(input.disabled).toBe(false);
  });

  it('says from where it was switched off', async () => {
    await showSwitch({ ...off, changedAt: at, changedBy: 'website' });
    expect(q('[data-auto-update-changed]').textContent).toContain('off from the website');
  });

  it('says from where it was switched on, and how the last update went', async () => {
    const last = { at, to: '0.0.1-beta.63', from: 'v0.0.1-beta.62', result: 'install_failed' };
    await showSwitch({
      ...off,
      on: true,
      changedAt: at,
      changedBy: 'website',
      last: { ...last, error: 'npm: no space' },
    });
    expect(q('[data-auto-update-changed]').textContent).toContain('from the website');
    expect(q('[data-auto-update-last]').textContent).toContain('v0.0.1-beta.63');
    expect(q('[data-auto-update-last]').textContent).toContain('npm: no space');
  });
});

describe('the notice after an automatic update', () => {
  const show = (update) => render(AutoUpdateNotice, { update: { at, ...update } });

  it('says the new version once, and tells the computer that it was read', async () => {
    const requests = answer(off);
    show({ result: 'updated', from: 'v0.0.1-beta.62', to: '0.0.1-beta.63' });
    expect(q('[data-auto-update-notice] h2').textContent).toContain('v0.0.1-beta.63');
    expect(q('[data-auto-update-notice] a').getAttribute('href')).toBe(
      'https://github.com/ygncode/pi-web/releases/tag/v0.0.1-beta.63',
    );
    await fireEvent.click(q('[data-auto-update-close]'));
    expect(q('[data-auto-update-notice]')).toBeNull();
    expect(requests).toEqual([{ url: '/api/auto-update', body: { read: at } }]);
  });

  it.each([
    ['rolled_back', 'did not start', 'not tried again'],
    ['install_failed', 'could not be installed', '3 nights'],
    ['too_slow', '5 minutes', '3 nights'],
    ['sessions_running', 'started to run', 'not tried again'],
    ['other_release', '.npmrc', 'not tried again'],
    ['blocked', 'earlier update', 'by hand'],
    ['a_new_code', 'could not be installed', 'could not update itself'],
  ])('says what failed: %s', (result, reason, then) => {
    show({ result, from: 'v0.0.1-beta.62', to: '0.0.1-beta.63' });
    const text = q('[data-auto-update-notice]').textContent;
    expect(text).toContain(reason);
    expect(text).toContain(then);
    expect(text).not.toContain('machines.');
    expect(q('[data-auto-update-notice] a')).toBeNull();
  });

  it('shows nothing without an update to tell about', () => {
    render(AutoUpdateNotice, {});
    expect(q('[data-auto-update-notice]')).toBeNull();
  });
});
