// What the stub pi does for a prompt, and what the finished sessions contain.
// A step is text, or a thought and a tool call with its result. `edit` steps
// really change the file, so the diff review shows the same change.
import { call, text, thought } from './session.mjs';

const bash = (command, output, durationMs, more = {}) => ({
  call: () => call('bash', { command }),
  output,
  durationMs,
  ...more,
});
const read = (path, output) => ({ call: () => call('read', { path }), output, durationMs: 9 });
const edit = (path, oldText, newText, diff) => ({
  call: () => call('edit', { path, edits: [{ oldText, newText }] }),
  output: `Successfully replaced 1 block(s) in ${path}.`,
  durationMs: 14,
  diff,
  change: { path, oldText, newText },
});
const write = (path, content) => ({
  call: () => call('write', { path, content }),
  output: `Successfully wrote ${content.length} bytes to ${path}`,
  durationMs: 11,
  change: { path, content },
});
const think = (value, step) => ({ ...step, thought: thought(value) });

const LENGTH_TEST = `import { expect, test } from 'vitest'
import { filterTrails } from '../src/trails'
import { trail } from './fixtures'

test('keeps trails up to the chosen length', () => {
  const trails = [trail({ lengthKm: 4 }), trail({ lengthKm: 8 }), trail({ lengthKm: 19 })]
  expect(filterTrails(trails, { maxLengthKm: 8 })).toHaveLength(2)
})
`;

export const LENGTH_FILTER = {
  prompt: 'Add a filter for trail length. On a phone, people want to see short hikes first.',
  steps: [
    think(
      'The filters live in one place, I think. Let me find where they are used before I add another.',
      bash(
        'rg -n "filterTrails|TrailFilter" src test',
        'src/trails.ts:3:export interface TrailFilter {\nsrc/trails.ts:8:export function filterTrails(trails: Trail[], filter: TrailFilter): Trail[] {\nsrc/TrailList.tsx:2:import { filterTrails, type TrailFilter } from \'./trails\'\nsrc/TrailList.tsx:12:        {filterTrails(trails, filter).map((trail) => (\ntest/trails.test.ts:1:import { filterTrails } from \'../src/trails\'',
        41,
      ),
    ),
    read('src/trails.ts', "import type { Trail } from './types'\n\nexport interface TrailFilter {\n  region?: string\n  dogsAllowed?: boolean\n}"),
    read('src/TrailList.tsx', "import { useState } from 'react'\nimport { filterTrails, type TrailFilter } from './trails'"),
    think(
      'Trail already has lengthKm. I add maxLengthKm to the filter and sort by length while it is set.',
      edit(
        'src/trails.ts',
        '  dogsAllowed?: boolean\n}',
        '  dogsAllowed?: boolean\n  maxLengthKm?: number\n}',
        '  5   dogsAllowed?: boolean\n+ 6   maxLengthKm?: number\n  7 }',
      ),
    ),
    edit(
      'src/trails.ts',
      '    if (filter.dogsAllowed && !trail.dogsAllowed) return false\n',
      '    if (filter.dogsAllowed && !trail.dogsAllowed) return false\n    if (filter.maxLengthKm && trail.lengthKm > filter.maxLengthKm) return false\n',
      '  12     if (filter.dogsAllowed && !trail.dogsAllowed) return false\n+ 13     if (filter.maxLengthKm && trail.lengthKm > filter.maxLengthKm) return false\n  14     return true',
    ),
    edit(
      'src/TrailList.tsx',
      '      <ul>\n',
      '      <LengthSlider\n        value={filter.maxLengthKm}\n        onChange={(maxLengthKm) => setFilter({ ...filter, maxLengthKm })}\n      />\n      <ul>\n',
      '  10       <RegionSelect value={filter.region} />\n+ 11       <LengthSlider\n+ 12         value={filter.maxLengthKm}\n+ 13         onChange={(maxLengthKm) => setFilter({ ...filter, maxLengthKm })}\n+ 14       />\n  15       <ul>',
    ),
    write('test/length.test.ts', LENGTH_TEST),
    bash(
      'npm test',
      ' FAIL  test/length.test.ts\n  Error: Cannot find module \'./fixtures\'\n\n Test Files  1 failed | 6 passed (7)\n\nCommand exited with code 1',
      2310,
      { isError: true },
    ),
    think(
      'The helper is called test/helpers.ts here, not fixtures.',
      edit(
        'test/length.test.ts',
        "import { trail } from './fixtures'",
        "import { trail } from './helpers'",
        "- 3 import { trail } from './fixtures'\n+ 3 import { trail } from './helpers'",
      ),
    ),
    bash('npm test', ' Test Files  7 passed (7)\n      Tests  38 passed (38)', 2480),
    {
      text: text(
        'The trail list has a length filter now.\n\n- **Filter:** a slider above the list sets the longest trail to show. It works together with the region.\n- **Test:** `test/length.test.ts` covers trails below, at and above the limit. All 38 tests pass.\n\nSorting is unchanged. Should short trails also come first when no limit is set?',
      ),
    },
  ],
};

