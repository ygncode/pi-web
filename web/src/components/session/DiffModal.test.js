import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render } from '@testing-library/svelte';
import DiffModal from './DiffModal.svelte';

// The renderer draws in shadow DOM; the comment boxes come from its callbacks.
const { views, diffs } = vi.hoisted(() => ({ views: [], diffs: [] }));
vi.mock('@pierre/diffs', () => ({
  parsePatchFiles: () => [{ files: [...diffs] }],
  registerCustomTheme: () => {},
  FileDiff: class {},
  CodeView: class {
    constructor(options) {
      this.options = options;
      views.push(this);
    }
    setup() {}
    setItems(items) {
      this.items = items;
    }
    updateItem(item) {
      this.items = [item];
    }
    setOptions(options) {
      this.options = options;
    }
    scrollTo() {}
    clearSelectedLines() {}
    render() {}
    cleanUp() {}
  },
}));

const saved = { id: 'c1', file: 'a.js', startLine: 1, endLine: 1, side: 'new', body: 'saved' };
const diffOf = (name, line = name) => ({
  name,
  type: 'change',
  hunks: [
    {
      additionLines: 1,
      deletionLines: 0,
      hunkSpecs: '@@ -0,0 +1 @@',
      additionStart: 1,
      additionCount: 1,
      additionLineIndex: 0,
      deletionStart: 0,
      deletionCount: 0,
      deletionLineIndex: 0,
      hunkContent: [
        { type: 'change', deletions: 0, additions: 1, deletionLineIndex: 0, additionLineIndex: 0 },
      ],
    },
  ],
  additionLines: [line],
  deletionLines: [],
});
let requests;
let answerDiff;
let answerSave;
let savedComments;

beforeEach(() => {
  views.length = 0;
  localStorage.clear();
  sessionStorage.clear();
  diffs.splice(0, Infinity, diffOf('a.js'));
  requests = [];
  answerDiff = () => Response.json({ isRepo: true, diff: 'x' });
  answerSave = () => Response.json({ comment: { ...saved, id: 'c2' } });
  savedComments = [saved];
  vi.spyOn(console, 'info').mockImplementation(() => {});
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url, { method = 'GET' } = {}) => {
      requests.push(`${method} ${url}`);
      if (url.includes('/api/git/diff')) return answerDiff();
      if (url.includes('/api/diff/explain')) {
        return Response.json({ text: 'A separate explanation.', model: 'test/explain' });
      }
      if (method === 'POST') return answerSave();
      return Response.json(method === 'GET' ? { comments: savedComments } : {});
    }),
  );
  window.history.replaceState({}, '', '/m/mini/session?id=s.jsonl');
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  window.history.replaceState({}, '', '/');
});

// An entry of the ⋯ menu.
async function choose({ getByRole, findByRole }, name) {
  await fireEvent.click(getByRole('button', { name: 'More' }));
  await fireEvent.click(
    await findByRole(/All files/.test(name) ? 'menuitemcheckbox' : 'menuitem', { name }),
  );
}

const moveToOtherMachine = () => window.history.pushState({}, '', '/m/pirc/session?id=s.jsonl');
const clickIn = (box, label) =>
  [...box.querySelectorAll('button')].find((button) => button.textContent === label).click();

