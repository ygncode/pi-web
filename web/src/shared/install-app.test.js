import { afterEach, describe, expect, it, vi } from 'vitest';
import { installApp, installWay, watchInstallOffer } from './install-app.svelte.js';

const SAFARI = 'AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1';
const IPHONE = `Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) ${SAFARI} Mobile/15E148 Safari/604.1`;
const MAC = `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) ${SAFARI} Safari/605.1.15`;
const MAC_CHROME =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36';
const ANDROID =
  'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36';

function fakeWindow(userAgent, { displayMode = 'browser', isSecureContext = true, ...rest } = {}) {
  return Object.assign(new EventTarget(), {
    isSecureContext,
    navigator: { userAgent, maxTouchPoints: 0, ...rest },
    matchMedia: (query) => ({ matches: query === `(display-mode: ${displayMode})` }),
  });
}

function offerInstall(windowImpl) {
  watchInstallOffer(windowImpl);
  const event = new Event('beforeinstallprompt', { cancelable: true });
  event.prompt = vi.fn();
  windowImpl.dispatchEvent(event);
  return event;
}

describe('installWay', () => {
  afterEach(() => void installApp());

  it.each([
    ['iPhone', fakeWindow(IPHONE), 'share-menu'],
    ['iPad', fakeWindow(MAC, { maxTouchPoints: 5 }), 'share-menu'],
    ['Safari on a Mac', fakeWindow(MAC), 'file-menu'],
    ['Chrome that offers nothing', fakeWindow(MAC_CHROME), ''],
    ['Android that offers nothing', fakeWindow(ANDROID), ''],
    ['the app on an iPhone', fakeWindow(IPHONE, { standalone: true }), ''],
    ['the app on a Mac', fakeWindow(MAC, { displayMode: 'standalone' }), ''],
    ['the app in Chrome', fakeWindow(ANDROID, { displayMode: 'window-controls-overlay' }), ''],
    ['an http address', fakeWindow(IPHONE, { isSecureContext: false }), ''],
  ])('on %s', (_, windowImpl, way) => expect(installWay(windowImpl)).toBe(way));

  it('uses the offer of the browser once, without its own bar', () => {
    const android = fakeWindow(ANDROID);
    const event = offerInstall(android);
    expect(event.defaultPrevented).toBe(true);
    expect(installWay(android)).toBe('button');
    installApp();
    expect(event.prompt).toHaveBeenCalledOnce();
    expect(installWay(android)).toBe('');
  });

  it('ends when it was installed another way', () => {
    const android = fakeWindow(ANDROID);
    offerInstall(android);
    android.dispatchEvent(new Event('appinstalled'));
    expect(installWay(android)).toBe('');
  });
});