export const REVIEW_FIX = {
  matches: 'review comments',
  steps: [
    think(
      'A limit of 0 is falsy, so the filter would be ignored. Compare with undefined instead.',
      edit(
        'src/trails.ts',
        'if (filter.maxLengthKm && trail',
        'if (filter.maxLengthKm !== undefined && trail',
        '- 13     if (filter.maxLengthKm && trail.lengthKm > filter.maxLengthKm) return false\n+ 13     if (filter.maxLengthKm !== undefined && trail.lengthKm > filter.maxLengthKm) return false',
      ),
    ),
    bash('npm test', ' Test Files  7 passed (7)\n      Tests  39 passed (39)', 1900),
    { text: text('You are right: a limit of 0 was ignored. It now compares with `undefined`, and a test covers it.') },
  ],
};

export const RAIN = {
  matches: 'rain',
  steps: [
    think('The station writes one line per reading.', bash('tail -n 144 data/readings.csv | awk -F, \'{ sum += $4 } END { print sum }\'', '11.6', 22)),
    bash('systemctl --user status station.timer | head -3', '● station.timer - Read the weather station\n     Active: active (waiting)\n    Trigger: in 4min', 31),
    { text: text('11.6 mm of rain fell in the last 24 hours. The station is still reading every 10 minutes.') },
  ],
};

export const SORT_SHORT_FIRST = {
  matches: 'short',
  steps: [
    think(
      'Sort by length only when the limit is set or the screen is narrow? The simple rule is better: always short first.',
      read('src/TrailList.tsx', 'export function TrailList({ trails }: { trails: Trail[] }) {'),
    ),
    edit(
      'src/TrailList.tsx',
      'filterTrails(trails, filter).map(',
      'filterTrails(trails, filter).toSorted(byLength).map(',
      '- 16         {filterTrails(trails, filter).map((trail) => (\n+ 16         {filterTrails(trails, filter).toSorted(byLength).map((trail) => (',
    ),
    bash('npm test', ' Test Files  7 passed (7)\n      Tests  38 passed (38)', 1700),
    { text: text('Done. Short trails now come first, also without a limit. All tests pass.') },
  ],
};

const ELEVATION_HTML = `<!doctype html>
<meta charset="utf-8" />
<title>Ridge Loop</title>
<style>
  body { margin: 0; padding: 20px; font: 14px system-ui, sans-serif; background: #f7f8f4; color: #22301f }
  h1 { font-size: 18px; margin: 0 0 4px } p { margin: 0 0 16px; color: #55624f }
  svg { width: 100%; height: auto } .numbers { display: flex; gap: 24px; margin-top: 16px } b { display: block; font-size: 20px }
</style>
<h1>Ridge Loop</h1>
<p>Elevation along the trail</p>
<svg viewBox="0 0 400 150" role="img" aria-label="Elevation profile">
  <path d="M0 120 C40 112 60 96 90 84 S140 40 175 34 S230 62 260 58 S320 22 345 30 S390 96 400 118 V150 H0Z" fill="#b9cfa8" />
  <path d="M0 120 C40 112 60 96 90 84 S140 40 175 34 S230 62 260 58 S320 22 345 30 S390 96 400 118" fill="none" stroke="#4f7a3a" stroke-width="3" />
</svg>
<div class="numbers"><div><b>8.2 km</b>length</div><div><b>410 m</b>climb</div><div><b>2 h 50</b>on foot</div></div>
`;

const RELEASE_NOTES = `# Trail Map 2.4

## New
- Filter trails by length
- Elevation profile on every trail page

## Fixed
- Map tiles load again after a lost connection
`;