// Both machines have the session s.jsonl.
describe('DiffModal after the address moved to another machine', () => {
  it('saves and deletes comments on its own machine', async () => {
    render(DiffModal, { props: { open: true, sessionId: 's.jsonl' } });
    await vi.waitFor(() => expect(views[0]?.items).toHaveLength(1));
    const [view] = views;
    moveToOtherMachine();
    requests.length = 0;

    view.options.onGutterUtilityClick({ start: 2, end: 2 }, { item: { id: 'a.js' } });
    const draft = view.items[0].annotations.find(({ metadata }) => metadata.__draft);
    const composer = view.options.renderAnnotation(draft);
    composer.querySelector('textarea').value = 'new comment';
    clickIn(composer, 'Save');
    clickIn(view.options.renderAnnotation({ metadata: saved }), 'Delete');

    expect(requests).toEqual([
      'POST /m/mini/api/diff/reviews?session=s.jsonl',
      'DELETE /m/mini/api/diff/reviews?session=s.jsonl&id=c1',
    ]);
  });

  it('loads the comments from the machine of the diff', async () => {
    let answer;
    answerDiff = () => new Promise((resolve) => (answer = resolve));
    render(DiffModal, { props: { open: true, sessionId: 's.jsonl' } });
    await vi.waitFor(() => expect(answer).toBeTypeOf('function'));
    moveToOtherMachine();
    answer(Response.json({ isRepo: true, diff: 'x' }));
    await vi.waitFor(() => expect(views).toHaveLength(1));
    expect(requests).toEqual([
      'GET /m/mini/api/git/diff?id=s.jsonl',
      'GET /m/mini/api/diff/reviews?session=s.jsonl',
      // The unchanged lines of the open file, also from there.
      'GET /m/mini/api/git/diff?id=s.jsonl&file=a.js',
    ]);
  });

  it('builds nothing when the diff arrives after the page is gone', async () => {
    let answer;
    answerDiff = () => new Promise((resolve) => (answer = resolve));
    const { unmount } = render(DiffModal, { props: { open: true, sessionId: 's.jsonl' } });
    await vi.waitFor(() => expect(answer).toBeTypeOf('function'));
    unmount();
    answer(Response.json({ isRepo: true, diff: 'x' }));
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(views).toHaveLength(0);
    expect(requests).toHaveLength(1);
  });
});

