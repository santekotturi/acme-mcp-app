import { createMemoryStore, seedOrders, type Principal } from '@acme/core';
import { VIEW_META_KEY, type AcmeView } from '@acme/ui/view';
import { Client } from '@modelcontextprotocol/client';
import { EXTENSION_ID, RESOURCE_MIME_TYPE } from '@modelcontextprotocol/ext-apps/server';
import { InMemoryTransport } from '@modelcontextprotocol/server';
import { describe, expect, it } from 'vitest';
import { loadConfig } from '../src/config.ts';
import { createGrants, memoryKV } from '../src/grants.ts';
import { createAcmeServer } from '../src/server.ts';

const NOW = new Date('2026-12-10T17:00:00Z');
const config = loadConfig({ AUTH_MODE: 'none' });

async function connect(roles: string[], store = createMemoryStore(seedOrders(NOW))) {
  const principal: Principal = { id: 'u1', email: 'ana@acme.example', roles };
  const server = createAcmeServer({ principal, store, now: () => NOW, grants: createGrants(memoryKV(), config.cardSecret), ui: { html: '<html>card</html>' } });
  const client = new Client({ name: 'test', version: '0' }, { capabilities: { extensions: { [EXTENSION_ID]: { mimeTypes: [RESOURCE_MIME_TYPE] } } } });
  const [a, b] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(a), client.connect(b)]);
  return { client, store };
}

type OrdersView = Extract<AcmeView, { kind: 'late_orders' }>;
const firstText = (r: { content?: unknown }): string => ((r.content as { text: string }[])[0]?.text ?? '');

describe('late_orders card', () => {
  it('gives the model a short note and the card every row', async () => {
    const { client } = await connect(['support']);
    const r = await client.callTool({ name: 'late_orders', arguments: {} });
    const view = (r._meta as Record<string, OrdersView>)[VIEW_META_KEY]!;
    expect(view.kind).toBe('late_orders');
    expect(view.data.orders.length).toBeGreaterThan(10);
    // The point of the card: what the model reads stays small however many rows there are.
    expect(firstText(r).length).toBeLessThan(400);
    expect(JSON.stringify(r.structuredContent).length).toBeLessThan(400);
    expect(Object.keys(view.refundTokens)).toHaveLength(view.data.orders.length);
  });

  it('binds to the UI resource, and the resource serves the built HTML', async () => {
    const { client } = await connect(['viewer']);
    const { tools } = await client.listTools();
    const late = tools.find((t) => t.name === 'late_orders')!;
    expect((late._meta as { ui: { resourceUri: string } }).ui.resourceUri).toBe('ui://acme/app.html');
    const res = await client.readResource({ uri: 'ui://acme/app.html' });
    expect(res.contents[0]).toMatchObject({ mimeType: RESOURCE_MIME_TYPE, text: '<html>card</html>' });
  });

  it('shows no Refund buttons to someone without the role', async () => {
    const { client } = await connect(['viewer']);
    const r = await client.callTool({ name: 'late_orders', arguments: {} });
    expect((r._meta as Record<string, OrdersView>)[VIEW_META_KEY]!.refundTokens).toEqual({});
  });
});

describe('the Refund button', () => {
  it('refunds with the token the card was drawn with, once', async () => {
    const { client, store } = await connect(['support']);
    const r = await client.callTool({ name: 'late_orders', arguments: {} });
    const view = (r._meta as Record<string, OrdersView>)[VIEW_META_KEY]!;
    const id = view.data.orders[0]!.id;
    const click = { name: 'order_refund', arguments: { orderId: id, token: view.refundTokens[id]! } };

    const ok = await client.callTool(click);
    expect(ok.isError).toBeFalsy();
    expect((await store.getOrder(id))!.status).toBe('refunded');
    expect(store.audit[0]).toMatchObject({ capability: 'orders.refund', via: 'card' });

    const again = await client.callTool(click);
    expect(again.isError).toBe(true);
  });

  it('refuses a token minted for a different order', async () => {
    const { client } = await connect(['support']);
    const r = await client.callTool({ name: 'late_orders', arguments: {} });
    const view = (r._meta as Record<string, OrdersView>)[VIEW_META_KEY]!;
    const [a, b] = view.data.orders;
    const res = await client.callTool({ name: 'order_refund', arguments: { orderId: b!.id, token: view.refundTokens[a!.id]! } });
    expect(res.isError).toBe(true);
  });
});

