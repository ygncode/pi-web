import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { tick } from 'svelte';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import AddMachineSheet from './AddMachineSheet.svelte';
import MachineSwitcher from './MachineSwitcher.svelte';
import {
  addMachineSheet,
  machinesStore,
  refreshMachines,
} from '../../shared/machines-store.svelte.js';
import {
  machineSessions,
  resetMachineSessionsForTests,
} from '../../index/machine-sessions.svelte.js';
import { otherMachines, showAllMachines } from '../../index/other-machines.svelte.js';
import { SYSTEM_USAGE_KEY } from '../../shared/system-usage.js';
import { setPageMachine } from '../../shared/view-machine.svelte.js';
import { jsonResponse, pirc, resetMachines, setMachines } from './machines.test-helpers.js';

const q = (selector) => document.querySelector(selector);
const button = () => q('[data-machine-switcher]');
const option = (id) => q(`[data-machine-option="${id}"]`);

function stubList(machines) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => jsonResponse({ self: { name: 'mini' }, machines })),
  );
}

async function openMenu() {
  render(MachineSwitcher);
  await fireEvent.click(button());
  await waitFor(() => expect(document.activeElement.getAttribute('role')).toBe('menuitemradio'));
}

beforeEach(() => {
  stubList([pirc]);
  showAllMachines(false);
});
afterEach(() => {
  cleanup();
  resetMachineSessionsForTests();
  addMachineSheet.open = false;
  resetMachines();
  vi.unstubAllGlobals();
});

