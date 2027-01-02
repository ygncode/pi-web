import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import ProjectsModal from './ProjectsModal.svelte';
import { machineSessions } from '../../index/machine-sessions.svelte.js';
import { otherMachines, showAllMachines } from '../../index/other-machines.svelte.js';
import {
  jsonResponse,
  pirc,
  resetMachines,
  setMachines,
} from '../machines/machines.test-helpers.js';

const work = { ...pirc, id: 'work', name: 'Work' };
const q = (selector) => document.querySelector(selector);
const paths = () => [...document.querySelectorAll('.project-row')].map((row) => row.dataset.path);
const list = (...projectPaths) => ({
  projects: projectPaths.map((path) => ({ path, enabled: true, source: 'registered' })),
  filterEnabled: true,
});

let machines;
let replies;
let remoteRefresh;
let hubRefresh;

function reply(url, init) {
  if (url === '/api/machines') return jsonResponse({ self: { name: 'mini' }, machines });
  const answer = replies[`${init?.method === 'POST' ? 'POST ' : ''}${url}`];
  return typeof answer === 'function' ? answer() : jsonResponse(answer ?? { ok: true });
}

const posts = () =>
  fetch.mock.calls
    .filter(([, init]) => init?.method === 'POST')
    .map(([url, { body }]) => [url, JSON.parse(body)]);
const choose = (id) => fireEvent.change(q('#projectsMachine'), { target: { value: id } });
function deferred() {
  let resolve;
  const promise = new Promise((done) => (resolve = done));
  return { promise, resolve };
}

beforeEach(() => {
  machines = [pirc, work];
  setMachines(machines);
  remoteRefresh = vi.spyOn(machineSessions('pirc').index, 'refresh').mockResolvedValue();
  hubRefresh = vi.spyOn(machineSessions('').index, 'refresh').mockResolvedValue();
  otherMachines.machines = [{ ...pirc, index: machineSessions('pirc').index, running: new Map() }];
  replies = {
    '/api/projects': list('/repo/a', '/repo/b'),
    '/m/pirc/api/projects': list('/repo/a', '/remote'),
    '/m/work/api/projects': list('/work'),
  };
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url, init) => reply(String(url), init)),
  );
});

