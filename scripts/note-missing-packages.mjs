#!/usr/bin/env node
// Puts a line on top of the notes of a GitHub release for the npm packages that are not
// published, or takes it away when nothing is missing any more. Needs gh.
//
//   scripts/note-missing-packages.mjs TAG PACKAGE=RESULT...
//
// RESULT is that of the job that publishes the package; anything but "success" is missing.
import { execFileSync } from 'node:child_process';

const [tag, ...packages] = process.argv.slice(2);
const gh = (args, input) => execFileSync('gh', args, { encoding: 'utf8', input });
const missing = packages.filter((each) => !each.endsWith('=success')).map((each) => each.split('=')[0]);

const MARK = '<!-- missing on npm -->';
const before = gh(['release', 'view', tag, '--json', 'body', '--jq', '.body']).replace(/\r\n/g, '\n').trimEnd();
const own = before.startsWith(MARK) ? before.slice(before.indexOf('\n\n') + 2) : before;
const note = `${MARK}\n**Not on npm yet: ${missing.join(' and ')}.** Computers with it stay on their version until it is there; nothing is broken.\n\n`;
const after = missing.length > 0 ? note + own : own;

if (after !== before) gh(['release', 'edit', tag, '--notes-file', '-'], after);
for (const name of missing) console.log(`::error title=Not published::${name} ${tag} is not on npm. Choose "Re-run failed jobs".`);
