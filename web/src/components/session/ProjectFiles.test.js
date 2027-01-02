import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/svelte';
import { fileDraftKey } from '../../session/project-file-draft.js';
import { EditorView } from '@codemirror/view';
import ProjectFiles from './ProjectFiles.svelte';
// The app loads these two with import() when a file is edited. Here they come first: beside
// other tests that takes over a second, which is all the time that findBy… waits.
import './ProjectFileEditor.svelte';
import '../../session/files/code-view.js';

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
    await fireEvent.click(await screen.findByRole('treeitem', { name: 'a.txt' }));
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
  await fireEvent.click(await screen.findByRole('treeitem', { name: 'a.txt' }));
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

it('says why a file with mixed line endings has no Edit', async () => {
  vi.stubGlobal('fetch', async (address) => {
    const url = new URL(address, 'http://localhost');
    if (url.pathname === '/api/project-file-actions') return reply({ path: '.', isDir: true });
    if (!url.searchParams.has('file'))
      return reply({ files: [{ path: 'a.txt', isDir: false }], truncated: false });
    return reply({ path: 'a.txt', kind: 'text', content: 'hello', notEditable: 'line_endings' });
  });
  await openFile();
  expect(screen.getByText(/mixed or unusual line endings/)).toBeVisible();
  expect(buttons('Edit')).toHaveLength(0);
});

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
  await screen.findByRole('treeitem', { name: 'other.txt' });
  await screen.findByText(/The list shows what is there now/);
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
  await screen.findByRole('treeitem', { name: 'a.txt' });
  const names = screen.getAllByRole('heading').map(({ textContent }) => textContent.trim());
  expect(names.slice(-2)).toEqual(['Unsaved drafts', 'All files']);
  sessionStorage.clear();
});

// Folders by path, '' is the session's. `asked` has the folders in the order they were read.
function folders(disk, { act, found = 'src/deep', foundDir = true, slow } = {}) {
  const asked = [];
  vi.stubGlobal('fetch', async (address, options) => {
    const url = new URL(address, 'http://localhost');
    if (url.pathname === '/api/project-file-actions') {
      if (options?.method === 'POST') return act();
      return reply({ path: url.searchParams.get('path'), isDir: true, revision: 'r' });
    }
    if (url.searchParams.has('file'))
      return reply({ path: url.searchParams.get('file'), kind: 'text', content: 'hello' });
    if (url.searchParams.has('q'))
      return reply({ files: [{ path: found, isDir: foundDir }], truncated: false });
    const folder = url.searchParams.get('dir') ?? '';
    asked.push(folder);
    await slow?.(folder);
    if (!disk[folder]) return reply({ error: 'gone' }, 404);
    const files = disk[folder].map((name) => ({
      path: [folder, name.replace('/', '')].filter(Boolean).join('/'),
      isDir: name.endsWith('/'),
    }));
    return reply({ files, truncated: false });
  });
  render(ProjectFiles, { sessionId: 's.jsonl', active: true });
  return asked;
}

const rows = () => screen.queryAllByRole('treeitem').map(({ textContent }) => textContent.trim());
const row = (name) => screen.findByRole('treeitem', { name });
const press = (key) => fireEvent.keyDown(document.activeElement, { key });
const focusedRow = () => document.activeElement.textContent.trim();

it('reads a folder only when it is opened, and again when it is opened again', async () => {
  const disk = { '': ['src/', 'docs/', 'a.txt'], src: ['deep/', 'b.js'], 'src/deep': ['c.js'] };
  const asked = folders(disk);
  await fireEvent.click(await row('src'));
  await row('b.js');
  expect(rows()).toEqual(['src', 'deep', 'b.js', 'docs', 'a.txt']);
  expect(asked).toEqual(['', 'src']);
  expect((await row('deep')).getAttribute('aria-level')).toBe('2');
  await fireEvent.click(await row('src'));
  expect(rows()).toEqual(['src', 'docs', 'a.txt']);
  disk.src = ['new.js'];
  await fireEvent.click(await row('src'));
  // What was there shows at once.
  await row('b.js');
  await row('new.js');
  expect(rows()).toEqual(['src', 'new.js', 'docs', 'a.txt']);
  expect(asked).toEqual(['', 'src', 'src']);
});

