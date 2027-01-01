import { describe, it, expect, vi } from 'vitest';
import {
  navigate,
  handleNavClick,
  interceptSpaLinkClick,
  isSpaRouteLink,
  routeViewKey,
} from './navigation.js';

function makeWindow() {
  return { history: { pushState: vi.fn() } };
}

function makeEvent(overrides = {}) {
  return {
    button: 0,
    defaultPrevented: false,
    metaKey: false,
    ctrlKey: false,
    shiftKey: false,
    altKey: false,
    preventDefault: vi.fn(),
    ...overrides,
  };
}

describe('navigate', () => {
  it('pushes the url onto history', () => {
    const windowImpl = makeWindow();
    navigate('/session?id=abc', { windowImpl });
    expect(windowImpl.history.pushState).toHaveBeenCalledWith({}, '', '/session?id=abc');
  });

  it('moves to another machine without loading the page, but not to another origin', () => {
    const windowImpl = {
      location: {
        ...new URL('https://hub.example/m/pirc/session?id=A'),
        href: 'https://hub.example/m/pirc/session?id=A',
        origin: 'https://hub.example',
        pathname: '/m/pirc/session',
        assign: vi.fn(),
      },
      history: { pushState: vi.fn() },
    };
    navigate('/m/pirc/session?id=B', { windowImpl });
    navigate('/m/work/', { windowImpl });
    navigate('/', { windowImpl });
    navigate('https://elsewhere.example/', { windowImpl });
    expect(windowImpl.history.pushState.mock.calls.map(([, , url]) => url)).toEqual([
      '/m/pirc/session?id=B',
      '/m/work/',
      '/',
    ]);
    expect(windowImpl.location.assign.mock.calls).toEqual([['https://elsewhere.example/']]);
  });

  it.each([
    ['/m/pirc/settings', true],
    ['/m/work/', true],
    ['/settings', true],
    ['/m/pirc/api/session?id=a', false],
  ])('intercepts app links on every machine: %s', (href, expected) => {
    const anchor = document.createElement('a');
    anchor.setAttribute('href', href);
    expect(
      isSpaRouteLink(anchor, {
        origin: 'https://hub.example',
        currentUrl: 'https://hub.example/m/pirc/session?id=A',
      }),
    ).toBe(expected);
  });

  it('keys remote sessions on the id like hub sessions', () => {
    expect(routeViewKey('/m/pirc/session', '?id=A&leafId=leaf')).toBe('/m/pirc/session?id=A');
  });

  it('ignores empty urls', () => {
    const windowImpl = makeWindow();
    navigate('', { windowImpl });
    expect(windowImpl.history.pushState).not.toHaveBeenCalled();
  });
});

describe('handleNavClick', () => {
  it('intercepts a plain left click and navigates', () => {
    const windowImpl = makeWindow();
    const event = makeEvent();
    handleNavClick(event, '/session?id=abc', { windowImpl });
    expect(event.preventDefault).toHaveBeenCalled();
    expect(windowImpl.history.pushState).toHaveBeenCalledWith({}, '', '/session?id=abc');
  });

  it.each([
    ['metaKey', { metaKey: true }],
    ['ctrlKey', { ctrlKey: true }],
    ['shiftKey', { shiftKey: true }],
    ['altKey', { altKey: true }],
    ['middle click', { button: 1 }],
    ['already handled', { defaultPrevented: true }],
  ])('defers to the browser for %s', (_label, overrides) => {
    const windowImpl = makeWindow();
    const event = makeEvent(overrides);
    handleNavClick(event, '/session?id=abc', { windowImpl });
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(windowImpl.history.pushState).not.toHaveBeenCalled();
  });

  it('does nothing without a url', () => {
    const windowImpl = makeWindow();
    const event = makeEvent();
    handleNavClick(event, '', { windowImpl });
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(windowImpl.history.pushState).not.toHaveBeenCalled();
  });
});

const ORIGIN = 'http://localhost:31415';

function anchor(attrs) {
  const a = document.createElement('a');
  for (const [name, value] of Object.entries(attrs)) a.setAttribute(name, value);
  return a;
}

