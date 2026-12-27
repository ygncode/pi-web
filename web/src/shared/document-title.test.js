import { expect, it } from 'vitest';
import { claimTitle } from './document-title.js';

it('names the newest view, whichever order the old ones leave in', () => {
  const hub = claimTitle('Hub');
  const loading = claimTitle();
  expect(document.title).toBe('Pi Web');
  const remote = claimTitle('Remote');
  hub.release();
  loading.release();
  expect(document.title).toBe('Remote');
  remote.set('Renamed');
  expect(document.title).toBe('Renamed');
  remote.release();
});

it('a covering view keeps the title until it goes', () => {
  const session = claimTitle('Session');
  const offline = claimTitle('Offline', { covers: true });
  session.set('Renamed meanwhile');
  const next = claimTitle('Next session');
  expect(document.title).toBe('Offline');
  session.release();
  offline.release();
  expect(document.title).toBe('Next session');
  next.release();
});
