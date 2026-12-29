import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/svelte';
import UserCommand, { outputPreview } from './UserCommand.svelte';

afterEach(cleanup);

const lines = (count) => Array.from({ length: count }, (_, i) => `line ${i + 1}`).join('\n');

describe('UserCommand', () => {
  it('shows the end of long output, and all of it on request', async () => {
    const { container } = render(UserCommand, { command: 'npm test', output: lines(30) + '\n' });
    const output = container.querySelector('.user-command-output');
    expect(output.textContent).toBe(lines(30).split('\n').slice(-10).join('\n'));
    await fireEvent.click(screen.getByRole('button', { name: 'Show earlier lines (20)' }));
    expect(output.textContent).toBe(lines(30));
    await fireEvent.click(screen.getByRole('button', { name: 'Show less' }));
    expect(output.textContent).not.toContain('line 20\n');
  });

  it('cuts one very long line', () => {
    expect(outputPreview('x'.repeat(5000))).toMatchObject({ hiddenLines: 0, isCut: true });
  });

  it.each([
    [{ exitCode: 0 }, 'success', 'No output'],
    [{ exitCode: 2, output: 'x' }, 'error', 'Exit code 2'],
    [{ state: 'cancelled', output: 'x' }, 'error', 'Stopped'],
    [{ state: 'not_started' }, 'error', 'Stopped before it started'],
    [{ state: 'failed', error: 'no pi' }, 'error', 'Could not run the command: no pi'],
    [{ exitCode: 0, excludeFromContext: true, output: 'x' }, 'success', 'pi does not see this'],
    [
      { exitCode: 0, output: 'x', truncated: true, fullOutputPath: '/tmp/a.log' },
      'success',
      '/tmp/a.log',
    ],
  ])('%j', (props, tone, note) => {
    const { container } = render(UserCommand, { command: 'x', ...props });
    expect(container.querySelector('.user-command')).toHaveClass(tone);
    expect(container.querySelector('.user-command-notes').textContent).toContain(note);
  });

  it('can be stopped while it runs', async () => {
    const onStop = vi.fn();
    render(UserCommand, { command: 'npm run dev', state: 'running', onStop });
    await fireEvent.click(screen.getByRole('button', { name: 'Stop command' }));
    expect(onStop).toHaveBeenCalledOnce();
  });
});
