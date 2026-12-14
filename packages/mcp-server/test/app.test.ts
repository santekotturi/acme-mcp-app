import { createMemoryStore, seedOrders } from '@acme/core';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.ts';
import { loadConfig } from '../src/config.ts';
import { memoryKV } from '../src/grants.ts';

const TOKEN = 'abcdefghijklmnopqrstuvwxyz0123';
const config = loadConfig({ AUTH_MODE: 'token', MCP_CATALOG: 'demo', ACME_API_TOKENS: `${TOKEN}|ana@acme.example|support`, CARD_SECRET: 'x'.repeat(40) });

const rpc = (method: string, params: unknown, headers: Record<string, string> = {}) =>
  new Request('https://mcp.acme.example/mcp', {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', 'mcp-protocol-version': '2025-06-18', authorization: `Bearer ${TOKEN}`, ...headers },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  });

const call = async (app: ReturnType<typeof createApp>, name: string, args: unknown) =>
  ((await (await app.fetch(rpc('tools/call', { name, arguments: args }))).json()) as { result: { structuredContent?: Record<string, unknown>; isError?: boolean } }).result;

describe('the fetch handler', () => {
  const store = createMemoryStore(seedOrders(new Date()));

  it('asks for sign-in, then answers', async () => {
    const app = createApp({ config, store, kv: memoryKV(), html: '<html></html>' });
    const anon = await app.fetch(new Request('https://mcp.acme.example/mcp', { method: 'POST', body: '{}' }));
    expect(anon.status).toBe(401);
    expect(anon.headers.get('www-authenticate')).toContain('Bearer');
    const res = await app.fetch(rpc('tools/list', {}));
    expect(res.status).toBe(200);
    const { result } = (await res.json()) as { result: { tools: { name: string }[] } };
    expect(result.tools.map((t) => t.name)).toContain('late_orders');
  });

  it('refuses a browser origin it does not know', async () => {
    const app = createApp({ config, store, kv: memoryKV(), html: '' });
    expect((await app.fetch(rpc('tools/list', {}, { origin: 'https://evil.example' }))).status).toBe(403);
  });

  it('two instances sharing one KV act as one server', async () => {
    // What Lambda, Workers or several containers look like: the confirmation is made on one and spent on another.
    const kv = memoryKV();
    const a = createApp({ config, store, kv, html: '' });
    const b = createApp({ config, store, kv, html: '' });
    const [order] = (await store.listOrders()).filter((o) => o.status !== 'refunded');
    const held = await call(a, 'run_capability', { name: 'orders.refund', input: { orderId: order!.id } });
    const done = await call(b, 'confirm_capability', { confirmationId: held.structuredContent!.confirmationId });
    expect(done.isError).toBeFalsy();
    expect((await store.getOrder(order!.id))!.status).toBe('refunded');
    const again = await call(a, 'confirm_capability', { confirmationId: held.structuredContent!.confirmationId });
    expect(again.isError).toBe(true);
  });
});
