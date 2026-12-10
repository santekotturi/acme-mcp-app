import { describe, expect, it } from 'vitest';
import { CapabilityError, createMemoryStore, registry, seedOrders, type CapabilityContext, type LateOrders } from '../src/index.ts';

const NOW = new Date('2026-12-10T17:00:00Z');
const ctx = (roles: string[]): CapabilityContext & { store: ReturnType<typeof createMemoryStore> } => ({
  principal: { id: 'u1', email: 'ana@acme.example', roles },
  store: createMemoryStore(seedOrders(NOW)),
  now: () => NOW,
  via: 'cli',
});

describe('registry', () => {
  it('reads run straight away', async () => {
    const r = await registry.invoke(ctx(['viewer']), 'orders.late', {});
    expect(r.status).toBe('ok');
    const out = (r as { output: LateOrders }).output;
    expect(out.count).toBeGreaterThan(0);
    expect(out.orders.every((o) => o.daysLate >= 1)).toBe(true);
  });

  it('a change returns its preview and writes nothing until confirmed', async () => {
    const c = ctx(['support']);
    const [first] = (await c.store.listOrders()).filter((o) => o.status !== 'refunded');
    const pending = await registry.invoke(c, 'orders.refund', { orderId: first!.id });
    expect(pending.status).toBe('needs_confirmation');
    expect((pending as { preview: string }).preview).toContain(first!.id);
    expect((await c.store.getOrder(first!.id))!.status).toBe(first!.status);
    expect(c.store.audit).toHaveLength(0);

    const done = await registry.invoke(c, 'orders.refund', { orderId: first!.id }, { confirmed: true });
    expect(done.status).toBe('ok');
    expect((await c.store.getOrder(first!.id))!.status).toBe('refunded');
    expect(c.store.audit).toHaveLength(1);
  });

  it('refuses a caller without the role before reading the input', async () => {
    await expect(registry.invoke(ctx(['viewer']), 'orders.refund', { nonsense: true })).rejects.toMatchObject({ code: 'forbidden' });
  });

  it('refuses bad input with a readable message', async () => {
    const err = await registry.invoke(ctx(['admin']), 'orders.refund', { orderId: '42' }).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(CapabilityError);
    expect((err as CapabilityError).code).toBe('invalid_input');
  });

  it('search only offers what the caller may run', () => {
    expect(registry.search('refund', ['viewer'])).toHaveLength(0);
    expect(registry.search('refund', ['support']).map((c) => c.name)).toEqual(['orders.refund']);
  });
});
