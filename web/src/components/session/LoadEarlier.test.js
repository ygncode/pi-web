import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/svelte';
import LoadEarlier from './LoadEarlier.svelte';

function makeModel() {
  return {
    entries: [{ id: 'new', type: 'message', message: { role: 'user', content: 'new' } }],
    total: 3,
    from: 2,
    truncated: true,
    leafId: 'new',
    reconcile: vi.fn(function (entries, { from = this.from } = {}) {
      this.entries = entries;
      this.from = from;
      this.truncated = from > 0;
    }),
  };
}

describe('LoadEarlier', () => {
  it('loads an earlier window and reconciles the model', async () => {
    const model = makeModel();
    const navigateTo = vi.fn();
    const fetchImpl = vi.fn(
      async () => new Response(JSON.stringify({ entries: [{ id: 'old' }] }), { status: 200 }),
    );
    render(LoadEarlier, {
      props: { model, sessionId: 's.jsonl', fetchImpl, navigateTo, windowSize: 1 },
    });

    expect(screen.getByText('Showing latest 1 of 3 messages.')).toBeInTheDocument();
    await fireEvent.click(screen.getByRole('button', { name: 'Load 1 earlier' }));

    expect(fetchImpl).toHaveBeenCalledWith('/api/session?id=s.jsonl&from=1&count=1&images=later');
    await waitFor(() =>
      expect(model.reconcile).toHaveBeenCalledWith(
        [{ id: 'old' }, { id: 'new', type: 'message', message: { role: 'user', content: 'new' } }],
        { from: 1, precedingId: '' },
      ),
    );
    await waitFor(() =>
      expect(navigateTo).toHaveBeenCalledWith('new', 'target', 'new', { openSteps: false }),
    );
    expect(model.from).toBe(1);
    expect(model.truncated).toBe(true);
  });

  it('hides when the model is not truncated', () => {
    const model = makeModel();
    model.truncated = false;
    render(LoadEarlier, { props: { model, sessionId: 's' } });
    expect(document.getElementById('load-earlier-banner')).toBeNull();
  });
});

it('loads from its own machine after the address moved to another one', async () => {
  window.history.replaceState({}, '', '/m/mini/session?id=s.jsonl');
  const model = makeModel();
  const navigateTo = vi.fn();
  let answer;
  const fetchImpl = vi.fn(() => new Promise((resolve) => (answer = resolve)));
  const { unmount } = render(LoadEarlier, {
    props: { model, sessionId: 's.jsonl', fetchImpl, navigateTo, windowSize: 1 },
  });
  window.history.pushState({}, '', '/m/pirc/session?id=s.jsonl');
  await fireEvent.click(screen.getByRole('button', { name: 'Load 1 earlier' }));
  expect(fetchImpl).toHaveBeenCalledWith(
    '/m/mini/api/session?id=s.jsonl&from=1&count=1&images=later',
  );

  unmount();
  answer(Response.json({ entries: [{ id: 'old' }] }));
  await waitFor(() => expect(model.reconcile).toHaveBeenCalled());
  await new Promise((resolve) => setTimeout(resolve));
  expect(navigateTo).not.toHaveBeenCalled();
  window.history.replaceState({}, '', '/');
});