describe('capabilities for agents', () => {
  it('a change waits for confirm_capability', async () => {
    const { client, store } = await connect(['support']);
    const [order] = (await store.listOrders()).filter((o) => o.status !== 'refunded');
    const run = await client.callTool({ name: 'run_capability', arguments: { name: 'orders.refund', input: { orderId: order!.id } } });
    const { confirmationId, status } = run.structuredContent as { confirmationId: string; status: string };
    expect(status).toBe('needs_confirmation');
    expect((await store.getOrder(order!.id))!.status).not.toBe('refunded');

    await client.callTool({ name: 'confirm_capability', arguments: { confirmationId } });
    expect((await store.getOrder(order!.id))!.status).toBe('refunded');
  });

  it('says why when the person lacks the role', async () => {
    const { client } = await connect(['viewer']);
    const r = await client.callTool({ name: 'run_capability', arguments: { name: 'orders.refund', input: { orderId: 'ORD-10400' } } });
    expect(r.isError).toBe(true);
    expect(firstText(r)).toContain('support');
  });
});

describe('sales report', () => {
  it('uses one UI resource for the sales brief and selects the layout from the tool arguments', async () => {
    const { client } = await connect(['sales']);
    try {
      const { tools } = await client.listTools();
      const sales = tools.find(t => t.name === 'sales_regions');
      expect(sales?._meta).toMatchObject({ ui: { resourceUri: 'ui://acme/app.html' } });
      const cases = {
        regions: ['metrics', 'map', 'ranking'],
        scenario: ['simulator'],
        attention: ['heatmap'],
        accounts: ['customers'],
        drafts: ['editor'],
      };
      for (const [focus, blocks] of Object.entries(cases)) {
        const result = await client.callTool({ name: 'sales_regions', arguments: { quarter: '2026-Q3', focus } });
        expect(result._meta).toMatchObject({
          'acme/view': { kind: 'report', sample: true, data: { explorer: { focus, layouts: { [focus]: blocks } } } },
        });
      }
    } finally {
      await client.close();
    }
  });

  it('keeps rows out of model output on both routes', async () => {
    const { client } = await connect(['sales']);
    const card = await client.callTool({ name: 'sales_regions', arguments: { quarter: '2026-Q3' } });
    expect(card.isError).toBeFalsy();
    expect(firstText(card)).toContain('West leads at $482,000');
    expect(firstText(card).length).toBeLessThan(400);
    expect(JSON.stringify(card._meta)).toContain('Seattle');
    const generic = await client.callTool({ name: 'run_capability', arguments: { name: 'sales.regions' } });
    for (const result of [card, generic]) {
      expect(JSON.stringify([result.content, result.structuredContent])).not.toContain('Seattle');
      expect(result.structuredContent).toMatchObject({ count: 4 });
    }
    await client.close();
  });

  it('composes views from the question and keeps monthly data in the card', async () => {
    const { client } = await connect(['sales']);
    const ask = (args: Record<string, unknown>) => client.callTool({ name: 'sales_regions', arguments: args });
    const growth = await ask({ focus: 'growth', include: 'table' });
    const cities = await ask({ focus: 'cities' });
    const read = (res: typeof growth) => (res._meta as Record<string, Extract<AcmeView, { kind: 'report' }>>)[VIEW_META_KEY]!.data.explorer!;
    expect(read(growth).layouts.growth).toEqual(['metrics', 'trend', 'table']);
    expect(read(cities).layouts.growth).toEqual(['metrics', 'trend']);
    expect(read(cities).layouts.cities).toEqual(['map', 'mix', 'table', 'insight']);
    expect(read(cities).snapshot).toEqual(read(growth).snapshot);
    expect(read(cities).snapshot.westSeries).toMatchObject({value: 482, previous: 400, delta: 82});
    expect(firstText(growth)).toContain('20.5%');
    expect(firstText(cities)).toContain('95%');
    expect(JSON.stringify([cities.content, cities.structuredContent])).not.toContain('prior');
    expect(read(await ask({focus:'cities',include:'table'})).layouts.cities).toEqual(['map','mix','table','insight']);
    expect(read(await ask({focus:'scenario',blocks:['insight','simulator','insight']})).layouts.scenario).toEqual(['insight','simulator']);
    expect((await ask({blocks:['script']})).isError).toBe(true);
    expect((await ask({blocks:[]})).isError).toBe(true);
    for(const focus of ['attention','accounts','drafts','scenario']){
      const result=await ask({focus});
      expect(read(result).focus).toBe(focus);
      expect(JSON.stringify([result.content,result.structuredContent])).not.toContain('Cedar Supply');
    }
    expect((await ask({include:'unregistered'})).isError).toBe(true);
    expect((await ask({role:'admin'})).isError).toBe(true);
    await client.close();
  });

  it('omits unauthorized reports from discovery and refuses direct invocation', async () => {
    const { client } = await connect(['viewer']);
    expect((await client.listTools()).tools.map(t => t.name)).not.toContain('sales_regions');
    const generic = await client.callTool({ name: 'run_capability', arguments: { name: 'sales.regions' } });
    expect(generic.isError).toBe(true);
    await client.close();
  });
});
