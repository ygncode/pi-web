import { afterEach, describe, expect, it, vi } from 'vitest';
import { resolveAppLink, watchAppLinks } from './local-links.js';

const addresses = ['http://127.0.0.1:31415', 'https://mini.example.ts.net:31415'];

describe('resolveAppLink', () => {
  it.each([
    ['http://localhost:5173', { appPort: 5173, path: '/' }],
    ['http://127.0.0.1:3000/a?b=1#c', { appPort: 3000, path: '/a?b=1#c' }],
    ['http://0.0.0.0:8000/', { appPort: 8000, path: '/' }],
    ['http://[::1]:4321/', { appPort: 4321, path: '/' }],
    ['http://localhost/x', { appPort: 80, path: '/x' }],
    ['http://localhost:31415/session?id=a.jsonl', null],
    ['https://localhost:5173/', null],
    ['http://user@localhost:5173/', null],
    ['http://example.com:5173/', null],
    ['http://localhost.example.com:5173/', null],
    ['/session?id=a.jsonl', null],
    ['javascript:alert(1)', null],
  ])('%s', (href, expected) => expect(resolveAppLink(href, addresses)).toEqual(expected));
});

describe('watchAppLinks', () => {
  let stop;
  afterEach(() => {
    stop();
    document.body.innerHTML = '';
  });

  function click(on, init = {}) {
    const show = vi.fn();
    stop = watchAppLinks({ isOn: () => on, show });
    document.body.innerHTML =
      '<div class="markdown-content"><a href="http://localhost:5173/x">app</a></div>';
    const event = new MouseEvent('click', { bubbles: true, cancelable: true, ...init });
    document.querySelector('a').dispatchEvent(event);
    return { show, prevented: event.defaultPrevented };
  }

  it('shows the app for a plain click', () => {
    const { show, prevented } = click(true);
    expect(show).toHaveBeenCalledWith({ appPort: 5173, path: '/x' });
    expect(prevented).toBe(true);
  });

  it('leaves the link alone while previews are off, and with a modifier key', () => {
    expect(click(false)).toMatchObject({ prevented: false });
    stop();
    const { show, prevented } = click(true, { ctrlKey: true });
    expect(show).not.toHaveBeenCalled();
    expect(prevented).toBe(false);
  });
});
