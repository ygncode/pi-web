import { afterEach, describe, expect, it, vi } from 'vitest';
import { ownAddresses, resolveSessionLink, watchSessionLinks } from './session-links.js';

const TAILNET = 'https://mini.tail1.ts.net:31415';
const machines = [
  { id: 'pirc', url: 'https://pirc.tail1.ts.net:31415' },
  { id: 'work', url: 'https://work.tail1.ts.net:4000' },
  { id: 'https', url: 'https://plain.tail1.ts.net' },
];
const page = {
  origin: TAILNET,
  machineId: '',
  addresses: ['http://127.0.0.1:31415', TAILNET],
  machines,
};
const resolve = (href, change) => resolveSessionLink(href, { ...page, ...change });
const place = (link) =>
  link && [link.machineId, link.id, link.leafId, link.targetId].join(' ').trim();

describe('resolveSessionLink', () => {
  it.each([
    ['loopback', 'http://127.0.0.1:31415/session?id=a.jsonl', 'a.jsonl'],
    ['localhost', 'http://localhost:31415/session?id=a.jsonl', 'a.jsonl'],
    ['IPv6 loopback', 'http://[::1]:31415/session?id=a.jsonl', 'a.jsonl'],
    ['Tailscale', `${TAILNET}/session?id=a.jsonl`, 'a.jsonl'],
    ['relative', '/session?id=a.jsonl', 'a.jsonl'],
    ['a machine on loopback', 'http://127.0.0.1:31415/m/pirc/session?id=a.jsonl', 'pirc a.jsonl'],
    ['a machine on Tailscale', `${TAILNET}/m/pirc/session?id=a.jsonl`, 'pirc a.jsonl'],
    ['a relative machine', '/m/pirc/session?id=a.jsonl', 'pirc a.jsonl'],
    ["a machine's own URL", 'https://work.tail1.ts.net:4000/session?id=a.jsonl', 'work a.jsonl'],
    ['an entry', '/session?id=a.jsonl&leafId=l&targetId=t', 'a.jsonl l t'],
    ['other parameters, dropped', '/session?id=a.jsonl&token=x&diff=open#y', 'a.jsonl'],
  ])('finds the session: %s', (_, href, expected) => {
    expect(place(resolve(href))).toBe(expected);
  });

  it.each([
    ['another port', 'http://127.0.0.1:3000/session?id=a.jsonl'],
    ['no port', 'http://127.0.0.1/session?id=a.jsonl'],
    ['https on loopback', 'https://127.0.0.1:31415/session?id=a.jsonl'],
    ['another site', 'https://example.com/session?id=a.jsonl'],
    ['another tailnet host', 'https://else.tail1.ts.net:31415/session?id=a.jsonl'],
    ['another port of a machine', 'https://pirc.tail1.ts.net:9000/session?id=a.jsonl'],
    ["a machine's machine", 'https://pirc.tail1.ts.net:31415/m/x/session?id=a.jsonl'],
    ['a look-alike host', 'https://mini.tail1.ts.net.example.com:31415/session?id=a.jsonl'],
    ['our address as user name', 'http://127.0.0.1:31415@example.com/session?id=a.jsonl'],
    ['a user name', 'http://me@127.0.0.1:31415/session?id=a.jsonl'],
    ['another host without scheme', '//example.com/session?id=a.jsonl'],
    ['a backslash host', '/\\example.com/session?id=a.jsonl'],
    ['settings', 'http://127.0.0.1:31415/settings'],
    ['the API', 'http://127.0.0.1:31415/api/session?id=a.jsonl'],
    ['a longer path', 'http://127.0.0.1:31415/x/session?id=a.jsonl'],
    ['no session id', 'http://127.0.0.1:31415/session'],
    ['an id that is no session', 'http://127.0.0.1:31415/session?id=a'],
    ['a path as id', 'http://127.0.0.1:31415/session?id=../a.jsonl'],
    ['a file', 'file:///session?id=a.jsonl'],
    ['mail', 'mailto:me@example.com'],
    ['nonsense', 'http://['],
  ])('leaves alone: %s', (_, href) => {
    expect(resolve(href)).toBeNull();
  });

  it.each([
    ['loopback', 'pirc', 'http://127.0.0.1:31415/session?id=a.jsonl', 'pirc a.jsonl'],
    ['its own port', 'work', 'http://127.0.0.1:4000/session?id=a.jsonl', 'work a.jsonl'],
    ["the hub's port", 'work', 'http://127.0.0.1:31415/session?id=a.jsonl', null],
    ['a port nobody knows', 'https', 'http://127.0.0.1:31415/session?id=a.jsonl', null],
    ["a machine's machine", 'pirc', 'http://127.0.0.1:31415/m/x/session?id=a.jsonl', null],
    ['relative', 'pirc', '/session?id=a.jsonl', 'pirc a.jsonl'],
    ["the hub's address", 'pirc', `${TAILNET}/session?id=a.jsonl`, 'a.jsonl'],
  ])('in text from another machine: %s', (_, machineId, href, expected) => {
    expect(place(resolve(href, { machineId }))).toBe(expected);
  });

  it('does not take another service on loopback for a pi-web on one address', () => {
    const change = { addresses: ['http://100.64.0.1:31415'], origin: 'http://100.64.0.1:31415' };
    expect(resolve('http://127.0.0.1:31415/session?id=a.jsonl', change)).toBeNull();
  });
});

