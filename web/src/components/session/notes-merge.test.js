import { describe, expect, it } from 'vitest';
import { changedLines, hasMarks, mergeAfterLostAnswer, mergeNotes } from './notes-merge.js';

const merge = mergeNotes;

describe('mergeNotes', () => {
  it.each([
    ['nothing changed', 'a\nb', 'a\nb', 'a\nb', 'a\nb'],
    ['only here', 'a\nb', 'a\nB', 'a\nb', 'a\nB'],
    ['only elsewhere', 'a\nb', 'a\nb', 'A\nb', 'A\nb'],
    ['different lines', 'a\nb\nc', 'A\nb\nc', 'a\nb\nC', 'A\nb\nC'],
    ['neighbouring lines', 'a\nb', 'A\nb', 'a\nB', 'A\nB'],
    ['the same change', 'a\nb', 'a\nB', 'a\nB', 'a\nB'],
    ['a line removed and another added', 'a\nb\nc', 'b\nc', 'a\nb\nc\nd', 'b\nc\nd'],
    ['both add at the end', 'a', 'a\nmine', 'a\ntheirs', 'a\nmine\ntheirs'],
    ['one has all lines of the other', 'a\nb', 'a\nB', 'a\nB\nc', 'a\nB\nc'],
    ['both into empty notes', '', 'mine', 'theirs', 'theirs\nmine'],
  ])('merges without marks: %s', (_, base, mine, theirs, text) => {
    expect(merge(base, mine, theirs)).toEqual({ text, hasConflict: false });
  });

  it('keeps both versions of the same line between marks', () => {
    const { text, hasConflict } = merge('a\nb\nc', 'a\nmine\nc', 'a\ntheirs\nc');
    const [first, here, mine, elsewhere, theirs, end, last] = text.split('\n');
    expect([first, mine, theirs, last]).toEqual(['a', 'mine', 'theirs', 'c']);
    expect([here, elsewhere, end].every((mark) => /^--- .+ ---$/.test(mark))).toBe(true);
    expect([hasConflict, hasMarks(text), hasMarks('a\nmine\nc')]).toEqual([true, true, false]);
  });

  it('does not take the start of another word for the same text', () => {
    const { text, hasConflict } = merge('buy', 'buy 1', 'buy 10');
    expect(text.split('\n')).toEqual(expect.arrayContaining(['buy 1', 'buy 10']));
    expect(hasConflict).toBe(true);
  });

  it('keeps a line that the other side removed when it was changed here', () => {
    expect(merge('a\nb\nc', 'a\nb, changed\nc', 'a\nc').text).toBe('a\nb, changed\nc');
  });

  // The promise of the notes: whatever two sides do, no line either of them wrote is gone.
  it('never leaves out a line that somebody added or changed', () => {
    let seed = 1;
    const random = (n) => {
      seed = (seed * 48271) % 2147483647;
      return seed % n;
    };
    const edit = (lines, who) => {
      const edited = [...lines];
      for (let i = random(4) + 1; i > 0; i--) {
        const at = random(edited.length + 1);
        const added = Array.from({ length: random(3) }, () => `${who}${random(1e6)}`);
        edited.splice(at, random(3), ...added);
      }
      return edited;
    };
    for (let round = 0; round < 3000; round++) {
      // Few different lines, so that many of them are the same.
      const base = Array.from({ length: random(9) }, () => 'xyz '[random(4)]);
      const mine = edit(base, 'm');
      const theirs = edit(base, 't');
      const result = merge(base.join('\n'), mine.join('\n'), theirs.join('\n')).text.split('\n');
      for (const line of [...mine, ...theirs].filter((each) => /^[mt]\d/.test(each))) {
        expect(
          result.some((each) => each.includes(line)),
          JSON.stringify({ base, mine, theirs, result }),
        ).toBe(true);
      }
    }
  });

  it('takes very long notes with many changes', () => {
    const base = Array.from({ length: 20_000 }, (_, i) => `line ${i}`);
    const mine = base.map((line, i) => (i % 3 ? line : `${line} mine`));
    const theirs = [...base, 'theirs'];
    const { text } = merge(base.join('\n'), mine.join('\n'), theirs.join('\n'));
    expect(text).toContain('line 19998 mine');
    expect(text).toContain('theirs');
  });
});

describe('mergeAfterLostAnswer', () => {
  const START = 'milk\nbread\neggs';
  it.each([
    ['nothing arrived', 'milk\neggs', 'milk\neggs', START, 'milk\neggs'],
    ['typed again after all was taken out, nothing arrived', '', 'milk', START, 'milk'],
    ['a line taken out and back, arrived', 'milk\neggs', START, 'milk\neggs', START],
    [
      'the same, and pi changed its neighbour',
      'milk\neggs',
      START,
      'milk\nham',
      'milk\nbread\nham',
    ],
    ['everything taken out and back, arrived', '', START, '', START],
    ['the same, and pi wrote', '', START, 'from pi', `from pi\n${START}`],
    [
      'typed on after it arrived',
      `${START} and`,
      `${START} and ham`,
      `tea\n${START} and`,
      `tea\n${START} and ham`,
    ],
    [
      'typed on, and it did not arrive',
      `${START}\na`,
      `${START}\na\nb`,
      `tea\n${START}`,
      `tea\n${START}\na\nb`,
    ],
  ])('%s', (_, sent, mine, theirs, text) => {
    expect(mergeAfterLostAnswer(START, sent, mine, theirs).text).toBe(text);
  });

  it('leaves out no line of the page that nobody else took out', () => {
    let seed = 3;
    const random = (n) => ((seed = (seed * 48271) % 2147483647) >> 4) % n;
    let count = 0;
    const edit = (text, who) => {
      const lines = text ? text.split('\n') : [];
      for (let i = random(3) + 1; i > 0; i--) {
        const added = Array.from({ length: random(3) }, () => `${who}${count++}`);
        lines.splice(random(lines.length + 1), random(3), ...added);
      }
      return lines.join('\n');
    };
    for (let round = 0; round < 5000; round++) {
      const base = Array.from({ length: random(7) }, () => `b${count++}`).join('\n');
      const sent = edit(base, 's');
      const mine = [base, edit(base, 'm'), edit(sent, 'm')][random(3)];
      const server = random(2) ? sent : base;
      const theirs = random(3) ? edit(server, 't') : server;
      const { text } = mergeAfterLostAnswer(base, sent, mine, theirs);
      if (theirs === server) expect(text, JSON.stringify({ base, sent, mine, theirs })).toBe(mine);
      const result = text.split('\n');
      const linesOf = (text) => text.split('\n').filter(Boolean);
      const takenOut = linesOf(server).filter((line) => !linesOf(theirs).includes(line));
      const wanted = [
        ...linesOf(mine).filter((line) => !takenOut.includes(line)),
        ...linesOf(theirs).filter((line) => line.startsWith('t')),
      ];
      const missing = wanted.filter((line) => !result.includes(line));
      expect(missing, JSON.stringify({ base, sent, mine, theirs, result })).toEqual([]);
    }
  });
});

it('changedLines finds single changes', () => {
  expect(changedLines(['a', 'b', 'c', 'd'], ['a', 'B', 'c', 'd', 'e'])).toEqual([
    { start: 1, end: 2, lines: ['B'] },
    { start: 4, end: 4, lines: ['e'] },
  ]);
});