it('refreshes the open folders on screen and no others', async () => {
  const disk = { '': ['a/', 'b/'], a: ['in/'], 'a/in': ['x.js'], b: [] };
  const asked = folders(disk);
  for (const name of ['a', 'in', 'b']) await fireEvent.click(await row(name));
  await screen.findByText('No files to show in this folder.');
  await fireEvent.click(await row('a'));
  asked.length = 0;
  disk.b = ['y.js'];
  await fireEvent.click(screen.getByRole('button', { name: 'Refresh files' }));
  await row('y.js');
  expect(asked).toEqual(['', 'b']);
});

it('opens, closes and walks the tree with the keys', async () => {
  folders({ '': ['src/', 'z.txt'], src: ['deep/', 'b.js'], 'src/deep': ['c.js'] });
  (await row('src')).focus();
  await press('ArrowRight');
  await row('deep');
  expect(focusedRow()).toBe('src');
  await press('ArrowRight');
  expect(focusedRow()).toBe('deep');
  await press('ArrowDown');
  expect(focusedRow()).toBe('b.js');
  await press('End');
  expect(focusedRow()).toBe('z.txt');
  await press('ArrowDown');
  expect(focusedRow()).toBe('z.txt');
  await press('ArrowUp');
  await press('ArrowLeft');
  expect(focusedRow()).toBe('src');
  expect(screen.getAllByRole('treeitem').filter((item) => item.tabIndex === 0)).toHaveLength(1);
  await press('ArrowLeft');
  expect(rows()).toEqual(['src', 'z.txt']);
  await press('End');
  await press('Enter');
  await screen.findByText('hello');
});

it('comes back from a file to its row, with the folders still open', async () => {
  folders({ '': ['src/'], src: ['b.js'] });
  await fireEvent.click(await row('src'));
  (await row('b.js')).focus();
  await press('Enter');
  await fireEvent.click(await screen.findByRole('button', { name: 'Back' }));
  await vi.waitFor(() => expect(focusedRow()).toBe('b.js'));
  expect(rows()).toEqual(['src', 'b.js']);
});

it('opens a found folder in the tree, with those around it', async () => {
  folders({ '': ['src/'], src: ['deep/'], 'src/deep': ['c.js'] });
  await row('src');
  await fireEvent.input(screen.getByRole('searchbox'), { target: { value: 'deep' } });
  await fireEvent.click(await screen.findByRole('button', { name: 'src/deep' }));
  await row('c.js');
  expect(rows()).toEqual(['src', 'deep', 'c.js']);
  await vi.waitFor(() => expect(focusedRow()).toBe('deep'));
  screen.getByRole('heading', { name: 'src/deep' });
});

it('says it in the tree when a folder cannot be read', async () => {
  folders({ '': ['gone/', 'a.txt'] });
  await fireEvent.click(await row('gone'));
  await screen.findByText('Could not list files. Try refreshing.');
  expect(rows()).toEqual(['gone', 'a.txt']);
});

async function openFound(name) {
  await fireEvent.input(screen.getByRole('searchbox'), { target: { value: 'x' } });
  await fireEvent.click(await screen.findByRole('button', { name }));
}

it('opens the folder of a file whose deletion got no answer', async () => {
  folders(
    { '': ['a/'], a: ['x.js', 'y.js'] },
    { act: () => reply({}, 500), found: 'a/x.js', foundDir: false },
  );
  await row('a');
  await openFound('a/x.js');
  await fireEvent.click(await screen.findByRole('button', { name: 'Manage' }));
  await fireEvent.click(await screen.findByRole('button', { name: 'Delete' }));
  await fireEvent.click(await screen.findByRole('button', { name: 'Delete folder' }));
  await screen.findByText(/The list shows what is there now/);
  expect(rows()).toEqual(['a', 'x.js', 'y.js']);
  screen.getByRole('heading', { name: 'a' });
});

