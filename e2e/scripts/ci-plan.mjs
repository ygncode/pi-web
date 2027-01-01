// Decides which tests a CI run has, and in which shard. Used by .github/workflows/ci.yml;
// docs/dev/e2e-testing.md says what a pull request runs, and why.
//
//   node ci-plan.mjs plan LIST.json OUT_DIR    LIST.json is `playwright test --list --reporter=json`
//   node ci-plan.mjs check PLAN.json REPORT.json    fails unless every planned test has a result
//   node ci-plan.mjs times REPORT.json    prints the time of each spec in each setup
//
// `plan` reads from the environment: ALL_SETUPS ("true"), CHANGED_FILES (one per line) and
// TIMES_FILE (output of `times`; may be missing, then the shards are only less even).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const PULL_REQUEST_SETUPS = ["Desktop Chrome", "iPad landscape"];
// Neither of those has the phone layout. These specs have tests that run only there.
const PHONE_SETUP = "Mobile Safari";
const PHONE_SPECS = [
  "diff-files.spec.ts",
  "mobile-layout.spec.ts",
  "previews.spec.ts",
  "session-sidebar-persist.spec.ts",
  "sheet-close.spec.ts",
  "terminal.spec.ts",
  "version-mobile.spec.ts",
];
// A change here can affect every test in every setup.
const AFFECTS_ALL_SETUPS =
  /^(\.github\/workflows\/ci\.yml|e2e\/(playwright\.config\.ts|package(-lock)?\.json|global-[^/]+|scripts\/ci-plan\.mjs))$/;
const MAX_SHARDS = 12;
const MINUTES_PER_SHARD = 12; // of tests, four of which run at once
const UNKNOWN_TEST_MS = 3000;

const runsOnPullRequests = (setup, file) =>
  PULL_REQUEST_SETUPS.includes(setup) || (setup === PHONE_SETUP && PHONE_SPECS.includes(file));

const readJSON = (path) => JSON.parse(readFileSync(path, "utf8"));

/** Every test of a Playwright JSON report, once per setup. */
function testsOf({ suites }) {
  const list = (suite, titles) => [
    ...(suite.specs ?? []).flatMap(({ file, title, tests }) =>
      tests.map((test) => ({
        setup: test.projectName,
        file,
        name: [...titles, title].join(" › "),
        results: test.results,
      })),
    ),
    ...(suite.suites ?? []).flatMap((child) => list(child, [...titles, child.title])),
  ];
  return suites.flatMap((suite) => list(suite, []));
}

const unitOf = ({ setup, file }) => `[${setup}] › ${file}`;
const idOf = (test) => `${unitOf(test)} › ${test.name}`;

function plan(listFile, outDir) {
  const changed = (process.env.CHANGED_FILES ?? "").split("\n").filter(Boolean);
  const isFull = process.env.ALL_SETUPS === "true" || changed.some((file) => AFFECTS_ALL_SETUPS.test(file));
  const listed = testsOf(readJSON(listFile));
  for (const [what, names, known] of [
    ["setup", [...PULL_REQUEST_SETUPS, PHONE_SETUP], listed.map(({ setup }) => setup)],
    ["spec", PHONE_SPECS, listed.map(({ file }) => file)],
  ]) {
    const missing = names.filter((name) => !known.includes(name));
    if (missing.length) throw new Error(`ci-plan.mjs names a ${what} that does not exist: ${missing}`);
  }
  const tests = listed.filter(
    ({ setup, file }) =>
      isFull || runsOnPullRequests(setup, file) || changed.includes(`e2e/tests/${file}`),
  );

  // A spec stays in one piece per setup: some run their tests in order.
  const times = existsSync(process.env.TIMES_FILE ?? "") ? readJSON(process.env.TIMES_FILE) : {};
  const units = new Map();
  for (const test of tests) units.set(unitOf(test), (units.get(unitOf(test)) ?? 0) + 1);
  const weighed = [...units]
    .map(([unit, count]) => ({ unit, ms: times[unit] ?? count * UNKNOWN_TEST_MS }))
    .sort((a, b) => b.ms - a.ms || (a.unit < b.unit ? -1 : 1));
  const minutes = weighed.reduce((sum, { ms }) => sum + ms, 0) / 60_000;
  const count = Math.min(MAX_SHARDS, Math.ceil(minutes / MINUTES_PER_SHARD));
  const shards = Array.from({ length: count }, () => ({ ms: 0, units: [] }));
  for (const { unit, ms } of weighed) {
    const emptiest = shards.reduce((a, b) => (b.ms < a.ms ? b : a));
    emptiest.units.push(unit);
    emptiest.ms += ms;
  }

  mkdirSync(outDir, { recursive: true });
  shards.forEach(({ units }, i) => writeFileSync(join(outDir, `shard-${i + 1}.txt`), units.join("\n") + "\n"));
  writeFileSync(join(outDir, "plan.json"), JSON.stringify(tests.map(idOf)));

  const all = changed.filter((file) => units.has(`[Desktop Firefox] › ${file.replace("e2e/tests/", "")}`));
  const setups = isFull
    ? "All browser setups."
    : `**Not all browser setups:** ${PULL_REQUEST_SETUPS.join(" and ")}, and ${PHONE_SPECS.length} specs in ${PHONE_SETUP}. ` +
      `Changed specs in every setup: ${all.join(", ") || "none"}. The label \`full-ci\` runs everything; main always does.`;
  return { shards: shards.map((_, i) => i + 1), summary: `${setups} ${tests.length} of ${listed.length} tests, in ${count} shards.` };
}

function check(planFile, reportFile) {
  const withResult = testsOf(readJSON(reportFile)).filter(({ results }) => results.length > 0);
  const reported = new Set(withResult.map(idOf));
  const planned = readJSON(planFile);
  const missing = planned.filter((id) => !reported.has(id));
  if (planned.length === 0 || missing.length) {
    console.error(`${missing.length} of ${planned.length} planned tests have no result:`);
    console.error(missing.slice(0, 50).join("\n"));
    process.exit(1);
  }
  console.log(`All ${planned.length} planned tests have a result.`);

  // Of a full run: a new spec for phones only belongs in PHONE_SPECS.
  const ran = withResult.filter(({ results }) => results.some(({ status }) => status !== "skipped"));
  const nameOf = ({ file, name }) => `${file} › ${name}`;
  const onPullRequests = new Set(
    ran.filter(({ setup, file }) => runsOnPullRequests(setup, file)).map(nameOf),
  );
  const neverThere = [...new Set(ran.map(nameOf))].filter((name) => !onPullRequests.has(name));
  if (neverThere.length === 0) return;
  console.log("\nNot run on pull requests that leave the spec as it is:\n");
  for (const name of neverThere) console.log(`- ${name}`);
}

function times(reportFile) {
  const sums = {};
  for (const test of testsOf(readJSON(reportFile))) {
    const ms = test.results.reduce((sum, { duration }) => sum + duration, 0);
    sums[unitOf(test)] = (sums[unitOf(test)] ?? 0) + ms;
  }
  return sums;
}

const [command, ...files] = process.argv.slice(2);
if (command === "plan") {
  const { shards, summary } = plan(...files);
  console.log(`shards=${JSON.stringify(shards)}`);
  console.log(`summary=${summary}`);
} else if (command === "check") check(...files);
else if (command === "times") console.log(JSON.stringify(times(...files)));
else throw new Error(`unknown command: ${command}`);
