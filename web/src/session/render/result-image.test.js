import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { resetSessionRuntimeContext, setSessionRuntime } from '../session-runtime-context.js';
import { resultImage } from './result-image.js';

describe('resultImage', () => {
  let observers;
  beforeEach(() => {
    observers = [];
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback) {
          this.callback = callback;
          this.observe = vi.fn();
          this.disconnect = vi.fn();
          observers.push(this);
        }
      },
    );
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    resetSessionRuntimeContext();
  });

  const omitted = { omitted: true, width: 640, height: 480, mimeType: 'image/png' };
  const seen = () => observers[0].callback([{ isIntersecting: true }]);

  it('shows a picture it has at once', () => {
    const loadImages = vi.fn();
    setSessionRuntime({ loadImages });
    const node = document.createElement('img');
    resultImage(node, { image: { mimeType: 'image/png', data: 'AAAA' }, entryId: 'r' });
    expect(node.getAttribute('src')).toBe('data:image/png;base64,AAAA');
    expect(observers[0].observe).not.toHaveBeenCalled();
  });

  it('keeps the room of a picture, and loads it only near the screen', () => {
    const loadImages = vi.fn(async () => {});
    setSessionRuntime({ loadImages });
    const node = document.createElement('img');
    const action = resultImage(node, { image: omitted, entryId: 'r' });
    expect(decodeURIComponent(node.src)).toContain('width="640" height="480"');
    observers[0].callback([{ isIntersecting: false }]);
    expect(loadImages).not.toHaveBeenCalled();
    seen();
    seen();
    expect(loadImages).toHaveBeenCalledExactlyOnceWith('r');
    action.update({ image: { mimeType: 'image/png', data: 'BBBB' }, entryId: 'r' });
    expect(node.getAttribute('src')).toBe('data:image/png;base64,BBBB');
  });

  it('says that it failed, and a click tries again without zooming', async () => {
    const loadImages = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue();
    setSessionRuntime({ loadImages });
    const node = document.createElement('img');
    const zoom = vi.fn();
    const parent = document.createElement('div');
    parent.addEventListener('click', zoom);
    parent.append(node);
    resultImage(node, { image: omitted, entryId: 'r' });
    seen();
    await vi.waitFor(() => expect(node.alt).toContain('offline'));
    expect(node.hasAttribute('src')).toBe(false);
    node.click();
    expect(loadImages).toHaveBeenCalledTimes(2);
    expect(zoom).not.toHaveBeenCalled();
  });
});
