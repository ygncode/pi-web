import { afterEach, describe, expect, it } from 'vitest';
import { apiUrl, currentMachineId, pageUrl, routePath } from './machine.js';

afterEach(() => window.history.replaceState({}, '', '/'));

describe('machine URLs', () => {
  it('leaves URLs alone on the hub', () => {
    window.history.replaceState({}, '', '/session?id=a');
    expect(currentMachineId()).toBe('');
    expect(apiUrl('/api/session?id=a', '')).toBe('/api/session?id=a');
    expect(pageUrl('/settings', '')).toBe('/settings');
  });

  it('prefixes URLs on another machine', () => {
    window.history.replaceState({}, '', '/m/pirc/session?id=a');
    expect(currentMachineId()).toBe('pirc');
    expect(apiUrl('/events?id=a', 'pirc')).toBe('/m/pirc/events?id=a');
    expect(pageUrl('/', '')).toBe('/');
    expect(pageUrl('/', 'work')).toBe('/m/work/');
  });

  it('refuses to guess the machine', () => {
    window.history.replaceState({}, '', '/m/pirc/');
    expect(() => apiUrl('/api/chat')).toThrow('no machine given for /api/chat');
    expect(() => pageUrl('/', undefined)).toThrow('no machine given');
  });

  it.each([
    ['/session', '/session'],
    ['/m/pirc/session', '/session'],
    ['/m/pirc/', '/'],
    ['/m/pirc', '/'],
    ['/metrics', '/metrics'],
  ])('routePath(%s) is %s', (pathname, route) => {
    expect(routePath(pathname)).toBe(route);
  });
});
