import { lateOrders, seedOrders } from '@acme/core/demo';
import type { AcmeView } from './view.ts';

/** Fake data for designing a card in the browser. Only loaded by `vite dev`, never part of the built card. */
export function demoView(): AcmeView {
  const now = new Date();
  const data = lateOrders(seedOrders(now), now);
  return { kind: 'late_orders', data, refundTokens: Object.fromEntries(data.orders.map((o) => [o.id, 'demo'])) };
}