describe('MachineSwitcher', () => {
  it('renders nothing until a machine has been added', async () => {
    stubList([]);
    render(MachineSwitcher);
    await refreshMachines();
    await tick();
    expect(machinesStore.loaded).toBe(true);
    expect(button()).toBeNull();
  });

  it('shows the name of the workspace once it has one', async () => {
    let workspace = { name: '' };
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse({ self: { name: 'mini' }, machines: [pirc], workspace })),
    );
    setMachines([pirc]);
    await openMenu();
    expect(q('[data-workspace-name]')).toBeNull();
    workspace = { name: 'Studio' };
    await refreshMachines();
    await waitFor(() => expect(q('[data-workspace-name]')?.textContent).toBe('Studio'));
  });

  it('survives a reply without a machine list', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse({})),
    );
    render(MachineSwitcher);
    await refreshMachines();
    await tick();
    expect(machinesStore.loaded).toBe(true);
    expect(button()).toBeNull();
  });

  it('links to every machine', async () => {
    setMachines([pirc]);
    await openMenu();
    expect(option('').getAttribute('href')).toBe('/?newest');
    expect(option('').getAttribute('aria-checked')).toBe('true');
    expect(option('pirc').getAttribute('href')).toBe('/m/pirc/?newest');
    expect(option('pirc').getAttribute('aria-checked')).toBe('false');
    expect(fetch.mock.calls.map(([url]) => url)).toEqual([
      '/api/machines',
      '/m/pirc/api/session-index',
      '/api/system-usage',
      '/m/pirc/api/system-usage',
    ]);
  });

  it('keeps "This machine" on the hub while viewing another machine', async () => {
    window.history.replaceState({}, '', '/m/pirc/session?id=a');
    setMachines([pirc]);
    await openMenu();
    expect(button().textContent).toContain('Pi RC');
    expect(option('').getAttribute('href')).toBe('/?newest');
    expect(option('').textContent).toContain('mini');
    expect(option('pirc').getAttribute('aria-checked')).toBe('true');
  });

  it('is one list without headings on the website, which has no machine of its own', async () => {
    document.head.insertAdjacentHTML('beforeend', '<meta name="pi-web-service" content="1">');
    try {
      const machines = [pirc, { ...pirc, id: 'mac', name: 'Mac' }];
      fetch.mockImplementation(async () => jsonResponse({ self: null, machines }));
      window.history.replaceState({}, '', '/m/mac/');
      setMachines(machines);
      machinesStore.self = null;
      await openMenu();
      const ids = [...document.querySelectorAll('[data-machine-option]')].map(
        (link) => link.dataset.machineOption,
      );
      expect(ids).toEqual(['pirc', 'mac']);
      expect(option('mac').getAttribute('aria-checked')).toBe('true');
      expect(q('.machine-menu-heading')).toBeNull();
      expect(document.querySelectorAll('.machine-menu .row-menu-divider')).toHaveLength(2);
    } finally {
      document.head.querySelector('meta[name="pi-web-service"]').remove();
    }
  });

  it('has both headings in pi-web', async () => {
    setMachines([pirc]);
    await openMenu();
    expect(
      [...document.querySelectorAll('.machine-menu-heading')].map((heading) => heading.textContent),
    ).toEqual(['This machine', 'Connected machines']);
  });

  it('still offers the hub when the list cannot load', async () => {
    window.history.replaceState({}, '', '/m/pirc/');
    fetch.mockRejectedValue(new Error('down'));
    await openMenu();
    expect(option('')).not.toBeNull();
    await waitFor(() => expect(q('[role="alert"]').textContent).toContain('down'));
  });

  it.each([
    ['ready', 'Ready'],
    ['offline', 'Offline'],
    ['unauthorized', 'Token rejected'],
    ['outdated', 'Needs a pi-web update'],
    ['pi_not_ready', 'pi has no usable model'],
  ])('shows %s in words and keeps it selectable', async (status, label) => {
    stubList([{ ...pirc, status }]);
    setMachines([{ ...pirc, status }]);
    await openMenu();
    expect(option('pirc').textContent).toContain(label);
    expect(option('pirc').dataset.machineStatus).toBe(status);
    expect(option('pirc').getAttribute('href')).toBe('/m/pirc/?newest');
  });

  it('works from the keyboard', async () => {
    setMachines([pirc]);
    await openMenu();
    expect(document.activeElement).toBe(option(''));
    await fireEvent.keyDown(document.activeElement, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(option('pirc'));
    await fireEvent.keyDown(document.activeElement, { key: 'End' });
    expect(document.activeElement).toBe(q('[data-machine-add]'));
    await fireEvent.keyDown(document.activeElement, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(q('[data-machine-all]'));
    await fireEvent.keyDown(document.activeElement, { key: 'ArrowUp' });
    expect(document.activeElement).toBe(q('[data-machine-add]'));
    await fireEvent.keyDown(document.activeElement, { key: 'Escape' });
    expect(q('[role="menu"]')).toBeNull();
    expect(document.activeElement).toBe(button());
  });

  it('is no higher than the sidebar', async () => {
    setMachines([pirc]);
    const sidebar = document.createElement('aside');
    sidebar.id = 'sidebar';
    sidebar.innerHTML = '<div></div>';
    document.body.append(sidebar);
    const row = sidebar.firstChild;
    sidebar.getBoundingClientRect = () => ({ top: 52 });
    row.getBoundingClientRect = () => ({ top: 740 });
    render(MachineSwitcher, { target: row });
    await fireEvent.click(button());
    expect(q('[role="menu"]').style.maxHeight).toBe('676px');
    sidebar.remove();
  });

  it('closes when the shortcut hides the sidebar it is in', async () => {
    setMachines([pirc]);
    await openMenu();
    await fireEvent.keyDown(document.activeElement, { key: 'b', metaKey: true });
    expect(q('[role="menu"]')).toBeNull();
  });

  it('adds a machine in a sheet, without leaving the page', async () => {
    window.history.replaceState({}, '', '/m/pirc/session?id=a');
    setMachines([pirc]);
    render(AddMachineSheet);
    await openMenu();
    await fireEvent.click(q('[data-machine-add]'));
    expect(q('[role="menu"]')).toBeNull();
    await waitFor(() => expect(q('[role="dialog"] [data-machine-form]')).not.toBeNull());
    expect(q('[role="dialog"]').textContent).toContain('can run commands');

    fetch.mockClear();
    const type = (name, value) =>
      fireEvent.input(q(`[data-machine-field="${name}"]`), { target: { value } });
    await type('url', 'https://work.x.ts.net');
    await type('token', 'secret');
    await fireEvent.submit(q('[data-machine-form]'));
    await waitFor(() => expect(addMachineSheet.open).toBe(false));
    expect(fetch.mock.calls.map(([url, init]) => [url, init?.method || 'GET'])).toEqual([
      ['/api/machines', 'POST'],
      ['/api/machines', 'GET'],
    ]);
    expect(window.location.pathname).toBe('/m/pirc/session');
  });

  it('opens another machine in place, at the session last open there', async () => {
    const pushState = vi.spyOn(window.history, 'pushState');
    setMachines([pirc]);
    await openMenu();
    expect(await fireEvent.click(option('pirc'))).toBe(false);
    expect(pushState).toHaveBeenLastCalledWith({}, '', '/m/pirc/');

    setPageMachine('pirc'); // as the router does
    machineSessions('').open('hub-one');
    await tick();
    await fireEvent.click(button());
    await fireEvent.click(option(''));
    expect(pushState).toHaveBeenLastCalledWith({}, '', '/session?id=hub-one');
    setPageMachine(null);
    pushState.mockRestore();
  });

  it('leaves this tab alone when a machine is opened in a new one', async () => {
    showAllMachines(true);
    setMachines([pirc]);
    await openMenu();
    const click = new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true });
    option('pirc').addEventListener('click', (event) => event.preventDefault(), { once: true });
    option('pirc').dispatchEvent(click);
    expect(otherMachines.on).toBe(true);
    expect(window.location.pathname).toBe('/');
  });

  it('closes without loading when the current machine is chosen', async () => {
    setMachines([pirc]);
    await openMenu();
    expect(await fireEvent.click(option(''))).toBe(false);
    expect(q('[role="menu"]')).toBeNull();
  });

  it('switches between all machines and one', async () => {
    setMachines([pirc]);
    await openMenu();
    const all = () => q('[data-machine-all]');
    expect(q('[role^="menuitem"]')).toBe(all());
    expect(all().getAttribute('aria-checked')).toBe('false');
    await fireEvent.click(all());
    expect(q('[role="menu"]')).toBeNull();
    expect(otherMachines.on).toBe(true);
    expect(button().textContent.trim()).toBe('All machines');
    expect(button().getAttribute('aria-label')).toBe('All machines');

    await fireEvent.click(button());
    await waitFor(() => expect(document.activeElement).toBe(all()));
    const checked = [...document.querySelectorAll('[aria-checked="true"]')];
    expect(checked).toEqual([all()]);

    await fireEvent.click(option(''));
    expect(otherMachines.on).toBe(false);
    expect(button().textContent).toContain('mini');
  });
});

