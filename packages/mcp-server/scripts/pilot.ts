// Used in the isolated scaffold test only. No external requests or actual credentials.
import assert from 'node:assert/strict';
import { createMemoryStore } from '@acme/core';
import { createApp } from '../src/app.ts';
import { loadConfig } from '../src/config.ts';
import { memoryKV } from '../src/grants.ts';
const sales = crypto.randomUUID();
const viewer = crypto.randomUUID();
const config = loadConfig({
  AUTH_MODE: 'token',
  ACME_API_TOKENS: sales + '|sales@example.org|sales;' + viewer + '|user@example.org|viewer',
  COMPANY_API_URL: 'https://source.example.org',
  COMPANY_API_TOKEN: crypto.randomUUID(),
  CARD_SECRET: crypto.randomUUID(),
});
const app = createApp({ config, store: createMemoryStore([]), html: '', kv: memoryKV(), log: () => {} });
let calls = 0;
globalThis.fetch = async (url, init) => {
  calls++;
  assert.equal(String(url), 'https://source.example.org/v1/top?period=current');
  assert.equal(new Headers(init?.headers).get('x-mcp-subject'), 'sales%40example.org');
  return Response.json([{ label: 'Support', value: 98 }]);
};
async function rpc(token: string, method: string, params: object) {
  const response = await app.fetch(
    new Request('https://tools.example.org/mcp', {
      method: 'POST',
      headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
    }),
  );
  assert.equal(response.status, 200);
  return (await response.json()).result;
}
const list = async (token: string) => (await rpc(token, 'tools/list', {})).tools.map((tool: { name: string }) => tool.name);
assert.ok((await list(sales)).includes('metric_top'));
assert.ok(!(await list(viewer)).includes('metric_top'));
assert.ok(!(await list(sales)).includes('late_orders'));
assert.ok(!(await list(sales)).includes('confirm_capability'));
const run = (name: string) => rpc(viewer, 'tools/call', { name: 'run_capability', arguments: { name } });
for (const name of ['metric.top', 'metric.count', 'orders.late']) assert.equal((await run(name)).isError, true);
assert.equal(calls, 0);
const card = await rpc(sales, 'tools/call', { name: 'metric_top', arguments: {} });
assert.equal(card._meta['acme/view'].data.rows[0].value, 98);
assert.equal(card._meta['acme/view'].sample, false);
assert.equal(calls, 1);
