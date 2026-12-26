// Usage: node ci-summary.mjs REPORT.json  (Playwright's JSON report)
// Prints the counts and every failed or flaky test as Markdown.
import { readFileSync } from "node:fs";

const { stats, suites } = JSON.parse(readFileSync(process.argv[2], "utf8"));

function listTests(suite) {
  return [
    ...(suite.specs ?? []).flatMap((spec) =>
      spec.tests.map((test) => ({
        status: test.status,
        name: `[${test.projectName}] ${spec.file}:${spec.line} ${spec.title}`,
      })),
    ),
    ...(suite.suites ?? []).flatMap(listTests),
  ];
}

const tests = suites.flatMap(listTests);
console.log(
  `${stats.expected} passed, ${stats.unexpected} failed, ${stats.flaky} flaky, ${stats.skipped} skipped`,
);
for (const [status, heading] of [
  ["unexpected", "Failed"],
  ["flaky", "Flaky (passed on retry)"],
]) {
  const names = tests.filter((test) => test.status === status).map((test) => test.name);
  if (names.length === 0) continue;
  console.log(`\n### ${heading}\n\n\`\`\`text\n${names.join("\n")}\n\`\`\``);
}
