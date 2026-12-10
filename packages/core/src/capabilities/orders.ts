import { z } from 'zod';
import { defineCapability } from '../define.ts';
import { money, textTable } from '../format.ts';
import { CapabilityError } from '../registry.ts';
import type { Order, OrderStatus } from '../store/types.ts';

const DAY = 86_400_000;
const OPEN: ReadonlySet<OrderStatus> = new Set(['label_made', 'in_transit', 'held_at_hub', 'exception']);

export interface LateOrder {
  readonly id: string;
  readonly customer: string;
  readonly warehouse: string;
  readonly carrier: string;
  readonly status: OrderStatus;
  readonly total: number;
  readonly daysLate: number;
}

export interface LateOrders {
  readonly asOf: string;
  readonly warehouse: string | null;
  readonly count: number;
  readonly atRisk: number;
  readonly byWarehouse: readonly { readonly warehouse: string; readonly count: number }[];
  readonly orders: readonly LateOrder[];
}

/** An order is late when it is still open after the date we promised. */
export function lateOrders(orders: readonly Order[], now: Date, warehouse?: string): LateOrders {
  const late = orders
    .filter((o) => OPEN.has(o.status) && Date.parse(o.promisedAt) < now.getTime())
    .filter((o) => !warehouse || o.warehouse.toLowerCase() === warehouse.toLowerCase())
    .map((o) => ({
      id: o.id,
      customer: o.customer,
      warehouse: o.warehouse,
      carrier: o.carrier,
      status: o.status,
      total: o.total,
      daysLate: Math.max(1, Math.floor((now.getTime() - Date.parse(o.promisedAt)) / DAY)),
    }))
    .sort((a, b) => b.daysLate - a.daysLate || a.id.localeCompare(b.id));
  const counts = new Map<string, number>();
  for (const o of late) counts.set(o.warehouse, (counts.get(o.warehouse) ?? 0) + 1);
  return {
    asOf: now.toISOString(),
    warehouse: warehouse ?? null,
    count: late.length,
    atRisk: Math.round(late.reduce((sum, o) => sum + o.total, 0) * 100) / 100,
    byWarehouse: [...counts].map(([w, count]) => ({ warehouse: w, count })).sort((a, b) => b.count - a.count),
    orders: late,
  };
}

export const ordersLate = defineCapability({
  name: 'orders.late',
  description: 'Orders still open after their promised delivery date, oldest first, with counts by warehouse.',
  input: z.object({
    warehouse: z.string().trim().min(1).optional().describe('Only this warehouse, e.g. "Reno".'),
  }),
  effect: 'read',
  handler: async (ctx, input) => lateOrders(await ctx.store.listOrders(), ctx.now(), input.warehouse),
  format: (r) =>
    [
      `${r.count} late orders${r.warehouse ? ` from ${r.warehouse}` : ''}, ${money(r.atRisk)} at risk.`,
      '',
      textTable(
        ['Order', 'Customer', 'Warehouse', 'Carrier', 'Status', 'Late', 'Total'],
        r.orders.map((o) => [o.id, o.customer, o.warehouse, o.carrier, o.status, `${o.daysLate}d`, money(o.total)]),
      ),
    ].join('\n'),
});

export const ordersList = defineCapability({
  name: 'orders.list',
  description: 'List orders, newest first, optionally by status or warehouse.',
  input: z.object({
    status: z.enum(['label_made', 'in_transit', 'held_at_hub', 'exception', 'delivered', 'refunded']).optional(),
    warehouse: z.string().trim().min(1).optional(),
    limit: z.number().int().min(1).max(500).default(25),
  }),
  effect: 'read',
  handler: async (ctx, input) =>
    (await ctx.store.listOrders())
      .filter((o) => !input.status || o.status === input.status)
      .filter((o) => !input.warehouse || o.warehouse.toLowerCase() === input.warehouse.toLowerCase())
      .sort((a, b) => b.placedAt.localeCompare(a.placedAt))
      .slice(0, input.limit),
  format: (rows) =>
    textTable(
      ['Order', 'Customer', 'Warehouse', 'Status', 'Placed', 'Total'],
      rows.map((o) => [o.id, o.customer, o.warehouse, o.status, o.placedAt.slice(0, 10), money(o.total)]),
    ),
});

async function refundable(store: { getOrder(id: string): Promise<Order | null> }, orderId: string): Promise<Order> {
  const order = await store.getOrder(orderId);
  if (!order) throw new CapabilityError('not_found_target', `No order ${orderId}.`);
  if (order.status === 'refunded') throw new CapabilityError('invalid_input', `${orderId} was already refunded.`);
  return order;
}

export const ordersRefund = defineCapability({
  name: 'orders.refund',
  description: 'Refund an order in full and mark it refunded. A person confirms it first.',
  input: z.object({
    orderId: z.string().regex(/^ORD-\d+$/, 'An order id looks like ORD-10412.'),
  }),
  effect: 'change',
  requiresRole: 'support',
  cli: { positional: 'orderId' },
  preview: async (ctx, input) => {
    const o = await refundable(ctx.store, input.orderId);
    return `Refund ${o.id} (${money(o.total)}) to ${o.customer} and mark it refunded.`;
  },
  handler: async (ctx, input) => {
    await refundable(ctx.store, input.orderId);
    // A real handler calls the payment provider here, then records the result.
    const at = ctx.now().toISOString();
    const order = await ctx.store.updateOrder(input.orderId, { status: 'refunded', refundedAt: at, refundedBy: ctx.principal.email });
    await ctx.store.appendAudit({ at, actor: ctx.principal.email, capability: 'orders.refund', input, via: ctx.via });
    return order;
  },
  format: (o) => `Refunded ${o.id} (${money(o.total)}) to ${o.customer}.`,
});
