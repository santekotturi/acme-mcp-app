// Count the visible payloads in fixed example turns. No API call, credentials or billing data.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { createMemoryStore } from '@acme/core';
import { Client } from '@modelcontextprotocol/client';
import { EXTENSION_ID, RESOURCE_MIME_TYPE } from '@modelcontextprotocol/ext-apps/server';
import { InMemoryTransport } from '@modelcontextprotocol/server';
import { countTokens } from 'gpt-tokenizer/encoding/o200k_base';
import { loadConfig } from '../src/config.ts';
import { createGrants, memoryKV } from '../src/grants.ts';
import { createAcmeServer } from '../src/server.ts';

const question = 'Show Q3 sales by region.';
const cli = (verb: string) => {
  const args = ['sales', verb, '--quarter', '2026-Q3'];
  const response = execFileSync(process.execPath, [resolve(import.meta.dirname, '../../cli/bin/acme.mjs'), ...args], {
    encoding: 'utf8',
    env: { ...process.env, ACME_ROLES: 'sales', ACME_USER: 'demo@example.org' },
  });
  return { command: 'acme ' + args.join(' '), response };
};
const raw = cli('list');
const summary = cli('regions');
const config = loadConfig({ AUTH_MODE: 'none' });
const server = createAcmeServer({
  principal: { id: 'demo', email: 'demo@example.org', roles: ['sales'] },
  store: createMemoryStore([]),
  grants: createGrants(memoryKV(), config.cardSecret),
  ui: { html: '' },
});
const client = new Client(
  { name: 'benchmark', version: '1' },
  {
    capabilities: { extensions: { [EXTENSION_ID]: { mimeTypes: [RESOURCE_MIME_TYPE] } } },
  },
);
const [a, b] = InMemoryTransport.createLinkedPair();
await Promise.all([server.connect(a), client.connect(b)]);
const call = { name: 'sales_regions', arguments: { quarter: '2026-Q3', focus: 'regions' } };
const { content, structuredContent, _meta } = await client.callTool(call).finally(() => client.close());
const rows = raw.response.trimEnd().split('\n').slice(2);
const totals = new Map<string, number>();
for (const row of rows) {
  const match = row.match(/^\d+\s+(\w+)\s+\w+\s+\$(\d+)\.(\d\d)$/);
  assert(match);
  const region = match[1]!;
  totals.set(region, (totals.get(region) ?? 0) + Number(match[2]) * 100 + Number(match[3]));
}
const report = (_meta?.['acme/view'] as { data: { rows: { label: string; value: number }[] } }).data;
assert.equal(totals.size, report.rows.length);
for (const { label, value } of report.rows) assert.equal(totals.get(label), value * 100);
assert.equal(report.rows[0]?.label, 'West');
assert.equal(report.rows[0]?.value, 482000);
const answer = 'West led Q3 with $482,000.';
const table = [
  '| Region | Net sales |',
  '|---|---:|',
  ...report.rows.map((r) => '| ' + r.label + ' | $' + r.value.toLocaleString('en-US') + ' |'),
].join('\n');
function turn(command: string, result: string, reply: string) {
  const input = countTokens(question) + countTokens(result);
  const output = countTokens(command) + countTokens(reply);
  return { input, output, total: input + output };
}
const rawCli = turn(raw.command, raw.response, answer + '\n\n' + table);
const groupedCli = turn(summary.command, summary.response, answer + '\n\n' + table);
const app = turn(JSON.stringify(call), JSON.stringify({ content, structuredContent }), answer);
const reduction = 100 * (1 - app.total / rawCli.total);
console.log(
  JSON.stringify(
    {
      encoding: 'o200k_base',
      question,
      rows: rows.length,
      rawCli,
      groupedCli,
      app,
      reduction: Number(reduction.toFixed(2)),
    },
    null,
    2,
  ),
);
