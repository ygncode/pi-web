import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/svelte';
import ProjectFiles from './ProjectFiles.svelte';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const reply = (body, status = 200) => new Response(JSON.stringify(body), { status });

it.each([true, false])(
  'offers Edit and Manage only where files may be changed: %s',
  async (may) => {
    const asked = [];
    vi.stubGlobal('fetch', async (address) => {
      const url = new URL(address, 'http://localhost');
      asked.push(url.pathname);
      if (url.pathname === '/api/project-file-actions') {
        if (!may) return reply({ error: 'refused', code: 'off' }, 403);
        return reply({ path: url.searchParams.get('path'), isDir: false, revision: 'r' });
      }
      if (!url.searchParams.has('file'))
        return reply({ files: [{ path: 'a.txt', isDir: false }], truncated: false });
      return reply({
        path: 'a.txt',
        kind: 'text',
        content: 'hello',
        ...(may && { revision: 'r' }),
      });
    });
    render(ProjectFiles, { sessionId: 's.jsonl', active: true });
    await fireEvent.click(await screen.findByRole('button', { name: 'a.txt' }));
    await screen.findByText('hello');
    await vi.waitFor(() =>
      expect(asked.filter((path) => path === '/api/project-file-actions')).toHaveLength(2),
    );
    await new Promise((resolve) => setTimeout(resolve));
    for (const name of ['Edit', 'Manage'])
      expect(screen.queryAllByRole('button', { name })).toHaveLength(may ? 1 : 0);
  },
);
