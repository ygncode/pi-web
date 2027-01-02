import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import SwarmFlow from './SwarmFlow.svelte';
import {
  machineSessions,
  resetMachineSessionsForTests,
} from '../../index/machine-sessions.svelte.js';
import { isFlowOpen, toggleFlow } from '../../session/swarm-flow.svelte.js';

let swarm;
let requests;

beforeEach(async () => {
  requests = [];
  swarm = {
    tellsEnds: true,
    count: 4,
    maxSessions: 20,
    sessions: [
      { id: 'lead', name: 'Release', state: 'idle', model: 'opus' },
      { id: 'a', name: 'Filter', startedBy: 'lead', state: 'running', now: 'bash npm test' },
      { id: 'b', name: 'Build', startedBy: 'a', state: 'idle', ended: 'failed', now: '429' },
      { id: 'c', name: 'Notes', startedBy: 'lead', state: 'idle' },
    ],
  };
  // jsdom has none. That the cards stay where they are is for the browser tests.
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  vi.stubGlobal('fetch', async (url, { method = 'GET', body } = {}) => {
    if (url.startsWith('/api/session-index')) {
      const sessions = swarm.sessions.map(({ id, name, startedBy }) => ({
        ...{ id, name, startedBy, project: '/p', lead: id === 'lead' },
      }));
      return Response.json({ epoch: 'e', seq: 0, projects: [], sessions });
    }
    requests.push([method, url, body && JSON.parse(body)]);
    return Response.json(url.startsWith('/api/swarm') ? swarm : {});
  });
  await machineSessions('').index.load();
});
afterEach(() => {
  resetMachineSessionsForTests();
  vi.unstubAllGlobals();
});

const show = () => render(SwarmFlow, { props: { sessionId: 'lead', machineId: '' } });

describe('SwarmFlow', () => {
  it('draws who started whom, what each is at, and why one failed', async () => {
    show();
    const filter = await screen.findByRole('link', { name: /Filter.*Working.*bash npm test/ });
    const column = filter.closest('li');
    expect(within(column).getByRole('link', { name: /Build.*Failed.*429/ })).toHaveAttribute(
      'href',
      '/session?id=b',
    );
    expect(within(column).queryByText('Notes')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Notes' }).parentElement).toHaveTextContent('Done');
    expect(screen.getByText('4 of 20 sessions')).toBeInTheDocument();
  });

  it('shows what waits for the user together with the cards, which would move down', async () => {
    swarm.sessions[1].state = 'held';
    show();
    await screen.findByRole('link', { name: /Release/ });
    expect(screen.getByRole('button', { name: 'Start anyway' })).toBeInTheDocument();
  });

  it('reads the swarm again when something is known of another computer', async () => {
    show();
    await screen.findByRole('link', { name: /Filter/ });
    await new Promise((resolve) => setTimeout(resolve, 300));
    swarm.sessions[1].name = 'Renamed there';
    window.dispatchEvent(new Event('pi-swarm-look'));
    expect(await screen.findByRole('link', { name: /Renamed there/ })).toBeInTheDocument();
  });

  it('shows a question that comes while the first look is under way', async () => {
    const answers = [];
    vi.stubGlobal('fetch', (url) =>
      url.startsWith('/api/swarm')
        ? new Promise((resolve) => answers.push(resolve))
        : Promise.resolve(Response.json({})),
    );
    show();
    await waitFor(() => expect(answers).toHaveLength(1));
    window.dispatchEvent(new Event('pi-swarm-news'));
    answers[0](Response.json(swarm));
    await screen.findByRole('link', { name: /Filter/ });
    const parts = [{ question: 'Merge?', options: [{ label: 'Yes' }] }];
    const [lead, filter, ...others] = swarm.sessions;
    const asking = { ...filter, state: 'idle', question: { id: 'q', parts } };
    await waitFor(() => expect(answers).toHaveLength(2), { timeout: 4000 });
    answers[1](Response.json({ ...swarm, sessions: [lead, asking, ...others] }));
    expect(await screen.findByText('Merge?')).toBeInTheDocument();
  });

  it('calls a session without a message a new one', async () => {
    swarm.sessions[1].name = swarm.sessions[1].id;
    swarm.sessions[3].name = swarm.sessions[3].id;
    show();
    expect(await screen.findByRole('link', { name: /New session.*Working/ })).toBeVisible();
    expect(screen.getByRole('link', { name: 'New session' })).toBeVisible();
  });

  it('pauses from here, and leads back to the chat', async () => {
    toggleFlow('', 'lead');
    show();
    await userEvent.click(await screen.findByRole('button', { name: 'Pause swarm' }));
    await waitFor(() =>
      expect(requests).toContainEqual(['POST', '/api/swarm?id=lead', { pause: true }]),
    );
    await userEvent.click(screen.getByRole('link', { name: /Release/ }));
    expect(isFlowOpen('', 'lead')).toBe(false);
  });

  it('asks again only when something has changed', async () => {
    show();
    await screen.findByRole('link', { name: /Filter/ });
    const asked = () => requests.filter(([, url]) => url.startsWith('/api/swarm')).length;
    await new Promise((resolve) => setTimeout(resolve, 400));
    const before = asked();
    await new Promise((resolve) => setTimeout(resolve, 2500));
    expect(asked()).toBe(before);
    swarm.sessions[1].now = 'edit src/a.js';
    machineSessions('').running.set('a', '/p');
    expect(await screen.findByText('edit src/a.js', {}, { timeout: 4000 })).toBeInTheDocument();
  });

  it('claims nothing of a pi-web that does not say how a session ended', async () => {
    delete swarm.tellsEnds;
    show();
    expect(await screen.findByText(/too old for the picture/)).toBeInTheDocument();
    expect(screen.queryByText('Done')).not.toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('can be asked again when there was no answer', async () => {
    const good = swarm;
    swarm = undefined; // no JSON
    show();
    const again = await screen.findByRole('button', { name: 'Try again' });
    swarm = good;
    await userEvent.click(again);
    expect(await screen.findByRole('link', { name: /Filter/ })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('shows an answer that takes long, and looks once more after it', async () => {
    const answers = [];
    vi.stubGlobal('fetch', () => new Promise((resolve) => answers.push(resolve)));
    const named = (name) => Response.json({ ...swarm, sessions: [{ ...swarm.sessions[0], name }] });
    show();
    const news = () => window.dispatchEvent(new Event('pi-swarm-news'));
    news();
    news();
    news();
    expect(answers).toHaveLength(1);
    answers[0](named('Old'));
    expect(await screen.findByText('Old')).toBeInTheDocument();
    await waitFor(() => expect(answers).toHaveLength(2), { timeout: 4000 });
    // The cards of the questions ask for themselves.
    vi.stubGlobal('fetch', async () => named('New'));
    answers.slice(1).forEach((resolve) => resolve(named('New')));
    expect(await screen.findByText('New', {}, { timeout: 4000 })).toBeInTheDocument();
  });

  it('leads to a session on another machine there', async () => {
    const away = { machine: 'pirc', machineName: 'pirc', state: 'running' };
    swarm.sessions.push({ id: 'd', name: 'Arm build', startedBy: 'lead', ...away });
    show();
    const card = await screen.findByRole('link', { name: /Arm build.*Working · pirc/ });
    expect(card).toHaveAttribute('href', '/m/pirc/session?id=d');
  });
});