describe('DiffModal one file at a time', () => {
  const shown = () => views[0].items.map((item) => item.id);
  const open = async () => {
    const result = render(DiffModal, { props: { open: true, sessionId: 's.jsonl' } });
    await vi.waitFor(() => expect(views[0]?.items).toBeTruthy());
    return result;
  };

  beforeEach(() => {
    diffs.splice(0, Infinity, diffOf('a.test.js'), diffOf('b.js'), diffOf('a.js'));
  });

  it('goes through the files in order and marks them as seen', async () => {
    const { getByRole, getByText } = await open();
    expect(shown()).toEqual(['a.js']);
    getByRole('button', { name: 'Next file' }).click();
    await vi.waitFor(() => expect(shown()).toEqual(['b.js']));
    getByRole('button', { name: 'Next file' }).click();
    await vi.waitFor(() => expect(shown()).toEqual(['a.test.js']));
    expect(getByText('2 of 3 seen')).toBeTruthy();
  });

  it('starts at the first file that is not seen, or that changed since', async () => {
    const first = await open();
    first.getByRole('button', { name: 'Next file' }).click();
    await vi.waitFor(() => expect(shown()).toEqual(['b.js']));
    first.unmount();

    views.length = 0;
    const second = await open();
    expect(shown()).toEqual(['b.js']);
    second.unmount();

    views.length = 0;
    diffs[2] = diffOf('a.js', 'pi changed it again');
    await open();
    expect(shown()).toEqual(['a.js']);
  });

  it('lists a file once that git no longer tracks but that is still there', async () => {
    diffs.splice(
      0,
      Infinity,
      { ...diffOf('a.js'), type: 'deleted' },
      { ...diffOf('a.js'), type: 'new' },
    );
    const result = await open();
    const { getAllByRole } = result;
    expect(getAllByRole('button', { name: 'Seen: a.js' })).toHaveLength(1);
    await choose(result, 'All files in one page');
    expect(views[0].items.map((item) => item.fileDiff.type)).toEqual(['new']);
  });

  function startDraft(path, line) {
    views[0].options.onGutterUtilityClick({ start: line, end: line }, { item: { id: path } });
  }

  function draftBox() {
    const [view] = views;
    const annotation = view.items[0].annotations.find(({ metadata }) => metadata.__draft);
    expect(annotation).toBeDefined();
    return view.options.renderAnnotation(annotation);
  }

  function typeDraft(text) {
    const box = draftBox();
    const textarea = box.querySelector('textarea');
    textarea.value = text;
    textarea.dispatchEvent(new Event('input'));
    return box;
  }

  it('keeps drafts in two files, and blocks submission until both are resolved', async () => {
    const { getByTitle, getByRole, queryByRole, container } = await open();
    expect(getByRole('button', { name: 'Send 1 comment' })).toBeTruthy();
    startDraft('a.js', 1);
    typeDraft('first thought');

    getByTitle('b.js').click();
    await vi.waitFor(() => expect(shown()).toEqual(['b.js']));
    startDraft('b.js', 2);
    typeDraft('second thought');

    await vi.waitFor(() =>
      expect(container.querySelector('.diff-finish-draft')?.textContent).toMatch(/save or cancel/i),
    );
    expect(queryByRole('button', { name: /^Send/ })).toBeNull();
    expect(getByTitle('a.js').textContent).toContain('Draft');
    expect(container.querySelector('.diff-files-open[title="b.js"]').textContent).toContain(
      'Draft',
    );

    getByTitle('a.js').click();
    await vi.waitFor(() => expect(shown()).toEqual(['a.js']));
    expect(draftBox().querySelector('textarea').value).toBe('first thought');
    clickIn(draftBox(), 'Cancel');
    getByTitle('b.js').click();
    await vi.waitFor(() => expect(shown()).toEqual(['b.js']));
    expect(draftBox().querySelector('textarea').value).toBe('second thought');
    clickIn(draftBox(), 'Cancel');
    await vi.waitFor(() => expect(getByRole('button', { name: 'Send 1 comment' })).toBeTruthy());
    expect(container.querySelector('.diff-finish-draft')).toBeNull();
  });

  it('keeps the text and original line when the gutter is used again on the same file', async () => {
    await open();
    startDraft('a.js', 1);
    typeDraft('first thought');
    startDraft('a.js', 2);
    expect(draftBox().querySelector('textarea').value).toBe('first thought');
    expect(draftBox().textContent).toContain('Line 1');
  });

  it('keeps a failed save after moving to another file, and closes after a successful retry', async () => {
    let finishSave;
    answerSave = () => new Promise((resolve) => (finishSave = resolve));
    const { getByTitle, getByRole } = await open();
    startDraft('a.js', 1);
    clickIn(typeDraft('retry me'), 'Save');
    expect(draftBox().querySelector('textarea').value).toBe('retry me');

    getByTitle('b.js').click();
    await vi.waitFor(() => expect(shown()).toEqual(['b.js']));
    finishSave(Response.json({ error: 'unavailable' }, { status: 503 }));
    getByTitle('a.js').click();
    await vi.waitFor(() => expect(shown()).toEqual(['a.js']));
    expect(draftBox().querySelector('textarea').value).toBe('retry me');
    await vi.waitFor(() => expect(draftBox().querySelector('textarea').readOnly).toBe(false));

    answerSave = () => Response.json({ comment: { ...saved, id: 'c2', body: 'retry me' } });
    clickIn(draftBox(), 'Save');
    await vi.waitFor(() => expect(getByRole('button', { name: 'Send 2 comments' })).toBeTruthy());
    expect(views[0].items[0].annotations.some(({ metadata }) => metadata.__draft)).toBe(false);
  });

  it('sends the same id when a new comment is saved again after a lost answer', async () => {
    const sent = [];
    const answer = globalThis.fetch;
    vi.stubGlobal('fetch', (url, init) => {
      if (init?.method === 'POST') sent.push(JSON.parse(init.body));
      return answer(url, init);
    });
    await open();
    const [view] = views;
    view.options.onGutterUtilityClick({ start: 2, end: 2 }, { item: { id: 'a.js' } });
    const draftBox = () =>
      view.options.renderAnnotation(
        view.items[0].annotations.find(({ metadata }) => metadata.__draft),
      );
    answerSave = () => Promise.reject(new TypeError('Failed to fetch'));
    let box = draftBox();
    box.querySelector('textarea').value = 'once';
    clickIn(box, 'Save');
    await vi.waitFor(() => expect(draftBox().textContent).toContain('Failed to save comment'));

    answerSave = () => Response.json({ comment: { ...saved, ...sent[0] } });
    box = draftBox();
    box.querySelector('textarea').value = 'once';
    clickIn(box, 'Save');
    await vi.waitFor(() => expect(sent).toHaveLength(2));
    expect(sent[0].id).toMatch(/^rc-[0-9a-f]{24}$/);
    expect(sent[1].id).toBe(sent[0].id);
  });

  it('says that a comment is being saved, not that the draft must be finished', async () => {
    let finish;
    answerSave = () => new Promise((resolve) => (finish = resolve));
    const { getByText, queryByText, findByRole } = await open();
    const [view] = views;
    view.options.onGutterUtilityClick({ start: 2, end: 2 }, { item: { id: 'a.js' } });
    const box = view.options.renderAnnotation(
      view.items[0].annotations.find(({ metadata }) => metadata.__draft),
    );
    const textarea = box.querySelector('textarea');
    textarea.value = 'new';
    textarea.dispatchEvent(new Event('input'));
    await vi.waitFor(() => expect(getByText('Save or cancel your draft first')).toBeVisible());
    clickIn(box, 'Save');
    await vi.waitFor(() => expect(getByText('Saving comment…')).toBeVisible());
    expect(queryByText('Save or cancel your draft first')).toBeNull();
    finish(Response.json({ comment: { ...saved, id: 'c2' } }));
    expect(await findByRole('button', { name: 'Send 2 comments' })).toBeVisible();
  });

  it.each([
    ['with changes', 'x', 1],
    ['when everything is committed', '', 0],
  ])('says that the comments could not be loaded, and tries again, %s', async (_, diff, count) => {
    diffs.splice(count);
    answerDiff = () => Response.json({ isRepo: true, diff });
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const answer = globalThis.fetch;
    let fails = true;
    vi.stubGlobal('fetch', (url, init) =>
      fails && url.includes('/api/diff/reviews')
        ? Promise.reject(new TypeError('Failed to fetch'))
        : answer(url, init),
    );
    const { findByRole, getByRole, queryByRole } = render(DiffModal, {
      props: { open: true, sessionId: 's.jsonl' },
    });
    expect((await findByRole('alert')).textContent).toContain('could not be loaded');
    expect(queryByRole('button', { name: /^Send/ })).toBeNull();
    fails = false;
    getByRole('button', { name: 'Try again' }).click();
    expect(await findByRole('button', { name: /^Send/ })).toBeVisible();
    expect(queryByRole('alert')).toBeNull();
  });

  it('shows the size warning when the server omits changes', async () => {
    answerDiff = () => Response.json({ isRepo: true, diff: 'x', truncated: true });
    const { getByRole } = await open();
    expect(getByRole('navigation', { name: 'Changed files' }).textContent).toMatch(/too large/i);
  });

  it('lists and deletes comments that are not on a changed file', async () => {
    savedComments = [{ ...saved, file: 'gone.js' }];
    const { getByText, getByRole, queryByRole, queryByText } = await open();
    getByText('Comments outside the changes (1)').click();
    expect(getByText('gone.js')).toBeVisible();
    getByRole('button', { name: 'Delete', exact: true }).click();
    await vi.waitFor(() => expect(queryByText('gone.js')).toBeNull());
    expect(requests).toContain('DELETE /m/mini/api/diff/reviews?session=s.jsonl&id=c1');
    expect(queryByRole('button', { name: /^Send/ })).toBeNull();
  });

  it('explains only after a button click and marks a prior explanation stale', async () => {
    const first = await open();
    const posts = () => requests.filter((request) => request.includes('/api/diff/explain'));
    expect(posts()).toEqual([]);
    await fireEvent.click(first.getByRole('button', { name: 'More' }));
    const explain = await first.findByRole('menuitem', { name: 'Explain file' });
    explain.click();
    explain.click();
    await first.findByText('A separate explanation.');
    expect(posts()).toEqual(['POST /m/mini/api/diff/explain?session=s.jsonl']);
    first.unmount();

    views.length = 0;
    diffs[2] = diffOf('a.js', 'changed since last review');
    const second = await open();
    expect(second.getByText('A separate explanation.')).toBeTruthy();
    expect(second.getByText('The diff changed since this explanation was made.')).toBeTruthy();
    expect(posts()).toHaveLength(1);
  });

  it('shows every file in one page on request, and remembers that', async () => {
    const first = await open();
    await choose(first, 'All files in one page');
    expect(shown()).toEqual(['a.js', 'b.js', 'a.test.js']);
    expect(views[0].options.disableFileHeader).toBe(false);
    first.unmount();

    views.length = 0;
    await open();
    expect(shown()).toHaveLength(3);
  });

  it.each([
    ['everything is committed', () => Response.json({ isRepo: true, diff: '' }), 'No uncommitted'],
    ['there is no repository', () => Response.json({ isRepo: false, diff: '' }), 'Not a git'],
    ['the diff cannot be loaded', () => Response.json({ error: 'x' }, { status: 500 }), ''],
  ])('keeps the comments readable, deletable and sendable when %s', async (_, answer, text) => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    diffs.length = 0;
    savedComments = [saved, { ...saved, id: 'c2', body: 'another one' }];
    answerDiff = answer;
    const message = document.createElement('textarea');
    message.id = 'pi-chat-message';
    document.body.append(message);
    const { findByRole, getByText, getAllByRole, queryByText, container } = render(DiffModal, {
      props: { open: true, sessionId: 's.jsonl' },
    });
    await findByRole('button', { name: 'Send 2 comments' });
    expect(container.querySelector('.diff-status').textContent).toContain(text);
    expect(getByText('another one')).toBeTruthy();
    getAllByRole('button', { name: 'Delete' })[1].click();
    await vi.waitFor(() => expect(queryByText('another one')).toBeNull());
    (await findByRole('button', { name: 'Send 1 comment' })).click();
    expect(message.value).toContain('saved');
    message.remove();
  });

  it('shows where a draft and comments are when their files are folded', async () => {
    diffs.splice(0, Infinity, diffOf('a.test.js'), diffOf('lib/b.js'), diffOf('a.js'));
    savedComments = [{ ...saved, file: 'a.test.js' }];
    const { getByRole, getByTitle } = await open();
    const less = () => getByRole('button', { name: /Probably less important/ });
    expect(less().querySelector('.diff-files-comments').textContent).toBe('1');
    expect(shown()).toEqual(['lib/b.js']);
    startDraft('lib/b.js', 1);
    typeDraft('a thought');
    expect(getByTitle('lib/').textContent).not.toContain('Draft');
    await fireEvent.click(getByTitle('lib/'));
    expect(getByTitle('lib/').textContent).toContain('Draft');
    expect(less().textContent).not.toContain('Draft');
  });

  it('does only what the open menu shows, and gives the focus back to its button', async () => {
    const { getByRole, findByRole, queryByRole } = await open();
    const more = getByRole('button', { name: 'More' });
    const position = () => document.querySelector('.diff-position').textContent;
    await fireEvent.click(more);
    const first = await findByRole('menuitemcheckbox', { name: 'All files in one page' });
    await vi.waitFor(() => expect(document.activeElement).toBe(first));
    const before = position();
    for (const key of ['n', 'p', 'k']) await press(key, first);
    expect(position()).toBe(before);
    expect(queryByRole('menu')).toBeTruthy();
    expect(document.activeElement).toBe(first);
    await press('j', first);
    await vi.waitFor(() => expect(shown()).toEqual(['b.js']));
    expect(queryByRole('menu')).toBeNull();
    expect(document.activeElement).toBe(more);
  });

  const press = (key, target = document.body, more = {}) =>
    fireEvent.keyDown(target, { key, ...more });

  it('goes to the next and previous file with J and K, without marking them as seen', async () => {
    const { getByText } = await open();
    await press('j');
    await vi.waitFor(() => expect(shown()).toEqual(['b.js']));
    await press('k');
    await vi.waitFor(() => expect(shown()).toEqual(['a.js']));
    expect(getByText('0 of 3 seen')).toBeTruthy();
    await press('s');
    await vi.waitFor(() => expect(getByText('1 of 3 seen')).toBeTruthy());
  });

  it('leaves the keys alone while the user types, with a command key, and after closing', async () => {
    const result = await open();
    const chat = vi.fn();
    document.addEventListener('keydown', chat);
    startDraft('a.js', 1);
    const box = draftBox();
    document.body.append(box);
    for (const key of ['j', 'n', 's']) await press(key, box.querySelector('textarea'));
    await press('j', document.body, { metaKey: true });
    await press('j', document.body, { ctrlKey: true });
    expect(shown()).toEqual(['a.js']);
    expect(result.getByText('0 of 3 seen')).toBeTruthy();
    expect(chat).toHaveBeenCalledTimes(5);

    // The chat behind the window uses the same letters.
    await press('j');
    await vi.waitFor(() => expect(shown()).toEqual(['b.js']));
    expect(chat).toHaveBeenCalledTimes(5);

    await result.rerender({ open: false });
    await press('j');
    expect(chat).toHaveBeenCalledTimes(6);
    document.removeEventListener('keydown', chat);
    box.remove();
  });
});