describe('isSpaRouteLink', () => {
  const context = { origin: ORIGIN, currentUrl: `${ORIGIN}/session?id=a` };

  it.each([
    '/',
    '/session?id=b',
    '/settings',
    '/settings?section=fonts',
    '/schedules',
    '/insights',
  ])('accepts the SPA route %s', (href) =>
    expect(isSpaRouteLink(anchor({ href }), context)).toBe(true),
  );

  it('accepts an absolute same-origin url', () => {
    expect(isSpaRouteLink(anchor({ href: `${ORIGIN}/settings` }), context)).toBe(true);
  });

  it.each([
    ['server route', { href: '/metrics/abc' }],
    ['metrics', { href: '/metrics' }],
    ['api', { href: '/api/sessions' }],
    ['asset', { href: '/cat.webm' }],
    ['cross-origin', { href: 'https://example.com/settings' }],
    ['new tab', { href: '/settings', target: '_blank' }],
    ['download', { href: '/settings', download: '' }],
    ['rel=external', { href: '/settings', rel: 'noopener external' }],
    ['hash only', { href: '#top' }],
    ['same-page hash', { href: '/session?id=a#entry' }],
    ['mailto', { href: 'mailto:me@example.com' }],
    ['no href', {}],
  ])('rejects %s', (_label, attrs) => {
    expect(isSpaRouteLink(anchor(attrs), context)).toBe(false);
  });

  it('accepts target=_self', () => {
    expect(isSpaRouteLink(anchor({ href: '/', target: '_self' }), context)).toBe(true);
  });

  it('rejects a missing anchor', () => {
    expect(isSpaRouteLink(null, context)).toBe(false);
  });
});

describe('interceptSpaLinkClick', () => {
  function clickOn(target, overrides = {}) {
    return makeEvent({ target, ...overrides });
  }
  function linkWindow() {
    return {
      history: { pushState: vi.fn() },
      location: { origin: ORIGIN, href: `${ORIGIN}/session?id=a` },
    };
  }

  it('navigates for a plain click inside an SPA link', () => {
    const windowImpl = linkWindow();
    const link = anchor({ href: '/settings?section=fonts' });
    const inner = document.createElement('span');
    link.append(inner);
    const event = clickOn(inner);
    interceptSpaLinkClick(event, { windowImpl });
    expect(event.preventDefault).toHaveBeenCalled();
    expect(windowImpl.history.pushState).toHaveBeenCalledWith({}, '', '/settings?section=fonts');
  });

  it.each([
    ['metaKey', { metaKey: true }],
    ['ctrlKey', { ctrlKey: true }],
    ['shiftKey', { shiftKey: true }],
    ['altKey', { altKey: true }],
    ['middle click', { button: 1 }],
    ['already handled', { defaultPrevented: true }],
  ])('ignores %s', (_label, overrides) => {
    const windowImpl = linkWindow();
    const event = clickOn(anchor({ href: '/settings' }), overrides);
    interceptSpaLinkClick(event, { windowImpl });
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(windowImpl.history.pushState).not.toHaveBeenCalled();
  });

  it('ignores clicks outside links and on non-SPA links', () => {
    const windowImpl = linkWindow();
    for (const target of [document.createElement('div'), anchor({ href: '/api/x' })]) {
      const event = clickOn(target);
      interceptSpaLinkClick(event, { windowImpl });
      expect(event.preventDefault).not.toHaveBeenCalled();
    }
    expect(windowImpl.history.pushState).not.toHaveBeenCalled();
  });
});

describe('routeViewKey', () => {
  it('is the pathname outside /session', () => {
    expect(routeViewKey('/settings', '?section=fonts')).toBe('/settings');
  });

  it('includes only the session id on /session', () => {
    expect(routeViewKey('/session', '?id=a&leafId=x')).toBe(routeViewKey('/session', '?id=a'));
    expect(routeViewKey('/session', '?id=a')).not.toBe(routeViewKey('/session', '?id=b'));
  });
});
