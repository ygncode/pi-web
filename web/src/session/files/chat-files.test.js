import { describe, expect, it } from 'vitest';
import { chatFiles, keepUnchangedGroups, mentionedFiles, placeGroups } from './chat-files.js';

const user = (id, content) => ({ id, type: 'message', message: { role: 'user', content } });
const assistant = (id, ...content) => ({
  id,
  type: 'message',
  timestamp: '2026-01-01T00:00:10Z',
  message: { role: 'assistant', content },
});
const text = (value) => ({ type: 'text', text: value });
const call = (id, name, args) => ({ type: 'toolCall', id, name, arguments: args });
const result = (id, callId, ...content) => ({
  id,
  type: 'message',
  timestamp: '2026-01-01T00:00:20Z',
  message: { role: 'toolResult', toolCallId: callId, content },
});
const names = (group) => group.files.map(({ name }) => name);

describe('mentionedFiles', () => {
  it('takes links, code and words, but no web address, code block or embedded picture', () => {
    const found = mentionedFiles(
      'A [report](out/r.html), `a b.png` and /tmp/v.mp4.\n\n![x](in.png) in.png\n\n' +
        'https://host.example/no.png [w](https://host.example/w.png)\n\n```\ncode.png\n```\n`rm *.png`',
    );
    expect(found).toEqual([
      { name: 'out/r.html', isLink: true },
      { name: 'a b.png', isLink: false },
      { name: '/tmp/v.mp4', isLink: false },
    ]);
  });
});

describe('chatFiles', () => {
  it('puts what a message names below it, and what the run made at the end', () => {
    const { groups } = chatFiles([
      user('u', 'draw'),
      assistant(
        'a1',
        call('c1', 'bash', { command: 'cd /work && draw' }),
        call('c2', 'write', { path: 'notes.md', content: '' }),
      ),
      result('r1', 'c1', text('wrote out/a.png\nwrote b.png')),
      result('r2', 'c2', text('ok')),
      assistant('a2', text('See out/a.png')),
      user('u2', 'thanks'),
    ]);
    expect(groups.map(({ id }) => id)).toEqual(['in:a2', 'end:u']);
    expect(groups[0].files[0].paths).toEqual(['/work/out/a.png', 'out/a.png']);
    expect(groups[0].files[0].since).toBeUndefined();
    expect(names(groups[1])).toEqual(['b.png', 'notes.md']);
    expect(groups[1].files[0]).toMatchObject({
      since: Date.parse('2026-01-01T00:00:08Z'),
      until: Date.parse('2026-01-01T00:00:22Z'),
    });
    expect(groups[1].files[1].since).toBeUndefined();
  });

  it('means the file the turn worked on, not one with the same name in the project', () => {
    const { groups } = chatFiles([
      user('u', 'x'),
      assistant('a', call('c', 'write', { path: '/other/README.md', content: '' })),
      result('r', 'c', text('ok')),
      assistant('b', text('Updated `README.md`')),
    ]);
    expect(groups).toHaveLength(1);
    expect(groups[0].files[0].paths).toEqual(['/other/README.md', 'README.md']);
  });

  it('shows pictures of results, and keeps them as a copy of a file that is named', () => {
    const image = { type: 'image', data: 'AA', mimeType: 'image/png' };
    const path = [
      user('u', 'look'),
      assistant('a', call('c1', 'read', { path: '/tmp/a.png' }), call('c2', 'browser', {})),
      result('r1', 'c1', image),
      result('r2', 'c2', image),
      assistant('b', text('`/tmp/a.png` is fine')),
    ];
    const { groups } = chatFiles(path);
    expect(groups[0].files[0].copy).toMatchObject({ entryId: 'r1' });
    expect(groups[1].files).toMatchObject([{ entryId: 'r2', name: '' }]);
    expect(chatFiles(path, { withResultPictures: false }).groups).toHaveLength(1);
  });

  it('does not take the files a listing names for made ones', () => {
    const { groups } = chatFiles([
      user('u', 'x'),
      assistant('a', call('c', 'find', { pattern: '*.png' })),
      result('r', 'c', text('a.png\nb.png')),
    ]);
    expect(groups).toEqual([]);
  });

  it('keeps unchanged groups, so that only new files are asked for', () => {
    const path = [user('u', 'see a.png'), assistant('a', text('and b.png'))];
    const first = chatFiles(path).groups;
    const kept = keepUnchangedGroups(first, chatFiles(path).groups);
    expect(kept[1].files).toBe(first[1].files);
  });

  it('places groups after the row of their entry', () => {
    const rows = [
      { id: 'line', steps: [{ entryId: 'a', resultEntryId: 'r' }] },
      { id: 'a', entry: { id: 'a' } },
      { id: 'line2', steps: [{ entryId: 'a', resultEntryId: 'r2' }] },
    ];
    const placed = placeGroups(rows, [
      { id: 'in', entryIds: ['a'], atEnd: false },
      { id: 'end', entryIds: ['hidden', 'r2'], atEnd: true },
      { id: 'lost', entryIds: ['gone'], atEnd: true },
    ]);
    expect([...placed].map(([row, groups]) => [row, groups.map(({ id }) => id)])).toEqual([
      ['a', ['in']],
      ['line2', ['end']],
    ]);
  });
});
