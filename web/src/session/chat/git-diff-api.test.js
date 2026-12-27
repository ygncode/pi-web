import { afterEach, describe, expect, it, vi } from 'vitest';
import { getGitInfo, renameBranch } from './git-api.js';
import { deleteReviewComment, getDiff, getReviewComments, saveReviewComment } from './diff-api.js';

// The address already names the machine the user is moving to.
describe('git and diff requests stay on their machine', () => {
  afterEach(() => window.history.replaceState({}, '', '/'));

  it.each([
    ['', '/m/pirc'],
    ['mini', '/m/pirc'],
    ['mini', ''],
  ])('machine "%s" while the address is "%s"', async (machineId, address) => {
    window.history.pushState({}, '', `${address}/session?id=s.jsonl`);
    const prefix = machineId ? `/m/${machineId}` : '';
    const getImpl = vi.fn();
    const postImpl = vi.fn();
    const fetchImpl = vi.fn(async () => new Response('{}'));

    getGitInfo('s.jsonl', { machineId, getImpl });
    getDiff('s.jsonl', { machineId, getImpl });
    getReviewComments('s.jsonl', { machineId, getImpl });
    renameBranch('s.jsonl', 'topic', { machineId, postImpl });
    saveReviewComment('s.jsonl', { text: 'x' }, { machineId, postImpl });
    await deleteReviewComment('s.jsonl', 'c 1', { machineId, fetchImpl });

    expect(getImpl.mock.calls.map(([url]) => url)).toEqual([
      `${prefix}/api/git/info?id=s.jsonl`,
      `${prefix}/api/git/diff?id=s.jsonl`,
      `${prefix}/api/diff/reviews?session=s.jsonl`,
    ]);
    expect(postImpl.mock.calls).toEqual([
      [`${prefix}/api/git/rename-branch?id=s.jsonl`, { name: 'topic' }],
      [`${prefix}/api/diff/reviews?session=s.jsonl`, { text: 'x' }],
    ]);
    expect(fetchImpl.mock.calls[0][0]).toBe(`${prefix}/api/diff/reviews?session=s.jsonl&id=c%201`);
  });
});
