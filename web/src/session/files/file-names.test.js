import { describe, expect, it } from 'vitest';
import {
  absolutePath,
  candidates,
  fileKind,
  fileOfAddress,
  filesInText,
  foldersOf,
  isSameFile,
} from './file-names.js';

describe('names of files', () => {
  it.each([
    ['a.PNG', 'image'],
    ['x/y.svg', 'svg'],
    ['C:\\a\\b.mp4', 'video'],
    ['a.b.md', 'markdown'],
    ['.md', ''],
    ['a.js', ''],
    ['constructor', ''],
  ])('%s is %s', (name, kind) => expect(fileKind(name)).toBe(kind));

  it.each([
    ['Saved /tmp/a/shot-1.png.', ['/tmp/a/shot-1.png']],
    ['see "out/a.png", (b.webm) and @c.md!', ['out/a.png', 'b.webm', 'c.md']],
    ['~/Pictures/x.jpg ../y.gif ./z.mp3', ['~/Pictures/x.jpg', '../y.gif', './z.mp3']],
    ['C:\\shots\\a.png', ['C:\\shots\\a.png']],
    ['--out=a.png x.png:12', ['a.png', 'x.png']],
    ['https://host.example/a.png', []],
    ['\\\\host\\share\\a.png', []],
    ['a.pngx a.png-old *.png ', []],
    ['a.png a.png', ['a.png']],
  ])('finds files in %s', (text, names) => expect(filesInText(text)).toEqual(names));

  it.each([
    ['shots/a%20b.png', 'shots/a b.png'],
    ['file:///tmp/a.png', '/tmp/a.png'],
    ['file:///C:/a.png', 'C:/a.png'],
    ['C:/a.png', 'C:/a.png'],
    ['a.html#part', 'a.html'],
    ['https://host/a.png', ''],
    ['//host/a.png', ''],
    ['\\\\host\\a.png', ''],
    ['/\\host/a.png', ''],
    ['data:image/png;base64,AA', ''],
  ])('%s leads to %s', (href, name) => expect(fileOfAddress(href)).toBe(name));

  it('knows the folders a command goes to', () => {
    expect(foldersOf('cd /a && make; cd "/b c" && x')).toEqual(['/b c', '/a']);
    expect(foldersOf('cd $HOME && cd - ; echo cd /x')).toEqual([]);
    expect(candidates('a.png', ['/w/'])).toEqual(['/w/a.png', 'a.png']);
    expect(candidates('/a.png', ['/w'])).toEqual(['/a.png']);
  });

  it('compares files', () => {
    expect(isSameFile('/w/docs/a.md', './docs/a.md')).toBe(true);
    expect(isSameFile('/w/ba.md', 'a.md')).toBe(false);
    expect(absolutePath('../x/./a.md', '/w/y')).toBe('/w/x/a.md');
  });
});
