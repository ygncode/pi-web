import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, cleanup, fireEvent, waitFor } from '@testing-library/svelte';
import McpServersSettings from './McpServersSettings.svelte';
import { confirmRequest, settleConfirm } from '../../shared/confirm-dialog.svelte.js';

afterEach(() => {
  cleanup();
  settleConfirm(false);
  vi.unstubAllGlobals();
});

const docs = {
  name: 'docs',
  transport: 'http',
  command: '',
  args: [],
  env: {},
  cwd: '',
  url: 'https://example.com/mcp',
  headers: { Authorization: '********' },
  description: 'Product docs',
  exposure: '',
  enabled: true,
  keptFields: ['oauth'],
};
const files = {
  name: 'files',
  transport: 'stdio',
  command: 'npx',
  args: ['-y', 'fs-server'],
  env: {},
  cwd: '',
  url: '',
  headers: {},
  description: '',
  exposure: '',
  enabled: false,
  keptFields: [],
};

// Answers GET with `initial` and each POST with the next entry of `replies`
// (a payload, or { error, status }).
function stubApi(initial, replies = []) {
  const posts = [];
  const respond = (payload, status = 200) =>
    Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(payload) });
  vi.stubGlobal(
    'fetch',
    vi.fn((url, init) => {
      if (!init?.method) return respond(initial);
      posts.push(JSON.parse(init.body));
      const reply = replies.shift() || initial;
      return reply.error ? respond({ error: reply.error }, reply.status || 400) : respond(reply);
    }),
  );
  return posts;
}

const q = (selector) => document.querySelector(selector);
const field = (name) => q(`[data-mcp-field="${name}"]`);

async function renderLoaded(initial, replies) {
  const posts = stubApi(initial, replies);
  const onSaved = vi.fn();
  render(McpServersSettings, { machineId: '', onSaved });
  await waitFor(() => expect(q('[data-mcp-add], [data-mcp-config-error]')).not.toBeNull());
  return { posts, onSaved };
}

