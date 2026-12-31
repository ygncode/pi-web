import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRedrawAfterPress } from './redraw-after-press.js';

describe('createRedrawAfterPress', () => {
  let list, redrawAfterPress, draw;
  // jsdom has no PointerEvent.
  const fire = (target, type, init) =>
    target.dispatchEvent(new MouseEvent(type, { bubbles: true, ...init }));
  beforeEach(() => {
    vi.useFakeTimers();
    list = document.createElement('div');
    document.body.append(list);
    redrawAfterPress = createRedrawAfterPress(list);
    draw = vi.fn();
  });
  afterEach(() => {
    redrawAfterPress.dispose();
    list.remove();
    vi.useRealTimers();
  });

  it('draws at once when nothing is pressed', () => {
    redrawAfterPress.redraw(draw);
    expect(draw).toHaveBeenCalledOnce();
  });

  it('draws after the click, and only the last one', () => {
    const older = vi.fn();
    fire(list, 'pointerdown');
    redrawAfterPress.redraw(older);
    redrawAfterPress.redraw(draw);
    fire(list, 'pointerup');
    expect(draw).not.toHaveBeenCalled();
    fire(list, 'click');
    expect(draw).toHaveBeenCalledOnce();
    expect(older).not.toHaveBeenCalled();
    vi.runAllTimers();
    expect(draw).toHaveBeenCalledOnce();
  });

  it('draws when the press ends without a click', () => {
    fire(list, 'pointerdown');
    redrawAfterPress.redraw(draw);
    fire(document, 'pointerup');
    vi.runAllTimers();
    expect(draw).toHaveBeenCalledOnce();
  });

  it('draws when the press becomes a scroll', () => {
    fire(list, 'pointerdown');
    redrawAfterPress.redraw(draw);
    fire(document, 'pointercancel');
    expect(draw).toHaveBeenCalledOnce();
  });

  it.each([
    ['another button', { button: 2 }],
    ['ctrl, the menu on a Mac', { ctrlKey: true }],
  ])('does not wait for a press with %s', (_, init) => {
    fire(list, 'pointerdown', init);
    redrawAfterPress.redraw(draw);
    expect(draw).toHaveBeenCalledOnce();
  });

  it.each([
    ['a menu opens', () => fire(list, 'contextmenu')],
    ['the window loses the focus', () => window.dispatchEvent(new Event('blur'))],
  ])('draws when %s during a press', (_, happen) => {
    fire(list, 'pointerdown');
    redrawAfterPress.redraw(draw);
    happen();
    expect(draw).toHaveBeenCalledOnce();
  });

  it('does not end a new press with the timer of an older release', () => {
    fire(list, 'pointerdown');
    fire(document, 'pointerup');
    fire(document, 'pointerup'); // a second finger
    fire(list, 'pointerdown');
    redrawAfterPress.redraw(draw);
    vi.runAllTimers();
    expect(draw).not.toHaveBeenCalled();
    fire(list, 'click');
    expect(draw).toHaveBeenCalledOnce();
  });

  it('draws nothing after dispose', () => {
    fire(list, 'pointerdown');
    redrawAfterPress.redraw(draw);
    redrawAfterPress.dispose();
    fire(document, 'pointerup');
    vi.runAllTimers();
    expect(draw).not.toHaveBeenCalled();
  });
});
