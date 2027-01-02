import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import SwarmQuestions from './SwarmQuestions.svelte';
import {
  machineSessions,
  resetMachineSessionsForTests,
} from '../../index/machine-sessions.svelte.js';

const ask = (id, name, parts) => ({ id, name, question: { id: `q-${id}`, parts } });
const merge = {
  question: 'Merge the login PR?',
  reason: 'All tests pass.',
  recommended: 'Merge',
  options: [{ label: 'Merge' }, { label: 'Wait' }],
};
const notes = { question: 'Publish the notes?', options: [{ label: 'Yes' }, { label: 'No' }] };

let swarm;
let waitingReports;
let noRoom;
let paused;
let sent;
let chatAnswer;
let swarmThere;

beforeEach(async () => {
  sent = [];
  waitingReports = 0;
  noRoom = null;
  paused = false;
  swarmThere = () => Response.json({ sessions: [] });
  chatAnswer = () => Response.json({ ok: true }, { status: 202 });
  vi.stubGlobal('fetch', async (url, options = {}) => {
    if (url.startsWith('/api/session-index')) {
      const row = (id, startedBy) => ({ id, name: id, project: '/p', startedBy });
      return Response.json({
        epoch: 'e',
        seq: 0,
        projects: [],
        sessions: [row('lead'), row('login', 'lead'), row('docs', 'login'), row('other')],
      });
    }
    if (url.startsWith('/api/swarm?id=login') || url.startsWith('/m/pirc/api/swarm')) {
      sent.push([url, JSON.parse(options.body)]);
      if (url.startsWith('/m/')) return swarmThere();
      return Response.json({ sessions: [] });
    }
    if (url.includes('/api/chat/cancel')) {
      sent.push([url, JSON.parse(options.body)]);
      return Response.json({});
    }
    if (/^\/api\/swarm\?id=(lead|docs)$/.test(url)) {
      if (options.method === 'POST') {
        sent.push(JSON.parse(options.body));
        waitingReports = 0;
      }
      return Response.json({ sessions: swarm, waitingReports, maxReportRuns: 30, noRoom, paused });
    }
    sent.push([url, options.body.get('message')]);
    return chatAnswer();
  });
  await machineSessions('').index.load();
});

afterEach(() => {
  resetMachineSessionsForTests();
  vi.unstubAllGlobals();
});

const show = () => render(SwarmQuestions, { props: { sessionId: 'lead', machineId: '' } });

