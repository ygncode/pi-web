import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as api from '../../settings/previews.js';
import {
  choosePreview,
  endPreview,
  loadAgain,
  previewAvailable,
  previewOnScreen,
  previewPanel,
  refreshPreviews,
  showApp,
  stopGrabbing,
} from './preview-panel.svelte.js';

vi.mock('../../settings/previews.js');

const app = (appPort, more = {}) => ({ appPort, sessionId: '', running: true, ...more });
const reply = (...previews) => Promise.resolve({ on: true, previews });

beforeEach(async () => {
  vi.resetAllMocks();
  api.fetchPreviews.mockReturnValue(reply());
  await refreshPreviews();
  Object.assign(previewPanel, { chosen: null, path: '/', loads: 0, grabbing: [], error: null });
});

describe('preview panel', () => {
  it('is there only while previews are on, and not for another machine', async () => {
    expect(previewAvailable('')).toBe(true);
    expect(previewAvailable('pirc')).toBe(false);
    api.fetchPreviews.mockResolvedValue({ on: false, previews: [] });
    await refreshPreviews();
    expect(previewAvailable('')).toBe(false);
  });

  it('shows the chosen app, else one of this session, else any', () => {
    const list = [app(3000), app(5173, { sessionId: 's' })];
    expect(previewOnScreen({ list, chosen: 3000 }, 's').appPort).toBe(3000);
    expect(previewOnScreen({ list, chosen: null }, 's').appPort).toBe(5173);
    expect(previewOnScreen({ list, chosen: 9999 }, 'other').appPort).toBe(3000);
    expect(previewOnScreen({ list, chosen: 0 }, 's')).toBeNull();
    expect(previewOnScreen({ list: [], chosen: null }, 's')).toBeNull();
  });

  it('opens a preview only for an app that has none', async () => {
    api.openPreview.mockReturnValue(reply(app(5173)));
    await showApp(5173, { sessionId: 's', path: '/trails' });
    expect(api.openPreview).toHaveBeenCalledWith(5173, 's');
    expect(previewPanel).toMatchObject({ chosen: 5173, path: '/trails', loads: 1 });
    await showApp(5173, { path: '/map' });
    expect(api.openPreview).toHaveBeenCalledTimes(1);
    expect(previewPanel).toMatchObject({ path: '/map', loads: 2 });
  });

  it('keeps the form and the reason when an app cannot be shown', async () => {
    const error = new Error('no');
    api.openPreview.mockRejectedValue(error);
    await showApp(31415);
    expect(previewPanel).toMatchObject({ chosen: 0, error });
    choosePreview(5173);
    expect(previewPanel.error).toBeNull();
  });

  it('loads an app again when it comes back', async () => {
    api.fetchPreviews.mockReturnValue(reply(app(5173, { running: false })));
    await refreshPreviews();
    expect(previewPanel.loads).toBe(0);
    api.fetchPreviews.mockReturnValue(reply(app(5173)));
    await refreshPreviews();
    expect(previewPanel.loads).toBe(1);
    await refreshPreviews();
    expect(previewPanel.loads).toBe(1);
  });

  it('ignores a list that was asked for before a change', async () => {
    let answer;
    api.fetchPreviews.mockReturnValue(new Promise((resolve) => (answer = resolve)));
    const late = refreshPreviews();
    api.closePreview.mockReturnValue(reply());
    await endPreview(5173);
    answer({ on: true, previews: [app(5173)] });
    await late;
    expect(previewPanel.list).toEqual([]);
  });

  it('keeps the list while pi-web does not answer', async () => {
    api.fetchPreviews.mockReturnValue(reply(app(5173)));
    await refreshPreviews();
    api.fetchPreviews.mockRejectedValue(new Error('offline'));
    await refreshPreviews();
    expect(previewPanel.list).toHaveLength(1);
  });

  it('believes that an app stopped only when it is told twice', async () => {
    vi.useFakeTimers();
    const running = () => previewPanel.list[0].running;
    api.fetchPreviews.mockReturnValue(reply(app(5173)));
    await refreshPreviews();
    const stopped = () => api.fetchPreviews.mockReturnValue(reply(app(5173, { running: false })));

    stopped();
    await refreshPreviews();
    expect(running()).toBe(true);
    api.fetchPreviews.mockReturnValue(reply(app(5173)));
    await vi.advanceTimersByTimeAsync(500);
    expect(previewPanel.loads).toBe(0);

    stopped();
    await refreshPreviews();
    expect(running()).toBe(true);
    await vi.advanceTimersByTimeAsync(500);
    expect(running()).toBe(false);
    vi.useRealTimers();
  });

  it('does not let pi bring a grabbing app back', async () => {
    api.fetchPreviews.mockReturnValue(reply(app(5173)));
    await refreshPreviews();
    stopGrabbing(5173);
    await showApp(5173, { path: '/trails', byUser: false });
    expect(previewPanel).toMatchObject({ grabbing: [5173], chosen: 5173, path: '/trails' });
    await showApp(5173);
    expect(previewPanel.grabbing).toEqual([]);
  });

  it('keeps the page of a grabbing app away until the user asks for it', async () => {
    api.fetchPreviews.mockReturnValue(reply(app(5173), app(3000)));
    await refreshPreviews();
    stopGrabbing(5173);
    stopGrabbing(5173);
    choosePreview(3000);
    choosePreview(5173);
    await refreshPreviews();
    expect(previewPanel.grabbing).toEqual([5173]);

    loadAgain(5173);
    expect(previewPanel).toMatchObject({ grabbing: [], loads: 1 });
    stopGrabbing(5173);
    await showApp(5173);
    expect(previewPanel.grabbing).toEqual([]);
  });
});