describe('McpServersSettings', () => {
  it('lists servers with their command or URL and enabled state', async () => {
    await renderLoaded({ servers: [docs, files], path: '/home/u/.pi/agent/mcp.json' });
    expect(q('[data-mcp-server="docs"]').textContent).toContain('https://example.com/mcp');
    expect(q('[data-mcp-server="files"]').textContent).toContain('npx -y fs-server');
    expect(q('[data-mcp-server="docs"] [data-mcp-enabled]').checked).toBe(true);
    expect(q('[data-mcp-server="files"] [data-mcp-enabled]').checked).toBe(false);
    expect(q('[data-mcp-settings]').textContent).toContain('/home/u/.pi/agent/mcp.json');
    expect(q('[data-mcp-empty]')).toBeNull();
  });

  it('shows the empty state when there are no servers', async () => {
    await renderLoaded({ servers: [], path: '/p/mcp.json' });
    expect(q('[data-mcp-empty]')).not.toBeNull();
  });

  it('adds a stdio server', async () => {
    const { posts, onSaved } = await renderLoaded({ servers: [], path: '/p/mcp.json' }, [
      { servers: [files], path: '/p/mcp.json' },
    ]);
    await fireEvent.click(q('[data-mcp-add]'));
    await fireEvent.input(field('name'), { target: { value: 'files' } });
    await fireEvent.input(field('command'), { target: { value: 'npx' } });
    await fireEvent.input(field('args'), { target: { value: '-y\nfs-server' } });
    await fireEvent.input(field('env'), { target: { value: 'KEY=${MY_KEY}' } });
    await fireEvent.submit(q('[data-mcp-form]'));

    await waitFor(() => expect(q('[data-mcp-form]')).toBeNull());
    expect(posts).toEqual([
      {
        action: 'save',
        create: true,
        server: {
          name: 'files',
          transport: 'stdio',
          description: '',
          exposure: '',
          enabled: true,
          command: 'npx',
          args: ['-y', 'fs-server'],
          env: { KEY: '${MY_KEY}' },
          cwd: '',
        },
      },
    ]);
    expect(q('[data-mcp-server="files"]')).not.toBeNull();
    expect(onSaved).toHaveBeenCalledTimes(1);
  });

  it('edits an http server, sending masked headers back untouched', async () => {
    const { posts } = await renderLoaded({ servers: [docs], path: '/p/mcp.json' });
    await fireEvent.click(q('[data-mcp-server="docs"] [data-mcp-edit]'));

    expect(field('name').readOnly).toBe(true);
    expect(field('headers').value).toBe('Authorization=********');
    expect(q('[data-mcp-kept]').textContent).toContain('oauth');

    await fireEvent.input(field('url'), { target: { value: 'https://example.com/v2' } });
    await fireEvent.submit(q('[data-mcp-form]'));
    await waitFor(() => expect(posts.length).toBe(1));
    expect(posts[0]).toEqual({
      action: 'save',
      create: false,
      server: {
        name: 'docs',
        transport: 'http',
        description: 'Product docs',
        exposure: '',
        enabled: true,
        url: 'https://example.com/v2',
        headers: { Authorization: '********' },
      },
    });
  });

  it('keeps the form open and shows the server error when a save is rejected', async () => {
    const { onSaved } = await renderLoaded({ servers: [], path: '/p/mcp.json' }, [
      { error: 'a server named "files" already exists', status: 409 },
    ]);
    await fireEvent.click(q('[data-mcp-add]'));
    await fireEvent.input(field('name'), { target: { value: 'files' } });
    await fireEvent.input(field('command'), { target: { value: 'npx' } });
    await fireEvent.submit(q('[data-mcp-form]'));

    await waitFor(() => expect(q('[data-mcp-error]')).not.toBeNull());
    expect(q('[data-mcp-error]').textContent).toContain('already exists');
    expect(q('[data-mcp-form]')).not.toBeNull();
    expect(onSaved).not.toHaveBeenCalled();
  });

  it('rejects a malformed KEY=VALUE line without calling the server', async () => {
    const { posts } = await renderLoaded({ servers: [], path: '/p/mcp.json' });
    await fireEvent.click(q('[data-mcp-add]'));
    await fireEvent.input(field('name'), { target: { value: 'files' } });
    await fireEvent.input(field('command'), { target: { value: 'npx' } });
    await fireEvent.input(field('env'), { target: { value: 'no equals sign' } });
    await fireEvent.submit(q('[data-mcp-form]'));

    await waitFor(() => expect(q('[data-mcp-error]')).not.toBeNull());
    expect(q('[data-mcp-error]').textContent).toContain('no equals sign');
    expect(posts).toEqual([]);
  });

  it('removes a server only after confirmation', async () => {
    const { posts } = await renderLoaded({ servers: [docs], path: '/p/mcp.json' }, [
      { servers: [], path: '/p/mcp.json' },
    ]);
    await fireEvent.click(q('[data-mcp-server="docs"] [data-mcp-remove]'));
    await waitFor(() => expect(confirmRequest.current).not.toBeNull());
    settleConfirm(false);
    await Promise.resolve();
    expect(posts).toEqual([]);

    await fireEvent.click(q('[data-mcp-server="docs"] [data-mcp-remove]'));
    await waitFor(() => expect(confirmRequest.current).not.toBeNull());
    settleConfirm(true);
    await waitFor(() => expect(q('[data-mcp-server="docs"]')).toBeNull());
    expect(posts).toEqual([{ action: 'remove', name: 'docs' }]);
  });

  it('toggles a server and reverts the switch when the request fails', async () => {
    const { posts } = await renderLoaded({ servers: [docs], path: '/p/mcp.json' }, [
      { error: 'failed to write', status: 500 },
    ]);
    const toggle = q('[data-mcp-server="docs"] [data-mcp-enabled]');
    toggle.checked = false;
    await fireEvent.change(toggle);

    await waitFor(() => expect(q('[data-mcp-error]')).not.toBeNull());
    expect(posts).toEqual([{ action: 'set-enabled', name: 'docs', server: { enabled: false } }]);
    expect(q('[data-mcp-server="docs"] [data-mcp-enabled]').checked).toBe(true);
  });

  it('offers no editing when mcp.json cannot be parsed', async () => {
    await renderLoaded({ servers: [], path: '/p/mcp.json', configError: 'not valid JSON' });
    expect(q('[data-mcp-config-error]').textContent).toContain('not valid JSON');
    expect(q('[data-mcp-add]')).toBeNull();
    expect(q('[data-mcp-empty]')).toBeNull();
  });
});
