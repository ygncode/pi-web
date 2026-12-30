import { afterEach, describe, expect, it, vi } from 'vitest';
import { navigateInitially, startSessionPageRuntime } from './session-page-runtime.js';
import { SessionDataModel } from '../data/session-data.svelte.js';
import { newestLeaf } from '../../routes/session-page-data.js';
import { loadRest } from './load-rest.js';

const all = ['m0', 'm1', 'm2', 'm3', 'm4', 'm5'].map((id, index, ids) => ({
  type: 'message',
  id,
  parentId: index ? ids[index - 1] : null,
  message: { role: 'user', content: [{ type: 'text', text: id }] },
}));
// A side branch off m1 that ends before the loaded tail.
const side = {
  type: 'message',
  id: 'side',
  parentId: 'm1',
  message: { role: 'user', content: [{ type: 'text', text: 'side' }] },
};
const file = [all[0], all[1], side, ...all.slice(2)];
const outline = file.map((entry) => ({ ...entry, stub: true }));

function cutModel(search = '') {
  return SessionDataModel.fromPayload(
    { header: {}, entries: file.slice(5), outline, total: 7, from: 5, leafId: 'm5' },
    new URLSearchParams(search),
  );
}

function run(model, fetchImpl, isDisposed) {
  const calls = [];
  const navigateTo = vi.fn((leaf, mode, target) => {
    calls.push({ leaf, mode, target, loaded: model.entries.map((entry) => entry.id) });
    model.navigateTo(leaf, target || leaf);
  });
  const done = navigateInitially({
    model,
    sessionId: 's.jsonl',
    machineId: '',
    navigateTo,
    fetchImpl,
    isDisposed,
  });
  return { calls, navigateTo, done };
}

const respond = (entries, status = 200) =>
  vi.fn(async () => new Response(JSON.stringify({ entries }), { status }));

describe('navigateInitially', () => {
  it('navigates at once when the leaf path is loaded', () => {
    const model = new SessionDataModel({ header: {}, entries: file, leafId: 'm5' });
    const fetchImpl = vi.fn();
    const { navigateTo } = run(model, fetchImpl);
    expect(fetchImpl).not.toHaveBeenCalled();
    expect(navigateTo).toHaveBeenCalledExactlyOnceWith('m5', 'bottom', null);
  });

  it('a cut session opened without a deep link loads nothing extra', () => {
    const fetchImpl = vi.fn();
    const { navigateTo } = run(cutModel(), fetchImpl);
    expect(fetchImpl).not.toHaveBeenCalled();
    expect(navigateTo).toHaveBeenCalledExactlyOnceWith('m5', 'bottom', null);
  });

  it('a deep link into the loaded tail loads nothing extra', () => {
    const fetchImpl = vi.fn();
    const { navigateTo } = run(cutModel('?leafId=m5&targetId=m4'), fetchImpl);
    expect(fetchImpl).not.toHaveBeenCalled();
    expect(navigateTo).toHaveBeenCalledExactlyOnceWith('m5', 'target', 'm4');
  });

  it('loads the range a ?targetId deep link points into, then navigates', async () => {
    const model = cutModel('?leafId=m5&targetId=m2');
    const fetchImpl = respond(file.slice(0, 5));
    const { calls, done } = run(model, fetchImpl);

    expect(fetchImpl).toHaveBeenCalledExactlyOnceWith(
      '/api/session?id=s.jsonl&from=0&count=5&images=later',
    );
    expect(calls).toEqual([]);
    await done;

    expect(calls).toEqual([
      { leaf: 'm5', mode: 'target', target: 'm2', loaded: file.map((entry) => entry.id) },
    ]);
    expect(model.activePath.map((entry) => entry.id)).toEqual(['m0', 'm1', 'm2', 'm3', 'm4', 'm5']);
  });

  it('opens a ?leafId on an unloaded branch on that branch', async () => {
    const model = cutModel('?leafId=side');
    expect(model.activePath).toEqual([]);
    const fetchImpl = respond(file.slice(0, 5));
    const { calls, done } = run(model, fetchImpl);
    await done;

    expect(fetchImpl).toHaveBeenCalledWith('/api/session?id=s.jsonl&from=0&count=5&images=later');
    expect(calls.map(({ leaf, mode, target }) => [leaf, mode, target])).toEqual([
      ['side', 'bottom', null],
    ]);
    expect(model.leafId).toBe('side');
    expect(model.activePath.map((entry) => entry.id)).toEqual(['m0', 'm1', 'side']);
  });

  it('falls back to the loaded tail when the load fails', async () => {
    const model = cutModel('?leafId=side');
    const { navigateTo, done } = run(model, respond([], 500));
    await done;
    expect(navigateTo).toHaveBeenCalledExactlyOnceWith('m5', 'bottom');
    expect(model.activePath.map((entry) => entry.id)).toEqual(['m4', 'm5']);
  });

  it('does not navigate once the page is gone', async () => {
    const model = cutModel('?leafId=side');
    const { navigateTo, done } = run(model, respond(file.slice(0, 5)), () => true);
    await done;
    expect(navigateTo).not.toHaveBeenCalled();
  });
});

