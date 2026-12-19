// Turn the Newman JSON report plus the data file into a per-row summary.
// Each row of data/bookings.csv is one iteration: a POST followed by a GET.
import { readFileSync, writeFileSync } from 'node:fs';

const report = JSON.parse(readFileSync('results/newman-report.json', 'utf8'));
const csv = readFileSync('data/bookings.csv', 'utf8').replace(/\r/g, '').trim().split('\n');
const header = csv[0].split(',');
const rows = csv.slice(1).map((line) => {
  // naive CSV split is fine here: no field contains a comma
  const cells = line.split(',');
  return Object.fromEntries(header.map((k, i) => [k, cells[i] ?? '']));
});

const executions = report.run.executions;
const assertions = report.run.stats.assertions;
const out = [];

out.push('# Run summary');
out.push('');
out.push(`Generated from the last Newman run: ${executions.length / 2} rows of data, ${assertions.total} assertions, ${assertions.failed} failed.`);
out.push('');
out.push('| Case | Scenario | Expected | Actual | Outcome | Finding |');
out.push('| --- | --- | --- | --- | --- | --- |');

let gaps = 0;
rows.forEach((row, i) => {
  const post = executions[i * 2];
  const get = executions[i * 2 + 1];
  const actual = post?.response?.code ?? 'no response';
  const expected = Number(row.expected_status);
  const matches = actual === expected;
  if (!matches) gaps += 1;
  const outcome = matches ? 'as expected' : (actual >= 500 ? 'crash' : 'accepted anyway');
  const finding = matches ? (row.finding || '-') : row.finding;
  out.push(`| ${row.case_id} | ${row.scenario} | ${expected} | ${actual} | ${outcome} | ${finding || '-'} |`);
});

out.push('');
out.push(`Rows where the API did not do what the row asked for: ${gaps} of ${rows.length}.`);
out.push('');
out.push('Response times in this run: ' + executions.map((e) => e.response?.responseTime).filter(Boolean).join(' ms, ') + ' ms.');
out.push('');
writeFileSync('results/summary.md', out.join('\n'));
console.log(out.join('\n'));
