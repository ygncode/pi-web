import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/svelte';
import { fileDraftKey } from '../../session/project-file-draft.js';
import { EditorView } from '@codemirror/view';
import ProjectFiles from './ProjectFiles.svelte';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

// jsdom has no layout; CodeMirror measures text with these.
Range.prototype.getClientRects ??= () => /** @type {any} */ ([]);
Range.prototype.getBoundingClientRect ??= () => new DOMRect();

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

const TOLD = 'pi-web:v1:service:files-told';

// The page as the piremotecontrol website serves it.
function onTheWebsite() {
  const service = document.createElement('meta');
  service.name = 'pi-web-service';
  service.content = '1';
  document.head.append(service);
}

afterEach(() => {
  document.querySelector('meta[name="pi-web-service"]')?.remove();
  localStorage.clear();
});

const buttons = (name) => screen.queryAllByRole('button', { name });

// `act` answers a file action.
function machine({ saves = true, act = () => reply({}, 500) } = {}) {
  let list = ['a.txt'];
  let isGone = false;
  const listed = vi.fn();
  vi.stubGlobal('fetch', async (address, options) => {
    const url = new URL(address, 'http://localhost');
    if (url.pathname === '/api/project-file-actions') {
      if (options?.method === 'POST') return act();
      if (!saves) return reply({ error: 'refused' }, 403);
      const path = url.searchParams.get('path');
      return reply({ path, isDir: path === '.', revision: 'r' });
    }
    if (!url.searchParams.has('file')) {
      listed();
      if (isGone) throw new TypeError('failed');
      return reply({ files: list.map((path) => ({ path, isDir: false })), truncated: false });
    }
    const says = saves ? { websiteSaves: true } : {};
    return reply({ path: 'a.txt', kind: 'text', content: 'hello', revision: 'r', ...says });
  });
  return { listed, setList: (paths) => (list = paths), setGone: (gone) => (isGone = gone) };
}

async function openFile() {
  render(ProjectFiles, { sessionId: 's.jsonl', active: true });
  await fireEvent.click(await screen.findByRole('button', { name: 'a.txt' }));
  await screen.findByText('hello');
}

it.each([true, false])(
  'offers Edit on the website only for a machine that can save there: %s',
  async (saves) => {
    onTheWebsite();
    localStorage.setItem(TOLD, 'true');
    machine({ saves });
    await openFile();
    expect(buttons('Edit')).toHaveLength(saves ? 1 : 0);
  },
);

it('says once on the website that files can be changed, before it offers that', async () => {
  onTheWebsite();
  machine();
  await openFile();
  await screen.findByText('Files can be changed from this website');
  expect([...buttons('Edit'), ...buttons('Manage')]).toHaveLength(0);
  await fireEvent.click(screen.getByRole('button', { name: 'I understand' }));
  await screen.findByRole('button', { name: 'Edit' });
  await screen.findByRole('button', { name: 'Manage' });
  cleanup();
  await openFile();
  await screen.findByRole('button', { name: 'Edit' });
  expect(screen.queryByText('Files can be changed from this website')).toBeNull();
});

it('says nothing about that to a machine that lets nothing be changed, or at home', async () => {
  onTheWebsite();
  machine({ saves: false });
  await openFile();
  expect(screen.queryByText('Files can be changed from this website')).toBeNull();
  cleanup();
  document.querySelector('meta[name="pi-web-service"]').remove();
  machine();
  await openFile();
  await screen.findByRole('button', { name: 'Edit' });
  expect(screen.queryByText('Files can be changed from this website')).toBeNull();
});

it.each([
  ['the line broke', () => reply({ error: 'lost', code: 'machine_unconfirmed' }, 502)],
  ['the network failed', () => Promise.reject(new TypeError('failed'))],
])('after a delete without an answer it shows what is there now: %s', async (_, act) => {
  const { listed, setList } = machine({ act });
  await openFile();
  await fireEvent.click(await screen.findByRole('button', { name: 'Manage' }));
  await fireEvent.click(await screen.findByRole('button', { name: 'Delete' }));
  const before = listed.mock.calls.length;
  setList(['other.txt']);
  await fireEvent.click(await screen.findByRole('button', { name: 'Delete file' }));
  await screen.findByText(/it is not known whether that was done/);
  await screen.findByRole('button', { name: 'other.txt' });
  screen.getByText(/The list shows what is there now/);
  expect(listed.mock.calls.length).toBeGreaterThan(before);
  expect(screen.queryByText(/^Deleted/)).toBeNull();
});