// Opening a long session in parts must end like opening it with the whole tail and the
// outline at once, whatever the link points to.
describe('opening in parts', () => {
  const TAIL = 15;
  const OPENING = 4;

  function seededRandom(seed) {
    let state = seed;
    return (below) => {
      state = (state * 48271) % 2147483647;
      return state % below;
    };
  }

  function branchedFile(random) {
    const list = [];
    for (let i = 0; i < 30; i += 1) {
      const kind = random(12);
      const type = kind === 0 ? 'label' : kind === 1 ? 'session_info' : 'message';
      const isRoot = i === 0 || random(25) === 0;
      const parent = random(4) ? i - 1 : random(i || 1);
      list.push({
        type,
        id: `e${i}`,
        parentId: isRoot ? null : `e${parent}`,
        timestamp: new Date(1_767_225_600_000 + i * 1000).toISOString(),
        ...(type === 'label' && { targetId: `e${parent}`, label: `l${i}` }),
        ...(type === 'message' && {
          message: {
            role: i % 2 ? 'assistant' : 'user',
            content: [{ type: 'text', text: `${i}` }],
          },
        }),
      });
    }
    return list;
  }

  // As openingResponse() and precedingRootedEntry() in internal/server/handlers.go.
  function serve(list) {
    const reply = (from, to) => {
      const before = list.slice(0, from).filter(({ type }) => type !== 'label');
      const precedingId = before.some(({ parentId }) => !parentId) ? before.at(-1).id : '';
      return { entries: list.slice(from, to), from, total: list.length, hash: 'h', precedingId };
    };
    const stubs = list.map((entry) => ({ ...entry, stub: true }));
    const tailFrom = list.length - TAIL;
    return {
      atOnce: { ...reply(tailFrom), outline: stubs },
      opening: { ...reply(list.length - OPENING), tailFrom },
      fetchImpl: async (url) => {
        const query = new URL(url, 'http://x').searchParams;
        if (query.get('outline') === 'only') return Response.json({ outline: stubs });
        const from = Number(query.get('from'));
        return Response.json(reply(from, from + Number(query.get('count'))));
      },
    };
  }

  async function open(payload, fetchImpl, search, leafId) {
    const model = SessionDataModel.fromPayload(
      { header: {}, ...payload, leafId },
      new URLSearchParams(search),
    );
    const navigations = [];
    const page = { model, sessionId: 's', machineId: '', fetchImpl, isDisposed: () => false };
    await navigateInitially({
      ...page,
      navigateTo: (leaf, mode, target) => {
        navigations.push([leaf, mode, target]);
        model.navigateTo(leaf, target || leaf);
      },
    });
    await loadRest(page);
    return {
      navigations,
      shown: model.activePath.map(({ id }) => id),
      leaf: model.currentLeafId,
      target: model.currentTargetId,
      from: model.from,
      outline: model.filteredNodes.map(({ node, indent }) => `${node.entry.id} ${indent}`),
      labels: [...model.labelMap],
    };
  }

  it('shows the same for every link into branched sessions', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout'] });
    const random = seededRandom(7);
    for (let round = 0; round < 120; round += 1) {
      const list = branchedFile(random);
      const { atOnce, opening, fetchImpl } = serve(list);
      const newest = newestLeaf(list);
      const anyId = () => `e${list.length - 1 - random(random(2) ? OPENING : list.length)}`;
      for (const search of [
        '',
        `?leafId=${anyId()}`,
        `?targetId=${anyId()}`,
        `?leafId=${newest}&targetId=${anyId()}`,
        `?leafId=${anyId()}&targetId=${anyId()}`,
      ]) {
        const both = Promise.all([
          open(atOnce, fetchImpl, search, newest),
          open(opening, fetchImpl, search, newest),
        ]);
        await vi.advanceTimersByTimeAsync(100);
        const [want, got] = await both;
        expect(got, `round ${round} ${search}\n${JSON.stringify(list)}`).toEqual(want);
      }
    }
    vi.useRealTimers();
  });
});

// Both machines have the session s.jsonl. The page belongs to "mini".
describe('startSessionPageRuntime after the address moved to another machine', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
    document.body.innerHTML = '';
    window.history.replaceState({}, '', '/');
  });

  function preparePage({ search = '', answerSettings }) {
    window.history.replaceState({}, '', '/m/mini/session?id=s.jsonl');
    window.scrollTo = vi.fn();
    const requests = [];
    vi.stubGlobal('fetch', async (url) => {
      requests.push(String(url));
      if (String(url).includes('/api/settings')) return answerSettings();
      return Response.json({ entries: file.slice(0, 5) });
    });
    const model = cutModel(search);
    const navigateTo = vi.fn();
    const start = () =>
      startSessionPageRuntime({
        sessionId: 's.jsonl',
        machineId: 'mini',
        applyLazyHighlighting: vi.fn(),
        runtime: { model, navigateTo, contentRuntime: {} },
      });
    return { requests, start };
  }

  it('loads a deep link from its own machine', async () => {
    const { requests, start } = preparePage({
      search: '?leafId=side',
      answerSettings: () => Response.json({ settings: {} }),
    });
    window.history.pushState({}, '', '/m/pirc/session?id=s.jsonl');
    start()();
    expect(requests).toContain('/m/mini/api/session?id=s.jsonl&from=0&count=5&images=later');
  });

  it('does not apply late settings to the next page', async () => {
    let answer;
    const settings = new Promise((resolve) => (answer = resolve));
    const { start } = preparePage({
      answerSettings: async () => {
        await settings;
        return Response.json({ settings: { 'pi-web:v1:thinking-expanded': 'false' } });
      },
    });
    start()();
    window.history.pushState({}, '', '/m/pirc/session?id=s.jsonl');
    document.body.innerHTML = '<div id="messages"></div>';
    const touched = vi.spyOn(document, 'querySelectorAll');
    answer();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(touched).not.toHaveBeenCalled();
    touched.mockRestore();
  });
});