describe('watchSessionLinks', () => {
  let stop = () => {};
  afterEach(() => {
    stop();
    document.head.innerHTML = '';
    document.body.innerHTML = '';
  });

  function setup(html, options = {}, addresses = 'http://127.0.0.1:31415') {
    document.head.innerHTML = `<meta name="pi-web-addresses" content="${addresses}">`;
    document.body.innerHTML = html;
    stop = watchSessionLinks({
      machineId: '',
      getMachines: () => machines,
      windowImpl: { location: { origin: TAILNET } },
      ...options,
    });
    return document.querySelector('a');
  }
  const LINK = '<a href="http://127.0.0.1:31415/session?id=a.jsonl&token=x"><b>a</b></a>';
  const fire = (element, type, init) => {
    const event = new MouseEvent(type, { bubbles: true, cancelable: true, ...init });
    element.dispatchEvent(event);
    return event;
  };

  it('reads the addresses the server put in the page', () => {
    expect(ownAddresses()).toEqual([]);
    setup('');
    expect(ownAddresses()).toEqual(['http://127.0.0.1:31415']);
  });

  it.each(['pointerover', 'pointerdown', 'focusin', 'click'])(
    'corrects the address on %s',
    (type) => {
      const link = setup(`<div class="markdown-content">${LINK}</div>`);
      fire(link.firstChild, type);
      expect(link.getAttribute('href')).toBe(`${TAILNET}/session?id=a.jsonl`);
    },
  );

  it('works in btw, and not outside rendered text', () => {
    const inBtw = setup(`<div class="pi-btw-md">${LINK}</div>`);
    fire(inBtw, 'pointerdown');
    expect(inBtw.getAttribute('href')).toBe(`${TAILNET}/session?id=a.jsonl`);
    stop();
    const elsewhere = setup(LINK);
    const before = elsewhere.getAttribute('href');
    fire(elsewhere, 'pointerdown');
    expect(elsewhere.getAttribute('href')).toBe(before);
  });

  it('finds a machine that was not listed yet at first', () => {
    let list = [];
    const link = setup(
      '<p class="markdown-content"><a href="https://pirc.tail1.ts.net:31415/session?id=a.jsonl">a</a></p>',
      { getMachines: () => list },
    );
    fire(link, 'pointerover');
    expect(link.getAttribute('href')).toBe('https://pirc.tail1.ts.net:31415/session?id=a.jsonl');
    list = machines;
    fire(link, 'pointerdown');
    expect(link.getAttribute('href')).toBe(`${TAILNET}/m/pirc/session?id=a.jsonl`);
  });

  it('keeps a corrected link when the hub itself is open on loopback', () => {
    const origin = 'http://127.0.0.1:31415';
    const link = setup(
      `<p class="markdown-content"><a href="${TAILNET}/session?id=a.jsonl">a</a></p>`,
      { machineId: 'pirc', windowImpl: { location: { origin } } },
      `${origin} ${TAILNET}`,
    );
    fire(link, 'pointerover');
    fire(link, 'click');
    expect(link.getAttribute('href')).toBe(`${origin}/session?id=a.jsonl`);
  });

  it('offers only a plain click to the open page', () => {
    const openHere = vi.fn(() => true);
    const link = setup(`<div class="markdown-content">${LINK}</div>`, { openHere });
    for (const init of [{ metaKey: true }, { ctrlKey: true }, { shiftKey: true }, { button: 1 }]) {
      expect(fire(link, 'click', init).defaultPrevented).toBe(false);
    }
    expect(openHere).not.toHaveBeenCalled();
    expect(fire(link, 'click').defaultPrevented).toBe(true);
    expect(openHere).toHaveBeenCalledWith({
      machineId: '',
      id: 'a.jsonl',
      leafId: '',
      targetId: '',
    });
  });
});
