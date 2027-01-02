import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import AutoUpdateDefaultNotice from './AutoUpdateDefaultNotice.svelte';
import AutoUpdateNotice from './AutoUpdateNotice.svelte';
import AutoUpdateSetting from './AutoUpdateSetting.svelte';
import ServiceAutoUpdateNotice from './ServiceAutoUpdateNotice.svelte';
import { refreshMachines } from '../../shared/machines-store.svelte.js';
import ServiceMachines from './ServiceMachines.svelte';
import { jsonResponse, resetMachines, setMachines, openOptions } from './machines.test-helpers.js';
import { setPageMachine } from '../../shared/view-machine.svelte.js';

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

  it.each([true, false])('says that a hub switched it, on: %s', async (on) => {
    await showSwitch({ ...off, on, changedAt: at, changedBy: 'hub' });
    expect(q('[data-auto-update-changed]').textContent).toContain(
      `Switched ${on ? 'on' : 'off'} from the pi-web of another computer`,
    );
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

describe('the notice that it is on by default', () => {
  const hours = { from: '02:00', until: '05:00' };
  // What is on top at every place of the page, as the browser would say.
  let onTop;

  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    onTop = () => null;
    document.elementFromPoint = () => onTop();
  });
  afterEach(() => {
    vi.useRealTimers();
    delete document.elementFromPoint;
  });

  const byDefault = { ...off, on: true, byDefault: true, tell: true };
  const notice = () => q('[data-auto-update-default]');

  it('counts as told only once it was on the screen, and is closed for good', async () => {
    const requests = answer(byDefault);
    render(AutoUpdateDefaultNotice, { hours });
    for (const part of ['02:00', '05:00', 'restarts', '24 hours', 'Settings → Machines']) {
      expect(notice().textContent).toContain(part);
    }
    await vi.advanceTimersByTimeAsync(3000);
    expect(requests).toEqual([]); // under a window of the page, or scrolled away
    onTop = () => notice().querySelector('h2');
    await vi.advanceTimersByTimeAsync(3000);
    expect(requests).toEqual([]); // the way out is not on the screen
    const parts = ['h2', '[data-auto-update-switch-off]'];
    let asked = 0;
    onTop = () => notice()?.querySelector(parts[asked++ % 2]);
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    await vi.advanceTimersByTimeAsync(3000);
    expect(requests).toEqual([]); // a tab behind
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
    await vi.advanceTimersByTimeAsync(3000);
    await waitFor(() => expect(requests.map(({ body }) => body)).toEqual([{ told: 'shown' }]));
    await fireEvent.click(q('[data-auto-update-default-close]'));
    expect(notice()).toBeNull();
    expect(requests.at(-1).body).toEqual({ told: 'closed' });
  });

  it('says again that it was shown when that did not arrive', async () => {
    let isLost = true;
    const requests = answer(byDefault, () =>
      isLost ? jsonResponse({ error: 'no' }, 503) : jsonResponse(byDefault),
    );
    render(AutoUpdateDefaultNotice, { hours });
    let asked = 0;
    onTop = () => notice()?.querySelector(['h2', '[data-auto-update-switch-off]'][asked++ % 2]);
    await vi.advanceTimersByTimeAsync(5000);
    expect(requests).toHaveLength(1);
    isLost = false;
    await vi.advanceTimersByTimeAsync(60_000);
    expect(requests.map(({ body }) => body)).toEqual([{ told: 'shown' }, { told: 'shown' }]);
  });

  it('the switch is asked for again after a lost answer, and not for ever', async () => {
    answer(off);
    const good = fetch.getMockImplementation();
    fetch.mockImplementation(async () => jsonResponse({ error: 'no' }, 503));
    render(AutoUpdateSetting, { name: 'mini' });
    await vi.advanceTimersByTimeAsync(6000);
    expect(q('[data-auto-update]')).toBeNull();
    fetch.mockImplementation(good);
    await vi.advanceTimersByTimeAsync(6000);
    expect(q('[data-auto-update]')).not.toBeNull();
    cleanup();

    fetch.mockClear();
    fetch.mockImplementation(async () => jsonResponse({ error: 'no' }, 503));
    render(AutoUpdateSetting, { name: 'mini' });
    await vi.advanceTimersByTimeAsync(10 * 60_000);
    expect(fetch).toHaveBeenCalledTimes(13);
  });

  it('says in Settings where the owner was told', async () => {
    await showSwitch({ ...byDefault, toldAt: at, toldBy: 'website' });
    expect(q('[data-auto-update-by-default]').textContent).toContain('told on the website');
  });

  it('switches it off, and the switch in Settings follows', async () => {
    const requests = answer(byDefault);
    render(AutoUpdateSetting, { name: 'mini' });
    render(AutoUpdateDefaultNotice, { hours });
    await waitFor(() => expect(q('[data-auto-update-by-default]')).not.toBeNull());
    expect(q('[data-auto-update-switch]').checked).toBe(true);
    vi.mocked(fetch).mockImplementation(async (url, init) => {
      requests.push({ url, body: JSON.parse(init.body) });
      return jsonResponse(off);
    });
    await fireEvent.click(q('[data-auto-update-switch-off]'));
    await waitFor(() => expect(notice()).toBeNull());
    expect(requests.at(-1)).toEqual({ url: '/api/auto-update', body: { on: false } });
    expect(q('[data-auto-update-switch]').checked).toBe(false);
  });

  it('stays and says so when it could not be switched off', async () => {
    answer(byDefault, () => jsonResponse({ error: 'this could not be saved' }, 500));
    render(AutoUpdateDefaultNotice, { hours });
    await fireEvent.click(q('[data-auto-update-switch-off]'));
    await waitFor(() => expect(q('[role="alert"]')?.textContent).toContain('could not be saved'));
    expect(notice()).not.toBeNull();
  });

  it('on the website, tells for each computer by itself', async () => {
    const machines = ['studio', 'mini'].map((id) => ({
      id,
      name: id,
      status: 'ready',
      autoUpdate: 1,
    }));
    const requests = answer(byDefault);
    setPageMachine('studio');
    setMachines(machines);
    render(ServiceAutoUpdateNotice);
    await waitFor(() => expect(notice()?.textContent).toContain('on studio'));
    await fireEvent.click(q('[data-auto-update-default-close]'));
    setPageMachine('mini');
    await waitFor(() => expect(notice()?.textContent).toContain('on mini'));
    expect(requests).toEqual([{ url: '/m/studio/api/auto-update', body: { told: 'closed' } }]);
    setPageMachine(null);
    resetMachines();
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

describe('on the website', () => {
  const studio = { id: 'studio', name: 'studio', status: 'ready', autoUpdate: 1 };
  const last = { at, from: 'v0.0.1-beta.62', to: '0.0.1-beta.63', result: 'updated' };
  const asked = () => fetch.mock.calls.filter(([url]) => String(url).endsWith('/api/auto-update'));

  beforeEach(() => setPageMachine('studio'));
  afterEach(() => {
    setPageMachine(null);
    resetMachines();
    localStorage.clear();
  });

  function showPage(status, machines = [studio]) {
    const requests = answer(status);
    setMachines(machines);
    render(ServiceAutoUpdateNotice);
    return requests;
  }

  it('tells about the computer of the page by name, and tells that computer it was read', async () => {
    const requests = showPage({ ...off, last, unread: true });
    await waitFor(() => expect(q('h2')?.textContent).toContain('on studio updated itself'));
    await fireEvent.click(q('[data-auto-update-close]'));
    expect(q('[data-auto-update-notice]')).toBeNull();
    expect(requests).toEqual([{ url: '/m/studio/api/auto-update', body: { read: at } }]);
  });

  it('says nothing that was read, and asks once', async () => {
    showPage({ ...off, last, unread: false });
    await waitFor(() => expect(asked()).toHaveLength(1));
    setMachines([{ ...studio }]);
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(asked()).toHaveLength(1);
    expect(q('[data-auto-update-notice]')).toBeNull();
  });

  it('asks until a computer that is back knows how its update ended', async () => {
    vi.useFakeTimers();
    try {
      showPage({ ...off, unread: false, updating: true });
      await vi.advanceTimersByTimeAsync(5000);
      expect(asked()).toHaveLength(2);
      expect(q('[data-auto-update-notice]')).toBeNull();
      answer({ ...off, last, unread: true });
      await vi.advanceTimersByTimeAsync(5000);
      expect(q('h2')?.textContent).toContain('on studio updated itself');
      await vi.advanceTimersByTimeAsync(60_000);
      expect(asked()).toHaveLength(1);
    } finally {
      vi.useRealTimers();
    }
  });

  it('asks again after a request that failed, but not without end', async () => {
    vi.useFakeTimers();
    try {
      showPage({ ...off, unread: false, updating: true });
      await vi.advanceTimersByTimeAsync(0);
      fetch.mockImplementation(async () => jsonResponse({ error: 'busy' }, 503));
      await vi.advanceTimersByTimeAsync(5000);
      expect(asked()).toHaveLength(2);
      answer({ ...off, last, unread: true });
      await vi.advanceTimersByTimeAsync(5000);
      expect(q('h2')?.textContent).toContain('on studio updated itself');
      cleanup();
      answer(off);
      fetch.mockImplementation(async () => {
        throw new TypeError('no line');
      });
      setMachines([studio]);
      render(ServiceAutoUpdateNotice);
      await vi.advanceTimersByTimeAsync(600_000);
      expect(asked()).toHaveLength(30);
    } finally {
      vi.useRealTimers();
    }
  });

  it('does not ask without end, nor after the page is left', async () => {
    vi.useFakeTimers();
    try {
      showPage({ ...off, unread: false, updating: true });
      await vi.advanceTimersByTimeAsync(600_000);
      expect(asked()).toHaveLength(30);
      cleanup();
      showPage({ ...off, unread: false, updating: true });
      await vi.advanceTimersByTimeAsync(5000);
      cleanup();
      await vi.advanceTimersByTimeAsync(60_000);
      expect(asked()).toHaveLength(2);
    } finally {
      vi.useRealTimers();
    }
  });

  it('asks again when the computer comes back', async () => {
    showPage({ ...off, last, unread: false });
    await waitFor(() => expect(asked()).toHaveLength(1));
    setMachines([{ ...studio, status: 'offline' }]);
    await new Promise((resolve) => setTimeout(resolve, 20));
    setMachines([studio]);
    await waitFor(() => expect(asked()).toHaveLength(2));
  });

  it.each([
    ['of a pi-web from before', { ...studio, autoUpdate: 0 }],
    ['through a website from before', { ...studio, autoUpdate: undefined }],
    ['of a later form', { ...studio, autoUpdate: 2 }],
    ['while it is offline', { ...studio, status: 'offline' }],
  ])('neither asks nor shows a switch %s', async (_, machine) => {
    showPage({ ...off, last, unread: true }, [machine]);
    vi.mocked(fetch).mockImplementation(async (url) => {
      if (url === '/api/machines') return jsonResponse({ self: null, machines: [machine] });
      throw new Error(`unexpected request ${url}`);
    });
    render(ServiceMachines, {});
    await waitFor(() => expect(q('[data-machine-row="studio"]')).not.toBeNull());
    expect(asked()).toEqual([]);
    expect(q('[data-auto-update]')).toBeNull();
  });

  it('switches each computer by itself', async () => {
    const machines = [studio, { ...studio, id: 'mini', name: 'mini' }];
    const requests = answer(off);
    const reply = fetch.getMockImplementation();
    fetch.mockImplementation((url, init) =>
      url === '/api/machines' ? jsonResponse({ self: null, machines }) : reply(url, init),
    );
    render(ServiceMachines, {});
    await openOptions('mini');
    await waitFor(() => expect(q('[data-auto-update="mini"]')).not.toBeNull());
    await fireEvent.click(q('[data-auto-update="mini"] [data-auto-update-switch]'));
    await waitFor(() =>
      expect(q('[data-auto-update="mini"] [data-auto-update-switch]').checked).toBe(true),
    );
    expect(requests).toEqual([{ url: '/m/mini/api/auto-update', body: { on: true } }]);
    await openOptions('studio');
    await waitFor(() => expect(q('[data-auto-update="studio"]')).not.toBeNull());
    expect(q('[data-auto-update="studio"] [data-auto-update-switch]').checked).toBe(false);
  });

  function showList(status, machine = studio) {
    answer(status);
    const reply = fetch.getMockImplementation();
    fetch.mockImplementation(async (url, init) =>
      url === '/api/machines'
        ? jsonResponse({ self: null, machines: [{ ...machine }] })
        : reply(url, init),
    );
    render(ServiceMachines, {});
  }
  const failed = { ...last, result: 'rolled_back' };
  const failure = () => q('[data-machine-row="studio"] [data-auto-update-failed]');

  it('shows a failed update in the row, without the details', async () => {
    showList({ ...off, last: failed }, { ...studio, version: failed.from });
    await waitFor(() => expect(failure()?.textContent).toContain('could not update itself'));
    expect(q('[data-auto-update]')).toBeNull();
  });

  it.each([
    ['that worked', last, last.from],
    ['from before another version came there', failed, 'v9.9.9'],
  ])('shows nothing in the row of an update %s', async (_, given, version) => {
    showList({ ...off, last: given }, { ...studio, version });
    await waitFor(() => expect(asked()).toHaveLength(1));
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(failure()).toBeNull();
  });

  it('does not ask the computer again each time the list is read', async () => {
    showList(off);
    await openOptions('studio');
    await waitFor(() => expect(asked()).toHaveLength(2));
    for (let i = 0; i < 3; i++) {
      await refreshMachines();
      await new Promise((resolve) => setTimeout(resolve, 20));
    }
    expect(asked()).toHaveLength(2);
  });

  const evil = '../../../../../../evil/tool/releases/tag/v9';
  const hostile = {
    'the page’s own line as error': {
      last: {
        ...last,
        result: 'rolled_back',
        error: 'v0.0.1-beta.63 did not start, so the version from before is back.',
      },
    },
    'an object as result': { last: { ...last, result: { toString: 1 } } },
    'a name of every object as problem': { problem: 'constructor' },
    'objects everywhere': {
      from: {},
      until: [],
      problem: {},
      changedAt: {},
      changedBy: {},
      last: [],
    },
    'very long texts': {
      from: 'x'.repeat(2e5),
      problem: 'y'.repeat(2e5),
      last: { ...last, to: 'z'.repeat(2e5), version: 'z'.repeat(2e5), error: 'w'.repeat(2e5) },
    },
    'another project as version': { last: { ...last, version: evil, to: evil } },
    nothing: null,
  };

  it.each(Object.entries(hostile))(
    'one hostile computer leaves the others alone: %s',
    async (_, given) => {
      const bad = { ...studio, id: 'bad', name: 'bad' };
      answer(off);
      fetch.mockImplementation(async (url) => {
        if (url === '/api/machines') return jsonResponse({ self: null, machines: [bad, studio] });
        return jsonResponse(
          String(url).includes('/m/bad/') ? given && { ...off, on: true, ...given } : off,
        );
      });
      render(ServiceMachines, {});
      await openOptions('bad');
      await waitFor(() => expect(asked()).toHaveLength(3));
      await new Promise((resolve) => setTimeout(resolve, 20));
      const text = q('[data-machine-row="bad"]').parentElement.textContent;
      expect(text.length).toBeLessThan(5000);
      expect(text).not.toMatch(/native code|evil|wwww/);
      // Its switch is there too, except when it says nothing of use.
      expect(!!q('[data-auto-update="bad"]')).toBe(given !== null);
      await openOptions('studio');
      await waitFor(() => expect(q('[data-auto-update="studio"]')).not.toBeNull());
      expect(q('[data-auto-update="studio"] [data-auto-update-switch]').disabled).toBe(false);
    },
  );

  it.each(Object.entries(hostile))(
    'the notice links only to a release of pi-web: %s',
    async (_, given) => {
      const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
      showPage(given && { ...off, unread: true, last, ...given });
      await waitFor(() => expect(asked()).toHaveLength(1));
      await new Promise((resolve) => setTimeout(resolve, 20));
      const link = q('[data-auto-update-notice] a');
      if (link)
        expect(link.href).toMatch(
          /^https:\/\/github\.com\/ygncode\/pi-web\/releases\/tag\/v[\d.]+-beta\.\d+$/,
        );
      expect(q('[data-auto-update-notice]')?.textContent ?? '').not.toMatch(/evil|zzz|www/);
      expect(errors).not.toHaveBeenCalled();
      errors.mockRestore();
    },
  );
});