it('says that the list is up to date only once it could be loaded', async () => {
  const { setGone } = machine({ act: () => Promise.reject(new TypeError('failed')) });
  await openFile();
  await fireEvent.click(await screen.findByRole('button', { name: 'Manage' }));
  await fireEvent.click(await screen.findByRole('button', { name: 'Delete' }));
  setGone(true);
  await fireEvent.click(await screen.findByRole('button', { name: 'Delete file' }));
  await screen.findByText(/it is not known whether that was done/);
  await screen.findByText('Could not list files. Try refreshing.');
  expect(screen.queryByText(/The list shows what is there now/)).toBeNull();
  setGone(false);
  await fireEvent.click(screen.getByRole('button', { name: 'Refresh files' }));
  await screen.findByText(/The list shows what is there now/);
});

it.each([
  ['Rename', 'Rename'],
  ['Delete', 'Delete file'],
])('%s right after a save is for the saved version', async (choice, submit) => {
  let disk = { content: 'hello', revision: 'r1' };
  const done = vi.fn();
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  vi.stubGlobal('fetch', async (address, options) => {
    const url = new URL(address, 'http://localhost');
    if (url.pathname === '/api/project-file-actions') {
      if (options?.method !== 'POST') {
        const path = url.searchParams.get('path');
        return reply({ path, isDir: path === '.', revision: disk.revision });
      }
      const { revision } = JSON.parse(options.body);
      if (revision !== disk.revision) return reply({ error: 'changed', code: 'changed' }, 409);
      done();
      return reply({ path: 'a.txt', isDir: false });
    }
    if (!url.searchParams.has('file'))
      return reply({ files: [{ path: 'a.txt', isDir: false }], truncated: false });
    if (options?.method === 'PUT') disk = { content: options.body, revision: 'r2' };
    return reply({ path: 'a.txt', kind: 'text', ...disk });
  });
  await openFile();
  await fireEvent.click(await screen.findByRole('button', { name: 'Edit' }));
  const field = await screen.findByRole('textbox', { name: 'File contents' });
  const view = EditorView.findFromDOM(field.closest('.cm-editor'));
  view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: 'changed' } });
  await fireEvent.click(screen.getByRole('button', { name: 'Save' }));
  await screen.findByText('Saved to disk');
  await fireEvent.click(await screen.findByRole('button', { name: 'Manage' }));
  await fireEvent.click(await screen.findByRole('button', { name: choice }));
  await fireEvent.click(await screen.findByRole('button', { name: submit }));
  await vi.waitFor(() => expect(done).toHaveBeenCalledOnce());
});

it('says what was done only until something else is opened', async () => {
  machine({ act: () => reply({ path: 'b.txt', isDir: false }) });
  await openFile();
  await fireEvent.click(await screen.findByRole('button', { name: 'Manage' }));
  await fireEvent.click(await screen.findByRole('button', { name: 'Rename' }));
  await fireEvent.click(await screen.findByRole('button', { name: 'Rename' }));
  await screen.findByText('Renamed to b.txt');
  await fireEvent.click(screen.getByRole('button', { name: 'Back' }));
  expect(screen.queryByText('Renamed to b.txt')).toBeNull();
});

it('has a heading between unsaved drafts and the files', async () => {
  machine();
  sessionStorage.setItem(
    fileDraftKey('', 's.jsonl', 'draft.txt'),
    JSON.stringify({ text: 'x', revision: 'r' }),
  );
  render(ProjectFiles, { sessionId: 's.jsonl', active: true });
  await screen.findByRole('button', { name: 'a.txt' });
  const names = screen.getAllByRole('heading').map(({ textContent }) => textContent.trim());
  expect(names.slice(-2)).toEqual(['Unsaved drafts', 'All files']);
  sessionStorage.clear();
});