describe('SwarmQuestions', () => {
  it('sends the tapped answer to the session that asked, and the next question opens', async () => {
    swarm = [{ id: 'lead' }, ask('login', 'Login review', [merge]), ask('docs', 'Notes', [notes])];
    show();
    const recommended = await screen.findByRole('button', { name: /Merge\s*pi recommends/ });
    expect(screen.getByText('All tests pass.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Yes' })).not.toBeInTheDocument();
    expect(screen.getByText('1 of 2')).toBeInTheDocument();
    await userEvent.click(recommended);
    await waitFor(() =>
      expect(sent).toEqual([['/api/chat?id=login', '"Merge the login PR?" = "Merge"']]),
    );
    expect(await screen.findByRole('button', { name: 'Yes' })).toBeInTheDocument();
    expect(screen.queryByText('Merge the login PR?')).not.toBeInTheDocument();
  });

  it('answers a question on another machine there', async () => {
    const away = { machine: 'pirc', machineName: 'pirc', startedBy: 'lead' };
    swarm = [{ id: 'lead' }, { ...ask('arm', 'Arm build', [merge]), ...away }];
    show();
    const from = await screen.findByRole('link', { name: 'Arm build · pirc' });
    expect(from).toHaveAttribute('href', '/m/pirc/session?id=arm');
    await userEvent.click(screen.getByRole('button', { name: 'Wait' }));
    await waitFor(() =>
      expect(sent).toEqual([['/m/pirc/api/chat?id=arm', '"Merge the login PR?" = "Wait"']]),
    );
  });

  it('keeps a question, and what is typed, while its machine does not answer', async () => {
    const away = { machine: 'pirc', machineName: 'pirc', startedBy: 'lead' };
    const arm = { ...ask('arm', 'Arm build', [merge]), ...away };
    swarm = [{ id: 'lead' }, arm];
    show();
    await userEvent.click(await screen.findByRole('button', { name: 'Answer in your own words' }));
    const input = screen.getByRole('textbox', { name: 'Your answer' });
    await userEvent.type(input, 'After lunch');
    swarm = [{ id: 'lead' }, { id: 'arm', name: 'Arm build', ...away, state: 'offline' }];
    await userEvent.type(input, '{Enter}');
    expect(
      await screen.findByText('Your answer was not sent: Machine does not answer'),
    ).toBeInTheDocument();
    expect(sent).toEqual([]);
    expect(screen.getByRole('textbox', { name: 'Your answer' })).toHaveValue('After lunch');
    expect(screen.getByText('Machine does not answer')).toBeInTheDocument();
    swarm = [{ id: 'lead' }, arm];
    await userEvent.type(input, '{Enter}');
    await waitFor(() =>
      expect(sent).toEqual([['/m/pirc/api/chat?id=arm', '"Merge the login PR?" = "After lunch"']]),
    );
  });

  it('sends own words with Enter', async () => {
    swarm = [ask('login', 'Login review', [merge])];
    show();
    await userEvent.click(await screen.findByRole('button', { name: 'Answer in your own words' }));
    const input = screen.getByRole('textbox', { name: 'Your answer' });
    expect(input).toHaveFocus();
    await userEvent.type(input, '/compact after lunch{Enter}');
    await waitFor(() => expect(sent).toHaveLength(1));
    // Never the start of the message, where it would be a command.
    expect(sent[0][1]).toBe('"Merge the login PR?" = "/compact after lunch"');
  });

  it('sends several parts together once each has an answer', async () => {
    swarm = [ask('login', 'Login review', [merge, { ...notes, multiSelect: true }])];
    show();
    await userEvent.click(await screen.findByRole('button', { name: /^Merge/ }));
    const send = screen.getByRole('button', { name: 'Send' });
    expect(send).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Yes' }));
    await userEvent.click(screen.getByRole('button', { name: 'No' }));
    await userEvent.click(send);
    await waitFor(() =>
      expect(sent[0]?.[1]).toBe(
        '"Merge the login PR?" = "Merge"\n"Publish the notes?" = "Yes, No"',
      ),
    );
  });

  it('does not answer a question twice, and keeps one whose answer was refused', async () => {
    swarm = [ask('login', 'Login review', [merge])];
    show();
    const wait = await screen.findByRole('button', { name: 'Wait' });
    chatAnswer = () => Response.json({ error: 'no folder' }, { status: 409 });
    await userEvent.click(wait);
    expect(await screen.findByText('Your answer was not sent: no folder')).toBeInTheDocument();
    expect(wait).toBeEnabled();

    swarm = [];
    await userEvent.click(wait);
    expect(await screen.findByText('This question was answered already')).toBeInTheDocument();
    expect(sent).toHaveLength(1);
    expect(wait).not.toBeInTheDocument();
  });

  it('keeps what is typed with its question when another one arrives', async () => {
    swarm = [ask('login', 'Login review', [merge])];
    show();
    await userEvent.click(await screen.findByRole('button', { name: 'Answer in your own words' }));
    await userEvent.type(screen.getByRole('textbox'), 'after lunch');
    // An older session, so it is first in the list. A fork has the same entry ids.
    const other = { ...ask('docs', 'Notes', [notes]), question: { id: 'q-login', parts: [notes] } };
    swarm = [other, ...swarm];
    machineSessions('').running.set('docs', '/p');
    const closed = await screen.findByRole('button', { name: /Publish the notes/ });
    expect(closed).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('textbox')).toHaveValue('after lunch');
    await userEvent.type(screen.getByRole('textbox'), '{Enter}');
    await waitFor(() =>
      expect(sent).toEqual([['/api/chat?id=login', '"Merge the login PR?" = "after lunch"']]),
    );
    expect(await screen.findByRole('button', { name: 'Yes' })).toBeInTheDocument();
  });

  it('says that reports wait, and lets them go on', async () => {
    swarm = [];
    waitingReports = 2;
    show();
    expect(await screen.findByText(/started 30 runs.*Waiting now: 2/)).toBeInTheDocument();
    const goOn = screen.getByRole('button', { name: 'Go on' });
    await userEvent.click(goOn);
    await waitFor(() => expect(goOn).not.toBeInTheDocument());
    expect(sent).toEqual([{ goOn: true }]);
  });

  it('looks again when the server has news after the run has ended', async () => {
    swarm = [];
    show();
    await new Promise((resolve) => setTimeout(resolve, 300));
    waitingReports = 1;
    window.dispatchEvent(new CustomEvent('pi-swarm-news'));
    expect(await screen.findByRole('button', { name: 'Go on' })).toBeInTheDocument();
  });

  it('looks again when a pause has arrived on another machine', async () => {
    paused = true;
    const away = { id: 'arm', name: 'Arm build', machine: 'pirc', machineName: 'pirc' };
    swarm = [
      { id: 'lead', name: 'Lead', state: 'idle' },
      { ...away, state: 'running', pause: 'open' },
    ];
    show();
    expect(await screen.findByText('Paused on this computer')).toBeInTheDocument();
    await new Promise((resolve) => setTimeout(resolve, 500)); // the looks of the start are over
    swarm = [swarm[0], { ...away, state: 'running', pause: 'done' }];
    window.dispatchEvent(new CustomEvent('pi-swarm-look'));
    expect(await screen.findByText('Pausing')).toBeInTheDocument();
  });

  it('says who still works during a pause, and then that it is safe', async () => {
    paused = true;
    swarm = [{ id: 'login', name: 'Login review', state: 'running' }, ask('docs', 'N', [notes])];
    show();
    expect(await screen.findByText('Pausing')).toBeInTheDocument();
    expect(screen.queryByText('Publish the notes?')).not.toBeInTheDocument(); // it would wait
    swarm = [{ id: 'login', name: 'Login review', state: 'idle' }];
    machineSessions('').running.set('login', '/p');
    expect(await screen.findByText('Paused. Safe to leave.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Stop now' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Resume swarm' }));
    expect(sent).toEqual([{ resume: true }]);
  });

  it('follows the whole swarm during a pause, and says that questions wait', async () => {
    paused = true;
    swarm = [{ id: 'lead', name: 'Lead', state: 'running' }, ask('login', 'L', [merge])];
    machineSessions('').running.set('lead', '/p');
    render(SwarmQuestions, { props: { sessionId: 'docs', machineId: '' } }); // below the lead
    expect(await screen.findByText('Pausing')).toBeInTheDocument();
    expect(screen.getByText(/Questions for you: 1\./)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Stop now' }));
    expect(sent).toEqual([['/api/chat/cancel?id=lead', {}]]);
    swarm = [{ id: 'lead', name: 'Lead', state: 'idle' }];
    machineSessions('').running.delete('lead');
    expect(await screen.findByText('Paused. Safe to leave.')).toBeInTheDocument();
  });

  it('does not call a pause safe while another machine works', async () => {
    paused = true;
    const away = { id: 'arm', name: 'Arm build', machine: 'pirc', machineName: 'pirc' };
    swarm = [
      { id: 'lead', name: 'Lead', state: 'idle' },
      { ...away, state: 'running' },
    ];
    show();
    expect(await screen.findByText('Paused on this computer')).toBeInTheDocument();
    expect(screen.getByText(/did not reach all sessions on other machines/)).toBeInTheDocument();
    expect(screen.queryByText('Paused. Safe to leave.')).not.toBeInTheDocument();
    expect(screen.getByText('Arm build · pirc')).toBeInTheDocument();
  });

  it('sees that a session on another machine has got room', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      const away = { id: 'arm', name: 'Arm build', startedBy: 'lead' };
      const there = { ...away, machine: 'pirc', machineName: 'Pi RC' };
      swarm = [{ id: 'lead' }, { ...there, state: 'held' }];
      show();
      expect(await screen.findByText('Waiting for room on Pi RC')).toBeInTheDocument();
      await vi.advanceTimersByTimeAsync(2000); // the looks that follow the first answer
      swarm = [{ id: 'lead' }, { ...there, state: 'running' }];
      await vi.advanceTimersByTimeAsync(16_000);
      await waitFor(() =>
        expect(screen.queryByText('Waiting for room on Pi RC')).not.toBeInTheDocument(),
      );
    } finally {
      vi.useRealTimers();
    }
  });

  it('looks again when a session elsewhere no longer waits for room', async () => {
    const there = { id: 'arm', name: 'Arm build', startedBy: 'lead', machine: 'pirc' };
    swarm = [{ id: 'lead' }, { ...there, state: 'held' }];
    show();
    const start = await screen.findByRole('button', { name: 'Start anyway' });
    swarm = [{ id: 'lead' }, { ...there, state: 'running' }];
    swarmThere = () => Response.json({ error: 'this session is in no swarm' }, { status: 404 });
    await userEvent.click(start);
    await waitFor(() => expect(start).not.toBeInTheDocument());
    expect(screen.queryByText(/was not sent/)).not.toBeInTheDocument();
  });

  it('starts one anyway that waits for room on another machine', async () => {
    const away = { machine: 'pirc', machineName: 'Pi RC', startedBy: 'lead' };
    swarm = [{ id: 'lead' }, { id: 'arm', name: 'Arm build', ...away, state: 'held' }];
    show();
    expect(await screen.findByText('Waiting for room on Pi RC')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Start anyway' }));
    expect(sent).toEqual([['/m/pirc/api/swarm?id=arm', { startAnyway: true }]]);
  });

  it('sends each press for a computer of the website through this pi-web', async () => {
    const machine = 'website:ab minimini';
    const away = { machine, machineName: 'mini', startedBy: 'lead' };
    const question = ask('arm', 'Arm build', [merge]);
    swarm = [{ id: 'lead' }, { ...question, ...away, state: 'idle' }];
    show();
    // This pi-web has no page of that computer.
    expect(await screen.findByText('Arm build · mini')).not.toHaveAttribute('href');
    await userEvent.click(await screen.findByRole('button', { name: /^Merge/ }));
    await waitFor(() => expect(sent).toHaveLength(1));
    expect(sent[0].away).toMatchObject({ machine, id: 'arm', do: 'answer', question: 'q-arm' });
    expect(sent[0].away.answer).toBe('"Merge the login PR?" = "Merge"');
  });

  it('stops and starts a session on a computer of the website', async () => {
    const machine = 'website:ab minimini';
    const away = { id: 'arm', name: 'Arm build', machine, machineName: 'mini', startedBy: 'lead' };
    swarm = [{ id: 'lead' }, { ...away, state: 'held' }];
    const { unmount } = show();
    await userEvent.click(await screen.findByRole('button', { name: 'Start anyway' }));
    expect(sent).toEqual([{ away: { machine, id: 'arm', do: 'start' } }]);
    unmount();
    sent = [];
    paused = true;
    swarm = [{ id: 'lead' }, { ...away, state: 'running' }];
    show();
    await userEvent.click(await screen.findByRole('button', { name: 'Stop now' }));
    expect(sent).toEqual([{ away: { machine, id: 'arm', do: 'stop' } }]);
  });

  it('shows the question of one that a session elsewhere has started there', async () => {
    const pirc = { machine: 'pirc', machineName: 'Pi RC', state: 'idle' };
    swarm = [
      { id: 'lead' },
      { id: 'arm', name: 'Arm build', startedBy: 'lead', ...pirc },
      { ...ask('helper', 'Helper', [merge]), startedBy: 'arm', ...pirc },
    ];
    show();
    expect(await screen.findByText('Merge the login PR?')).toBeInTheDocument();
  });

  it('keeps what is typed for one started elsewhere while its machine does not answer', async () => {
    const pirc = { machine: 'pirc', machineName: 'Pi RC', state: 'idle' };
    const arm = { id: 'arm', name: 'Arm build', startedBy: 'lead', ...pirc };
    swarm = [
      { id: 'lead' },
      arm,
      { ...ask('helper', 'Helper', [merge]), startedBy: 'arm', ...pirc },
    ];
    show();
    await userEvent.click(await screen.findByRole('button', { name: 'Answer in your own words' }));
    await userEvent.type(screen.getByRole('textbox'), 'not yet');
    await new Promise((resolve) => setTimeout(resolve, 500)); // the looks of the start are over
    // Only the one above it is listed then.
    swarm = [{ id: 'lead' }, { ...arm, state: 'offline' }];
    window.dispatchEvent(new CustomEvent('pi-swarm-look'));
    await new Promise((resolve) => setTimeout(resolve, 700));
    expect(screen.getByText('Merge the login PR?')).toBeInTheDocument();
    expect(screen.getByRole('textbox')).toHaveValue('not yet');
    // It answers again, and the session is gone there.
    swarm = [{ id: 'lead' }, arm];
    window.dispatchEvent(new CustomEvent('pi-swarm-look'));
    await waitFor(() => expect(screen.queryByText('Merge the login PR?')).not.toBeInTheDocument());
  });

  it('sees that a session elsewhere has come to rest after the pause', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      paused = true;
      const lead = { id: 'lead', name: 'Lead', state: 'idle' };
      const away = { id: 'arm', name: 'Arm build', machine: 'pirc', machineName: 'pirc' };
      swarm = [lead, { ...away, state: 'running', pause: 'done' }];
      show();
      expect(await screen.findByText('Pausing')).toBeInTheDocument();
      await vi.advanceTimersByTimeAsync(2000); // the looks that follow the first answer
      swarm = [lead, { ...away, state: 'idle', pause: 'done' }];
      await vi.advanceTimersByTimeAsync(16_000);
      expect(await screen.findByText('Paused. Safe to leave.')).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it('waits for another machine that the pause has reached', async () => {
    paused = true;
    const away = { id: 'arm', name: 'Arm build', machine: 'pirc', machineName: 'pirc' };
    swarm = [
      { id: 'lead', name: 'Lead', state: 'idle' },
      { ...away, state: 'running', pause: 'done' },
    ];
    show();
    expect(await screen.findByText('Pausing')).toBeInTheDocument();
    expect(screen.queryByText(/did not reach/)).not.toBeInTheDocument();
    expect(screen.getByText('Arm build · pirc')).toBeInTheDocument();
  });

  it('does not call a pause safe while a machine does not answer', async () => {
    paused = true;
    const away = { id: 'arm', name: 'Arm build', machine: 'pirc', machineName: 'pirc' };
    swarm = [
      { id: 'lead', name: 'Lead', state: 'idle' },
      { ...away, state: 'offline' },
    ];
    show();
    expect(await screen.findByText('Paused on this computer')).toBeInTheDocument();
    expect(screen.getByText(/may still work: Arm build \(pirc\)/)).toBeInTheDocument();
  });

  it('does not call a pause safe when a machine has refused it', async () => {
    paused = true;
    const away = { id: 'arm', name: 'Arm build', machine: 'pirc', machineName: 'pirc' };
    swarm = [
      { id: 'lead', name: 'Lead', state: 'idle' },
      { ...away, state: 'idle', pause: 'refused' },
    ];
    show();
    expect(await screen.findByText('Paused on this computer')).toBeInTheDocument();
    expect(screen.getByText(/take no orders.*Arm build \(pirc\)/)).toBeInTheDocument();
    expect(screen.queryByText('Paused. Safe to leave.')).not.toBeInTheDocument();
  });

  it('does not call a pause safe while a machine has not confirmed it', async () => {
    paused = true;
    const away = { id: 'arm', name: 'Arm build', machine: 'pirc', machineName: 'pirc' };
    // The machine cannot read the folder of the session, so its list leaves it out.
    swarm = [
      { id: 'lead', name: 'Lead', state: 'idle' },
      { ...away, state: 'archived', pause: 'open' },
    ];
    show();
    expect(await screen.findByText('Paused on this computer')).toBeInTheDocument();
    expect(screen.getByText(/may still work: Arm build \(pirc\)/)).toBeInTheDocument();
  });

  it('looks again after Stop now on another machine', async () => {
    paused = true;
    const away = { id: 'arm', name: 'Arm build', machine: 'pirc', machineName: 'pirc' };
    const lead = { id: 'lead', name: 'Lead', state: 'idle' };
    swarm = [lead, { ...away, state: 'running' }];
    show();
    const stop = await screen.findByRole('button', { name: 'Stop now' });
    swarm = [lead, { ...away, state: 'idle' }];
    await userEvent.click(stop);
    expect(sent).toEqual([['/m/pirc/api/chat/cancel?id=arm', {}]]);
    expect(await screen.findByText('Paused. Safe to leave.')).toBeInTheDocument();
  });

  it('says why a session waits, and starts it anyway', async () => {
    swarm = [
      { id: 'login', name: 'Login review', state: 'held' },
      { id: 'other', state: 'held' },
    ];
    noRoom = { reason: 'memory', have: 1.2345, limit: 2 };
    show();
    expect(
      await screen.findByText(/^1\.2 GB of memory are free, and 2 GB are needed\. Measured at /),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Start anyway' })); // only one
    expect(sent).toEqual([['/api/swarm?id=login', { startAnyway: true }]]);
  });

  it('does not round up to the limit', async () => {
    swarm = [{ id: 'login', name: 'Login review', state: 'held' }];
    noRoom = { reason: 'memory', have: 1.96, limit: 2 };
    show();
    expect(await screen.findByText(/^1\.96 GB of memory are free/)).toBeInTheDocument();
  });

  it('skips a question it cannot show', async () => {
    const twice = { question: 'Twice?', options: [{ label: 'A' }, { label: 'A' }] };
    swarm = [
      ask('login', 'L', []),
      ask('login', 'L', [{ question: 'No options?' }]),
      ask('docs', 'N', [twice]),
    ];
    show();
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(screen.queryByRole('region')).not.toBeInTheDocument();
  });

  it('does not send when another look begins while it checks', async () => {
    swarm = [ask('login', 'Login review', [merge])];
    show();
    const wait = await screen.findByRole('button', { name: 'Wait' });
    // Answered elsewhere: its run starts just while this page checks.
    swarm = [];
    const answerNow = globalThis.fetch;
    const held = [];
    vi.stubGlobal('fetch', async (url, options) => {
      const response = await answerNow(url, options);
      await new Promise((resolve) => held.push(resolve));
      return response;
    });
    await userEvent.click(wait);
    machineSessions('').running.set('login', '/p');
    await waitFor(() => expect(held).toHaveLength(2)); // the newer look is under way
    held[0]();
    expect(await screen.findByText('This question was answered already')).toBeInTheDocument();
    expect(sent).toEqual([]);
    held[1]();
  });

  it('takes own words for each part, also for one without options', async () => {
    swarm = [ask('login', 'L', [merge, { question: 'Which name?', options: [] }])];
    show();
    await userEvent.type(await screen.findByRole('textbox'), 'Aurora');
    const send = screen.getByRole('button', { name: 'Send' });
    expect(send).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Answer in your own words' }));
    await userEvent.type(screen.getAllByRole('textbox')[0], 'Not yet');
    await userEvent.click(send);
    await waitFor(() =>
      expect(sent[0]?.[1]).toBe('"Merge the login PR?" = "Not yet"\n"Which name?" = "Aurora"'),
    );
  });

  it('looks again when a run below it ends, and shows only what is below it', async () => {
    swarm = [];
    show();
    machineSessions('').running.set('docs', '/p');
    await new Promise((resolve) => setTimeout(resolve, 300));
    swarm = [ask('docs', 'Notes', [notes]), ask('other', 'Other', [merge])];
    machineSessions('').running.delete('docs');
    expect(await screen.findByText('Publish the notes?')).toBeInTheDocument();
    expect(screen.queryByText('Merge the login PR?')).not.toBeInTheDocument();
  });
});
