import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

/** Makes the change of an `edit` or `write` step in the project's folder. */
export function applyChange(cwd, { path, content, oldText, newText }) {
  const file = join(cwd, path);
  mkdirSync(dirname(file), { recursive: true });
  if (content !== undefined) return writeFileSync(file, content);
  const before = readFileSync(file, 'utf8');
  if (!before.includes(oldText)) throw new Error(`${path} does not contain: ${oldText}`);
  writeFileSync(file, before.replace(oldText, () => newText));
}
