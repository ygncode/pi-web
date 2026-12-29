import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/svelte';
import DiffModal from './DiffModal.svelte';

// The renderer draws in shadow DOM; the comment boxes come from its callbacks.
const { views, diffs } = vi.hoisted(() => ({ views: [], diffs: [] }));
vi.mock('@pierre/diffs', () => ({
  parsePatchFiles: () => [{ files: [...diffs] }],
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
  hunks: [{ additionLines: 1, deletionLines: 0, hunkSpecs: '@@ -1 +1 @@' }],
  additionLines: [line],
  deletionLines: [],
});
let requests;
let answerDiff;

beforeEach(() => {
  views.length = 0;
  localStorage.clear();
  diffs.splice(0, Infinity, diffOf('a.js'));
  requests = [];
  answerDiff = () => Response.json({ isRepo: true, diff: 'x' });
  vi.spyOn(console, 'info').mockImplementation(() => {});
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url, { method = 'GET' } = {}) => {
      requests.push(`${method} ${url}`);
      if (url.includes('/api/git/diff')) return answerDiff();
      if (method === 'POST') return Response.json({ comment: { ...saved, id: 'c2' } });
      return Response.json(method === 'GET' ? { comments: [saved] } : {});
    }),
  );
  window.history.replaceState({}, '', '/m/mini/session?id=s.jsonl');
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  window.history.replaceState({}, '', '/');
});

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
    getByRole('button', { name: 'Seen, next file' }).click();
    await vi.waitFor(() => expect(shown()).toEqual(['b.js']));
    getByRole('button', { name: 'Seen, next file' }).click();
    await vi.waitFor(() => expect(shown()).toEqual(['a.test.js']));
    expect(getByText('2 of 3 seen')).toBeTruthy();
  });

  it('starts at the first file that is not seen, or that changed since', async () => {
    const first = await open();
    first.getByRole('button', { name: 'Seen, next file' }).click();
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
    const { getByRole, getAllByRole } = await open();
    expect(getAllByRole('button', { name: 'Seen: a.js' })).toHaveLength(1);
    getByRole('button', { name: 'All in one' }).click();
    expect(views[0].items.map((item) => item.fileDiff.type)).toEqual(['new']);
  });

  it('keeps an unsaved comment while another file is shown', async () => {
    const { getByTitle } = await open();
    const [view] = views;
    view.options.onGutterUtilityClick({ start: 1, end: 1 }, { item: { id: 'a.js' } });
    const composer = () =>
      view.options
        .renderAnnotation(view.items[0].annotations.find(({ metadata }) => metadata.__draft))
        .querySelector('textarea');
    const textarea = composer();
    textarea.value = 'half a thought';
    textarea.dispatchEvent(new Event('input'));

    getByTitle('b.js').click();
    await vi.waitFor(() => expect(shown()).toEqual(['b.js']));
    getByTitle('a.js').click();
    await vi.waitFor(() => expect(shown()).toEqual(['a.js']));
    expect(composer().value).toBe('half a thought');
  });

  it('shows every file in one page on request, and remembers that', async () => {
    const first = await open();
    first.getByRole('button', { name: 'All in one' }).click();
    expect(shown()).toEqual(['a.test.js', 'b.js', 'a.js']);
    expect(views[0].options.disableFileHeader).toBe(false);
    first.unmount();

    views.length = 0;
    await open();
    expect(shown()).toHaveLength(3);
  });
});
