import { afterEach, describe, expect, it, vi } from 'vitest';
import { navigateInitially, startSessionPageRuntime } from './session-page-runtime.js';
import { SessionDataModel } from '../data/session-data.svelte.js';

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
