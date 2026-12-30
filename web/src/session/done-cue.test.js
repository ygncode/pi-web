import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PUSH_WAIT_MS, setupDoneCue } from './done-cue.js';

const SESSION = { sessionId: 's.jsonl', machineId: 'pirc' };

function setup({ subscribed = true, looks = true } = {}) {
  const worker = Object.assign(new EventTarget(), {
    controller: { postMessage: vi.fn() },
    getRegistration: async () => ({
      pushManager: { getSubscription: async () => (subscribed ? {} : null) },
    }),
  });
  const windowImpl = Object.assign(new EventTarget(), {
    navigator: { serviceWorker: worker },
    location: { pathname: '/m/pirc/session', search: '?id=s.jsonl&leafId=x' },
    setTimeout: (...args) => setTimeout(...args),
    clearTimeout: (id) => clearTimeout(id),
  });
  const user = { looks, unavailable: null };
  const documentImpl = Object.assign(new EventTarget(), {
    hasFocus: () => user.looks,
    querySelector: () => user.unavailable,
  });
  Object.defineProperty(documentImpl, 'visibilityState', {
    get: () => (user.looks ? 'visible' : 'hidden'),
  });
  const announce = vi.fn(() => true);
  const cue = setupDoneCue({ windowImpl, documentImpl, ...SESSION, announce });
  function push(data = {}) {
    const port = { postMessage: vi.fn() };
    const event = new Event('message');
    event.data = { type: 'pi-session-done', ...SESSION, answerBy: Date.now() + 500, ...data };
    event.ports = [port];
    worker.dispatchEvent(event);
    return port.postMessage.mock.calls[0]?.[0];
  }
  const seen = worker.controller.postMessage;
  return { cue, announce, push, user, windowImpl, documentImpl, seen };
}

describe('setupDoneCue', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it('answers for its own session on its own machine only', () => {
    const { push } = setup();
    expect(push()).toEqual({ shown: true, looking: true, announced: false });
    expect(push({ machineId: '' })).toBeUndefined();
    expect(push({ sessionId: 'other.jsonl' })).toBeUndefined();
  });

  it.each([
    ['hidden', ({ user }) => (user.looks = false), true],
    ['not in front', ({ documentImpl }) => (documentImpl.hasFocus = () => false), true],
    [
      'on its way to another session',
      ({ windowImpl }) => (windowImpl.location.search = '?id=t'),
      false,
    ],
    [
      'on its way to another machine',
      ({ windowImpl }) => (windowImpl.location.pathname = '/session'),
      false,
    ],
    ['behind the notice of an offline machine', ({ user }) => (user.unavailable = {}), false],
  ])('is not looked at while %s', (_, change, shown) => {
    const page = setup();
    change(page);
    expect(page.push()).toMatchObject({ shown, looking: false });
  });

  it('plays the sound at once while the user looks, in either order', async () => {
    const first = setup();
    await first.cue.runDone();
    first.push();
    expect(first.announce).toHaveBeenCalledOnce();
    const second = setup();
    second.push();
    await second.cue.runDone();
    await vi.advanceTimersByTimeAsync(PUSH_WAIT_MS);
    expect(second.announce).toHaveBeenCalledOnce();
  });

  it('leaves the run to the notification while the user looks elsewhere, in either order', async () => {
    const first = setup();
    first.user.looks = false;
    await first.cue.runDone();
    first.push();
    const second = setup();
    second.user.looks = false;
    second.push();
    await vi.advanceTimersByTimeAsync(60_000); // a hidden page polls rarely
    await second.cue.runDone();
    await vi.advanceTimersByTimeAsync(PUSH_WAIT_MS);
    expect(first.announce).not.toHaveBeenCalled();
    expect(second.announce).not.toHaveBeenCalled();
  });

  it('stays quiet when a frozen page wakes up after its notification', async () => {
    const page = setup();
    page.push({ answerBy: Date.now() - 60_000 });
    await page.cue.runDone();
    expect(page.announce).not.toHaveBeenCalled();
  });

  it('announces a run that ends right after one that was notified', async () => {
    const page = setup();
    page.user.looks = false;
    page.push();
    page.user.looks = true;
    await page.cue.runDone(); // the page took both runs for one
    expect(page.announce).not.toHaveBeenCalled();
    page.push();
    expect(page.announce).toHaveBeenCalledOnce();
  });

  it('announces itself when no push comes', async () => {
    const page = setup();
    page.user.looks = false;
    await page.cue.runDone();
    expect(page.announce).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(PUSH_WAIT_MS);
    expect(page.announce).toHaveBeenCalledOnce();
    expect(page.push().announced).toBe(true);
  });

  it('does not wait on a device without notifications', async () => {
    const page = setup({ subscribed: false });
    page.user.looks = false;
    await page.cue.runDone();
    expect(page.announce).toHaveBeenCalledOnce();
  });

  it('makes no sound beside the notification of a scheduled run', async () => {
    const page = setup();
    page.push({ alwaysShown: true });
    await page.cue.runDone();
    expect(page.announce).not.toHaveBeenCalled();
  });

  it('announces the next run after one that was notified', async () => {
    const page = setup();
    page.user.looks = false;
    page.push();
    await page.cue.runDone();
    page.user.looks = true;
    page.cue.runStarted();
    await page.cue.runDone();
    expect(page.announce).toHaveBeenCalledOnce();
  });

  it('lets the push sound when the page could not', async () => {
    const page = setup();
    page.announce.mockResolvedValue(false);
    await page.cue.runDone();
    expect(page.push().announced).toBe(false);
  });

  it('is silent when its page goes away while it looks for a subscription', async () => {
    for (const subscribed of [true, false]) {
      const page = setup({ subscribed, looks: false });
      const done = page.cue.runDone();
      page.cue.dispose();
      await done;
      await vi.advanceTimersByTimeAsync(PUSH_WAIT_MS);
      expect(page.announce).not.toHaveBeenCalled();
    }
  });

  it('is silent once its page is gone', async () => {
    const page = setup();
    page.user.looks = false;
    await page.cue.runDone();
    page.cue.dispose();
    await vi.advanceTimersByTimeAsync(PUSH_WAIT_MS);
    expect(page.announce).not.toHaveBeenCalled();
    expect(page.push()).toBeUndefined();
  });

  it('says when the user looks at the session, so that it is not counted any more', () => {
    expect(setup().seen).toHaveBeenCalledExactlyOnceWith({ type: 'pi-session-seen', ...SESSION });
    const { cue, user, windowImpl, documentImpl, seen } = setup({ looks: false });
    documentImpl.dispatchEvent(new Event('visibilitychange'));
    expect(seen).not.toHaveBeenCalled();
    user.looks = true;
    windowImpl.dispatchEvent(new Event('focus'));
    expect(seen).toHaveBeenCalledTimes(1);
    documentImpl.dispatchEvent(new Event('visibilitychange'));
    expect(seen).toHaveBeenCalledTimes(2);
    cue.dispose();
    documentImpl.dispatchEvent(new Event('visibilitychange'));
    windowImpl.dispatchEvent(new Event('focus'));
    expect(seen).toHaveBeenCalledTimes(2);
  });
});
