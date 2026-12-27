import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/svelte';
import DiffModal from './DiffModal.svelte';

// The renderer draws in shadow DOM; the comment boxes come from its callbacks.
const { views } = vi.hoisted(() => ({ views: [] }));
vi.mock('@pierre/diffs', () => ({
  parsePatchFiles: () => [{ files: [{ name: 'a.js' }] }],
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
    setOptions() {}
    render() {}
    cleanUp() {}
  },
}));

const saved = { id: 'c1', file: 'a.js', startLine: 1, endLine: 1, side: 'new', body: 'saved' };
let requests;
let answerDiff;

beforeEach(() => {
  views.length = 0;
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