afterEach(() => {
  cleanup();
  otherMachines.machines = [];
  showAllMachines(true);
  resetMachines();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it('without the all view shows only the page machine', async () => {
  showAllMachines(false);
  render(ProjectsModal, { open: true });
  await waitFor(() => expect(paths()).toEqual(['/repo/a', '/repo/b']));
  expect(q('#projectsMachine')).toBeNull();
  expect(fetch.mock.calls.map(([url]) => url)).toEqual(['/api/projects']);
});

it('starts on the page machine and goes back to it when reopened', async () => {
  window.history.replaceState({}, '', '/m/pirc/');
  const { rerender } = render(ProjectsModal, { open: true });
  await waitFor(() => expect(paths()).toEqual(['/repo/a', '/remote']));
  expect(q('#projectsMachine').value).toBe('pirc');
  await choose('');
  await waitFor(() => expect(paths()).toEqual(['/repo/a', '/repo/b']));
  await rerender({ open: false });
  await rerender({ open: true });
  await waitFor(() => expect(paths()).toEqual(['/repo/a', '/remote']));
  expect(q('#projectsMachine').value).toBe('pirc');
});

it('opens on the machine whose hidden projects were asked for', async () => {
  const { rerender } = render(ProjectsModal, { open: true, startMachineId: 'pirc' });
  await waitFor(() => expect(paths()).toEqual(['/repo/a', '/remote']));
  await rerender({ open: false, startMachineId: 'pirc' });
  await rerender({ open: true, startMachineId: null });
  await waitFor(() => expect(paths()).toEqual(['/repo/a', '/repo/b']));
});

it('sends every change to the chosen machine and refreshes only its index', async () => {
  render(ProjectsModal, { open: true });
  await choose('pirc');
  await waitFor(() => expect(paths()).toEqual(['/repo/a', '/remote']));
  expect(q('.modal h2').textContent).toBe('Projects on Pi RC');

  const settled = () => waitFor(() => expect(q('#projectsFilterToggle').disabled).toBe(false));
  await fireEvent.click(q('#projectsFilterToggle'));
  await settled();
  await fireEvent.click(q('.project-row input'));
  await settled();
  await fireEvent.click(q('#projectsToggleAllBtn'));
  await settled();
  await fireEvent.input(q('#projectsAddPath'), { target: { value: ' /new ' } });
  await fireEvent.click(q('#projectsAddBtn'));
  await settled();
  await fireEvent.click(q('.project-row-remove'));
  await settled();

  expect(posts()).toEqual([
    ['/m/pirc/api/projects', { path: '', action: 'disable-filter' }],
    ['/m/pirc/api/projects', { path: '/repo/a', action: 'disable' }],
    ['/m/pirc/api/projects', { path: '', action: 'disable-all' }],
    ['/m/pirc/api/projects', { path: '/new', action: 'register' }],
    ['/m/pirc/api/projects', { path: '/repo/a', action: 'remove' }],
  ]);
  expect(remoteRefresh).toHaveBeenCalledTimes(5);
  expect(hubRefresh).not.toHaveBeenCalled();
});

it('switching clears the search and ignores a late list', async () => {
  const slow = deferred();
  replies['/m/pirc/api/projects'] = () => slow.promise;
  render(ProjectsModal, { open: true });
  await waitFor(() => expect(paths()).toHaveLength(2));
  await fireEvent.input(q('#projectsSearch'), { target: { value: 'repo/a' } });
  expect(paths()).toEqual(['/repo/a']);

  await choose('pirc');
  expect(q('#projectsSearch').value).toBe('');
  expect(paths()).toEqual([]);
  expect(q('#projectsFilterToggle').disabled).toBe(true);

  await choose('work');
  await waitFor(() => expect(paths()).toEqual(['/work']));
  slow.resolve(jsonResponse(list('/late')));
  await new Promise((done) => setTimeout(done));
  expect(paths()).toEqual(['/work']);
});

it('ignores a late update, but still refreshes the machine it changed', async () => {
  const slow = deferred();
  replies['POST /m/pirc/api/projects'] = () => slow.promise;
  render(ProjectsModal, { open: true });
  await choose('pirc');
  await waitFor(() => expect(paths()).toHaveLength(2));
  await fireEvent.click(q('#projectsToggleAllBtn'));
  await choose('work');
  await waitFor(() => expect(paths()).toEqual(['/work']));
  slow.resolve(jsonResponse({ ok: true }));
  await waitFor(() => expect(remoteRefresh).toHaveBeenCalledOnce());
  expect(paths()).toEqual(['/work']);
});

it('never shows a late failure, not even after switching back', async () => {
  const slow = deferred();
  replies['POST /m/pirc/api/projects'] = () => slow.promise;
  render(ProjectsModal, { open: true });
  await choose('pirc');
  await waitFor(() => expect(paths()).toHaveLength(2));
  await fireEvent.click(q('#projectsToggleAllBtn'));
  await choose('work');
  await choose('pirc');
  await waitFor(() => expect(paths()).toHaveLength(2));
  slow.resolve(jsonResponse({ error: 'too late' }, 500));
  await new Promise((done) => setTimeout(done));
  expect(q('#projectsModalError').textContent).toBe('');
});

it('an offline machine shows its status and leaves the others usable', async () => {
  machines = [{ ...pirc, status: 'offline' }, work];
  setMachines(machines);
  replies['/m/pirc/api/projects'] = () => jsonResponse({ error: 'could not reach machine' }, 502);
  render(ProjectsModal, { open: true });
  await choose('pirc');
  await waitFor(() => expect(q('#projectsModalError').textContent).toBe('could not reach machine'));
  expect(q('[data-projects-machine-status]').textContent.trim()).toBe('Offline');
  expect(q('#projectsFilterToggle').disabled).toBe(true);

  await choose('work');
  await waitFor(() => expect(paths()).toEqual(['/work']));
  expect(q('#projectsModalError').textContent).toBe('');
  expect(q('[data-projects-machine-status]')).toBeNull();

  await choose('pirc');
  await waitFor(() => expect(q('#projectsModalError').textContent).not.toBe(''));
  replies['/m/pirc/api/projects'] = list('/back');
  setMachines([pirc, work]);
  await waitFor(() => expect(paths()).toEqual(['/back']));
});
