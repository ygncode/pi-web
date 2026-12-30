import { afterEach, expect, it } from 'vitest';
import {
  fileDraftKey,
  listFileDrafts,
  readFileDraft,
  storeFileDraft,
} from './project-file-draft.js';

afterEach(() => sessionStorage.clear());

it('restores the unsaved text and original revision only for its machine, session and path', () => {
  const key = fileDraftKey('mini', 'a.jsonl', 'a/file.txt');
  const draft = { text: 'line\r\n', revision: 'a'.repeat(64) };
  expect(storeFileDraft(key, draft)).toBe(true);
  expect(readFileDraft(key)).toEqual(draft);
  expect(readFileDraft(fileDraftKey('', 'a.jsonl', 'a/file.txt'))).toBeNull();
  expect(readFileDraft(fileDraftKey('mini', 'b.jsonl', 'a/file.txt'))).toBeNull();
  expect(readFileDraft(fileDraftKey('mini', 'a.jsonl', 'b/file.txt'))).toBeNull();
  expect(listFileDrafts('mini', 'a.jsonl')).toEqual(['a/file.txt']);
  expect(listFileDrafts('', 'a.jsonl')).toEqual([]);
  expect(storeFileDraft(key, null)).toBe(true);
  expect(readFileDraft(key)).toBeNull();
  expect(listFileDrafts('mini', 'a.jsonl')).toEqual([]);
});

it('rejects invalid drafts and reports unavailable storage', () => {
  const key = fileDraftKey('', 'a.jsonl', 'a.txt');
  sessionStorage.setItem(key, '{malformed');
  expect(readFileDraft(key)).toBeNull();
  expect(storeFileDraft(key, { text: 'no original revision' })).toBe(true);
  expect(readFileDraft(key)).toBeNull();
  const storage = {
    setItem() {
      throw new Error('quota exceeded');
    },
  };
  expect(storeFileDraft(key, { text: 'draft', revision: 'a'.repeat(64) }, { storage })).toBe(false);
});
