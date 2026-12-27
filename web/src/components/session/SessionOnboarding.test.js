import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import SessionOnboarding from './SessionOnboarding.svelte';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const noRecent = async () => ({ locations: [] });

describe('SessionOnboarding', () => {
  it('starts the first session in the typed folder and opens it', async () => {
    const user = userEvent.setup();
    const pushState = vi.spyOn(window.history, 'pushState');
    const createSession = vi.fn(async () => ({ ok: true, id: 'new one.jsonl' }));
    render(SessionOnboarding, { props: { fetchRecent: noRecent, createSession } });

    await user.type(document.getElementById('onboardingPath'), '~/project');
    await user.click(document.querySelector('[data-onboarding-create]'));

    expect(createSession).toHaveBeenCalledWith('~/project', '');
    expect(pushState).toHaveBeenCalledWith({}, '', '/session?id=new%20one.jsonl');
  });

  it('fills the folder from a recent location', async () => {
    const user = userEvent.setup();
    render(SessionOnboarding, {
      props: { fetchRecent: async () => ({ locations: ['/work/app'] }) },
    });

    const chip = await vi.waitFor(() => {
      const found = document.querySelector('.recent-chip');
      expect(found).toBeTruthy();
      return found;
    });
    await user.click(chip);

    expect(document.getElementById('onboardingPath').value).toBe('/work/app');
  });

  it('asks for a folder instead of creating with an empty path', async () => {
    const user = userEvent.setup();
    const createSession = vi.fn();
    render(SessionOnboarding, { props: { fetchRecent: noRecent, createSession } });

    await user.click(document.querySelector('[data-onboarding-create]'));

    expect(createSession).not.toHaveBeenCalled();
    expect(document.querySelector('[role="alert"]').textContent).toBe('Please enter a path');
  });

  it('shows the server error when the session cannot be created', async () => {
    const user = userEvent.setup();
    const createSession = async () => ({ ok: false, error: 'path does not exist' });
    render(SessionOnboarding, { props: { fetchRecent: noRecent, createSession } });

    await user.type(document.getElementById('onboardingPath'), '/missing');
    await user.click(document.querySelector('[data-onboarding-create]'));

    expect(document.querySelector('[role="alert"]').textContent).toBe('path does not exist');
  });
});