it('asks no more for an open folder that is gone', async () => {
  const disk = { '': ['a/', 'b/'], a: [], b: ['y.js'] };
  const asked = folders(disk);
  for (const name of ['a', 'b']) await fireEvent.click(await row(name));
  await row('y.js');
  const refresh = screen.getByRole('button', { name: 'Refresh files' });
  disk[''] = ['b/'];
  delete disk.a;
  await fireEvent.click(refresh);
  await vi.waitFor(() => expect(rows()).toEqual(['b', 'y.js']));
  asked.length = 0;
  await fireEvent.click(refresh);
  await vi.waitFor(() => expect(asked).toEqual(['', 'b']));
});

it('leaves the focus where the user went while a found folder was read', async () => {
  let answer;
  const slow = (folder) => folder === 'src' && new Promise((resolve) => (answer = resolve));
  folders({ '': ['src/'], src: ['deep/'], 'src/deep': ['c.js'] }, { slow });
  await row('src');
  await openFound('src/deep');
  await vi.waitFor(() => expect(answer).toBeTruthy());
  screen.getByRole('searchbox').focus();
  answer();
  await row('c.js');
  await new Promise((resolve) => setTimeout(resolve));
  expect(document.activeElement).toBe(screen.getByRole('searchbox'));
});

it('shows a found folder that the listing around it leaves out', async () => {
  folders({ '': ['a.txt'], out: ['c.js'] }, { found: 'out' });
  await row('a.txt');
  await openFound('out');
  await row('c.js');
  expect(rows()).toEqual(['a.txt', 'out', 'c.js']);
});

it('says so when a folder to open does not exist', async () => {
  folders({ '': ['a.txt'] }, { found: 'missing' });
  await row('a.txt');
  await openFound('missing');
  await screen.findByText('Could not list files. Try refreshing.');
  expect(rows()).toEqual(['a.txt']);
});

const changedRows = () =>
  screen
    .getAllByRole('list')
    .map((list) => [
      document.getElementById(list.getAttribute('aria-labelledby'))?.textContent.trim(),
      ...[...list.querySelectorAll('button')].map((button) =>
        button.textContent.trim().replace(/\s+/g, ' '),
      ),
    ]);

async function openChanges(files) {
  vi.stubGlobal('fetch', async (address) =>
    new URL(address, 'http://localhost').searchParams.has('changes')
      ? reply({ isRepo: true, files, truncated: false })
      : reply({ files: [], truncated: false }),
  );
  render(ProjectFiles, { sessionId: 's.jsonl', active: true });
  await fireEvent.click(screen.getByRole('button', { name: 'Changes' }));
  await screen.findAllByRole('button', { name: /^a\.js/ });
}

it('shows staged and unstaged changes apart, and marks what this session edited', async () => {
  await openChanges([
    { path: 'a.js', kind: 'new', staged: 'new', unstaged: 'modified', editedHere: true },
    { path: 'b.js', kind: 'deleted', staged: 'deleted' },
    { path: 'c.js', kind: 'conflict', unstaged: 'conflict' },
  ]);
  expect(changedRows()).toEqual([
    ['Staged 2', 'a.jsEdited in this session New', 'b.js Deleted'],
    ['Not staged 2', 'a.jsEdited in this session Modified', 'c.js Conflict'],
  ]);
  expect(document.querySelector('.project-files-legend')).not.toBeNull();
});

it('shows one list for a machine that does not tell staged from unstaged', async () => {
  await openChanges([{ path: 'a.js', kind: 'modified' }]);
  expect(changedRows()).toEqual([[undefined, 'a.js Modified']]);
  expect(document.querySelector('.project-files-legend')).toBeNull();
});
