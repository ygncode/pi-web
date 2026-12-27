import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import SessionHeader from './SessionHeader.svelte';
import { sessionModals, resetSessionModals } from '../../session/session-modals.svelte.js';

afterEach(() => {
  vi.restoreAllMocks();
  resetSessionModals();
});

describe('SessionHeader', () => {
  it('navigates to /schedules from the header control', async () => {
    const user = userEvent.setup();
    const pushState = vi.spyOn(window.history, 'pushState');
    render(SessionHeader, {
      props: { title: 'How', cwd: '/tmp', sessionId: 's.jsonl', sessionUUID: 'uuid' },
    });

    const link = document.querySelector('[data-schedules-btn]');
    expect(link).toBeTruthy();
    expect(link.getAttribute('href')).toBe('/schedules');
    expect(link.textContent).toContain('Schedules');

    const right = document.querySelector('.session-header-right');
    expect(right?.children[0]).toBe(link);
    expect(right?.children[1]?.id).toBe('new-session-header-btn');

    await user.click(link);
    expect(pushState).toHaveBeenCalledWith({ back: '/' }, '', '/schedules');
  });

  it('has no link back to a sessions list', () => {
    render(SessionHeader, {
      props: { title: 'How', cwd: '/tmp', sessionId: 's.jsonl', sessionUUID: 'uuid' },
    });
    expect(document.querySelector('.session-header-back')).toBeNull();
  });

  it('opens and closes the manage-projects sheet from the header control', async () => {
    const user = userEvent.setup();
    render(SessionHeader, {
      props: { title: 'How', cwd: '/tmp', sessionId: 's.jsonl', sessionUUID: 'uuid' },
    });

    const button = document.querySelector('[data-manage-projects-btn]');
    expect(button).toBeTruthy();
    expect(button.textContent).toContain('Manage Projects');
    expect(button.previousElementSibling?.id).toBe('tree-toggle');

    expect(sessionModals.projects).toBe(false);
    await user.click(button);
    expect(sessionModals.projects).toBe(true);
    await user.click(button);
    expect(sessionModals.projects).toBe(false);
  });
});

// Both machines have the project /repo and the session s.jsonl.
describe('SessionHeader after the address moved to another machine', () => {
  let answer;

  function renderOnHub() {
    window.history.replaceState({}, '', '/session?id=s.jsonl');
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise((resolve) => (answer = resolve))),
    );
    render(SessionHeader, { props: { title: 'How', cwd: '/repo', sessionId: 's.jsonl' } });
  }
  const finish = async () => {
    answer(Response.json({ id: 'new.jsonl' }));
    await new Promise((resolve) => setTimeout(resolve));
  };
  const address = () => window.location.pathname + window.location.search;

  afterEach(() => {
    vi.unstubAllGlobals();
    window.history.replaceState({}, '', '/');
  });

  it('creates the session on its own machine and leaves the user where they are', async () => {
    renderOnHub();
    window.history.pushState({}, '', '/m/pirc/session?id=s.jsonl');
    document.getElementById('new-btn').click();
    expect(fetch.mock.calls[0][0]).toBe('/api/new-session');
    await finish();
    expect(address()).toBe('/m/pirc/session?id=s.jsonl');
    expect(document.getElementById('new-btn').disabled).toBe(false);
  });

  it('opens the new session when the user stayed', async () => {
    renderOnHub();
    document.getElementById('new-btn').click();
    await finish();
    expect(address()).toBe('/session?id=new.jsonl');
  });
});