describe('CPU and memory use in the machine menu', () => {
  const machines = [
    { ...pirc, id: 'pirc' },
    { ...pirc, id: 'old' },
    { ...pirc, id: 'off', status: 'offline' },
  ];
  const shown = (element) =>
    element.querySelector('.machine-usage--known')?.textContent.replace(/\s+/g, ' ').trim();
  const asked = () =>
    fetch.mock.calls.map(([url]) => url).filter((url) => url.endsWith('/api/system-usage'));
  const toggle = async () => {
    await fireEvent.click(button());
    await vi.advanceTimersByTimeAsync(0);
  };

  beforeEach(() => {
    vi.useFakeTimers();
    setMachines(machines);
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url) => {
        if (url === '/m/old/api/system-usage') return jsonResponse({ error: 'not found' }, 404);
        if (url.endsWith('/api/system-usage'))
          return jsonResponse({ cpuPercent: 7.4, memoryPercent: 58.6 });
        return jsonResponse({ self: { name: 'mini' }, machines });
      }),
    );
    render(MachineSwitcher);
  });

  afterEach(() => {
    cleanup();
    localStorage.removeItem(SYSTEM_USAGE_KEY);
    vi.useRealTimers();
  });

  it('shows it for this and each ready machine, only while the menu is open', async () => {
    await vi.advanceTimersByTimeAsync(4000);
    expect(asked()).toEqual([]);
    await toggle();
    expect(shown(option(''))).toBe('CPU 7% MEM 59%');
    expect(shown(option('pirc'))).toBe('CPU 7% MEM 59%');
    expect(q('[data-machine-all]').querySelector('.machine-usage')).toBeNull();
    expect(option('off').querySelector('.machine-usage')).toBeNull();
    expect(document.getElementById(option('').getAttribute('aria-describedby')).textContent).toBe(
      'CPU and memory in use on mini: 7%, 59%',
    );
    await toggle();
    const before = asked().length;
    await vi.advanceTimersByTimeAsync(6000);
    expect(asked()).toHaveLength(before);
  });

  it('asks a machine that gives no numbers once, until it opens again', async () => {
    const askedOld = () => asked().filter((url) => url.startsWith('/m/old/')).length;
    await toggle();
    await vi.advanceTimersByTimeAsync(4000);
    expect(askedOld()).toBe(1);
    expect(shown(option('old'))).toBeUndefined();
    expect(option('old').textContent).toContain('Ready');
    await toggle();
    await toggle();
    expect(askedOld()).toBe(2);
  });

  describe('on the website', () => {
    let liveTime;
    beforeEach(() => {
      liveTime = null;
      document.head.insertAdjacentHTML('beforeend', '<meta name="pi-web-service" content="1">');
      machinesStore.self = null;
      fetch.mockImplementation(async (url) =>
        url.endsWith('/api/system-usage')
          ? jsonResponse({ cpuPercent: 7.4, memoryPercent: 58.6 })
          : jsonResponse({ self: null, machines, liveTime }),
      );
    });
    afterEach(() => {
      document.head.querySelector('meta[name="pi-web-service"]').remove();
      machinesStore.isOverLimit = false;
      machinesStore.liveTime = null;
    });

    it('keeps the numbers between two readings, and ends with "Ready"', async () => {
      await toggle();
      for (let second = 0; second < 55; second++) {
        expect(shown(option('pirc'))).toBe('CPU 7% MEM 59%');
        await vi.advanceTimersByTimeAsync(1000);
      }
      expect(asked().some((url) => url.startsWith('/m/off/'))).toBe(false);
      await vi.advanceTimersByTimeAsync(60_000);
      const before = asked().length;
      expect(before).toBe(24);
      expect(shown(option('pirc'))).toBeUndefined();
      expect(option('pirc').textContent).toContain('Ready');
      await toggle();
      await toggle();
      expect(asked()).toHaveLength(before + 2);
    });

    it('keeps the numbers of a machine whose answers take 3 seconds', async () => {
      const answer = fetch.getMockImplementation();
      fetch.mockImplementation(async (url) => {
        if (url.endsWith('/api/system-usage')) await new Promise((done) => setTimeout(done, 3000));
        return answer(url);
      });
      await toggle();
      await vi.advanceTimersByTimeAsync(3000);
      for (let second = 0; second < 30; second++) {
        expect(shown(option('pirc'))).toBe('CPU 7% MEM 59%');
        await vi.advanceTimersByTimeAsync(1000);
      }
    });

    it.each([
      ['the line', () => (machinesStore.isOverLimit = true)],
      ['the list', () => (liveTime = { state: 'over' })],
    ])('asks nothing over the live time, said by %s', async (_, say) => {
      say();
      machinesStore.liveTime = liveTime;
      await toggle();
      await vi.advanceTimersByTimeAsync(20_000);
      expect(asked()).toEqual([]);
      expect(option('pirc').textContent).toContain('Ready');
    });
  });

  it('follows the setting', async () => {
    localStorage.setItem(SYSTEM_USAGE_KEY, 'false');
    await toggle();
    await vi.advanceTimersByTimeAsync(4000);
    expect(asked()).toEqual([]);
    expect(option('pirc').textContent).toContain('Ready');
  });
});