export const ELEVATION = {
  prompt: 'Make a small page with the elevation profile of Ridge Loop, and draft the release notes for 2.4.',
  steps: [
    think('The profile data is in the trail file.', bash('rg -n "ridge-loop" data', 'data/trails.json:214:    "id": "ridge-loop",', 18)),
    write('elevation.html', ELEVATION_HTML),
    write('RELEASE-NOTES.md', RELEASE_NOTES),
    { text: text('Both files are ready:\n\n- `elevation.html` draws the profile of Ridge Loop.\n- `RELEASE-NOTES.md` is a draft for 2.4.\n\nOpen the **Artifacts** tab to preview them.') },
  ],
};

const answerOnly = (prompt, answer, steps = []) => ({ prompt, steps: [...steps, { text: text(answer) }] });

const FILTER_QUESTION = answerOnly(
  'How does the trail list filter work today?',
  'There are two filters, both in `src/trails.ts`:\n\n- **Region** shows the trails of one region.\n- **Dogs allowed** hides trails where dogs must stay at home.',
  [read('src/trails.ts', 'export interface TrailFilter {')],
);

export const TILES = {
  prompt: 'Map tiles stay grey after the connection drops. Can you find out why?',
  steps: [
    bash('rg -n "onerror|retry" src/map', 'src/map/tiles.ts:48:  image.onerror = () => resolve(null)', 19),
    read('src/map/tiles.ts', 'export const TILE_SIZE = 256'),
    {
      text: text('A failed tile is stored as "empty" and never asked for again. There are two ways to fix it.'),
      then: call('ask_user_question', {
        questions: [
          {
            question: 'How should failed tiles be loaded again?',
            header: 'Map tiles',
            options: [
              { label: 'When the connection is back', description: 'Loads every failed tile once' },
              { label: 'When the user moves the map', description: 'No extra requests' },
            ],
          },
        ],
      }),
      output: 'Presented 1 question to the user in pi-web.',
      details: { awaitingChatReply: true, questionCount: 1 },
    },
  ],
};

export const SESSIONS = {
  studio: [
    { project: 'trail-map', name: 'Trail length filter', hoursAgo: 0.4, model: 'opus', runs: [FILTER_QUESTION, LENGTH_FILTER], applies: true, key: 'filter' },
    { project: 'trail-map', name: 'Grey map tiles', hoursAgo: 2.2, model: 'gpt', runs: [TILES], key: 'question' },
    { project: 'trail-map', name: 'Elevation page and release notes', hoursAgo: 5, model: 'opus', runs: [ELEVATION], key: 'artifacts' },
    { project: 'recipe-box', name: 'Import recipes from photos', hoursAgo: 7, model: 'gemini', runs: [answerOnly('Can we read recipes from photos?', 'Yes. The import can send each photo to the model and ask for a list of ingredients and steps.')] },
    { project: 'recipe-box', name: 'Shopping list by aisle', hoursAgo: 28, model: 'opus', runs: [answerOnly('Group the shopping list by aisle.', 'The list is grouped by aisle now, with "Other" at the end.')] },
    { project: 'assistant', name: 'Plan the week', hoursAgo: 25, model: 'gpt', runs: [answerOnly('What is on this week?', 'Three things: the dentist on Tuesday, the release of Trail Map 2.4 on Thursday, and dinner with Sam on Friday.')], key: 'assistant' },
  ],
  homelab: [
    { project: 'weather-station', name: 'Rain sensor readings', hoursAgo: 1.1, model: 'sonnet', runs: [answerOnly('Is the rain sensor working again?', 'Yes. It has sent a reading every 10 minutes since this morning.')], key: 'rain' },
    { project: 'weather-station', name: 'Chart for the hallway screen', hoursAgo: 30, model: 'sonnet', runs: [answerOnly('Make the chart easier to read from far away.', 'Bigger numbers, two colours, no grid lines.')] },
    { project: 'backups', name: 'Check last night’s backup', hoursAgo: 3.5, model: 'sonnet', runs: [answerOnly('Did the backup work?', 'Yes, it finished at 02:14 and the test restore worked.')] },
  ],
};

export const MODELS = {
  opus: { provider: 'anthropic', modelId: 'claude-opus-5-5', name: 'Claude Opus 5.5', contextWindow: 1_000_000 },
  sonnet: { provider: 'anthropic', modelId: 'claude-sonnet-5-5', name: 'Claude Sonnet 5.5', contextWindow: 1_000_000 },
  gpt: { provider: 'openai', modelId: 'gpt-5.5', name: 'GPT-5.5', contextWindow: 272_000 },
  gemini: { provider: 'google', modelId: 'gemini-3.8-flash', name: 'Gemini 3.8 Flash', contextWindow: 1_000_000 },
};

// One session that hands work to two others. The commands really run, so the
// sessions that appear in the video are real ones.
const really = (command) => bash(command, '', 0, { really: true });
const startHelper = (folder, name, task) => ({ sessionId }) =>
  really(
    `pi-web-ctl session new --project ~/code/${folder} --name "${name}" --like current --message "${task} Do not merge. When you are done, send a short report to session ${sessionId}, with --queue."`,
  );
const report = (text) => ({ prompt }) =>
  really(`pi-web-ctl session send ${prompt.match(/\S+\.jsonl/)[0]} --queue --message "${text}"`);

export const HAND_OUT = {
  prompt:
    'Two jobs for release 2.4: load failed map tiles again, and write a help page about offline maps. Start a session for each, in its own worktree. Check their work and report to me.',
  matches: 'Two jobs for release',
  steps: [
    think(
      'The jobs do not depend on each other. Each gets its own folder and branch, so that they cannot overwrite each other.',
      really('git worktree add -q -b retry-tiles ../trail-map-tiles main && git worktree add -q -b offline-help ../trail-map-help main && git worktree list'),
    ),
    startHelper('trail-map-tiles', 'Load failed tiles again', 'Map tiles stay grey after a lost connection. Load failed tiles again when it is back, with a test.'),
    startHelper('trail-map-help', 'Help page: offline maps', 'Write docs/offline-maps.md, a short help page about using maps offline.'),
    { text: text('Two sessions are working, each in its own worktree. I check their work when they report.') },
  ],
};
const TILES_HELPER = {
  matches: 'Map tiles stay grey',
  steps: [
    read('src/map/tiles.ts', 'export const TILE_SIZE = 256'),
    write('src/map/retry.ts', "addEventListener('online', () => loadFailedTiles())\n"),
    bash('npm test', ' Test Files  7 passed (7)\n      Tests  39 passed (39)', 5200),
    report('Report from Load failed tiles again: tiles load again when the connection is back. Branch retry-tiles, 39 tests pass.'),
    { text: text('Done, and reported.') },
  ],
};
const HELP_HELPER = {
  matches: 'docs/offline-maps.md, a short',
  steps: [
    bash('rg -n "offline" src docs', 'src/map/tiles.ts:12:// Saved regions work offline.', 1500),
    write('docs/offline-maps.md', '# Use maps offline\n\nOpen a region and choose **Save for offline**.\n'),
    bash('npm run lint:docs', 'docs/offline-maps.md: no problems', 9500),
    report('Report from Help page: the page about offline maps is ready. Branch offline-help, one new file.'),
    { text: text('Done, and reported.') },
  ],
};
const CHECK_TILES = {
  matches: 'Report from Load failed tiles',
  steps: [
    bash('git -C ../trail-map-tiles status --short && npm --prefix ../trail-map-tiles test', '?? src/map/retry.ts\n Tests  39 passed (39)', 900),
    { text: text('The tiles fix is checked: the tests pass here too. Still waiting for the help page.') },
  ],
};
const CHECK_HELP = {
  matches: 'Report from Help page',
  steps: [
    bash('cat ../trail-map-help/docs/offline-maps.md', '# Use maps offline', 700),
    {
      text: text('Both jobs are done, and I checked them:\n\n- **Map tiles** load again after a lost connection. Branch `retry-tiles`, 39 tests pass.\n- **Help page** about offline maps. Branch `offline-help`.\n\nNothing is merged. Should I open the two pull requests?'),
    },
  ],
};

export const LIVE_RUNS = [
  HAND_OUT,
  CHECK_TILES,
  CHECK_HELP,
  TILES_HELPER,
  HELP_HELPER,
  REVIEW_FIX,
  RAIN,
  SORT_SHORT_FIRST,
  { ...LENGTH_FILTER, matches: 'filter' },
];
