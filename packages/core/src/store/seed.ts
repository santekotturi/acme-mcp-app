import type { Order, OrderStatus } from './types.ts';

const WAREHOUSES = ['Reno', 'Dallas', 'Newark', 'Fresno', 'Tacoma'];
const CARRIERS = ['UPS', 'FedEx', 'USPS', 'DHL'];
const FIRST = ['Jordan', 'Kemi', 'Lin', 'Maya', 'Sasha', 'Theo', 'Priya', 'Diego', 'Noor', 'Ana', 'Ravi', 'Ellis'];
const LAST = ['Rivera', 'Okafor', 'Chen', 'Haddad', 'Novak', 'Park', 'Shah', 'Lopez', 'Kim', 'Moreau', 'Iyer', 'Brooks'];
const OPEN: OrderStatus[] = ['label_made', 'in_transit', 'in_transit', 'held_at_hub', 'exception'];

/** A small deterministic generator, so every fresh checkout gets the same demo orders. */
function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const DAY = 86_400_000;

/** 120 orders placed over the last two weeks, relative to `now`. Roughly a third are past their promised date. */
export function seedOrders(now: Date, count = 120): Order[] {
  const r = rng(42);
  const pick = <T>(xs: readonly T[]): T => xs[Math.floor(r() * xs.length)]!;
  const orders: Order[] = [];
  for (let i = 0; i < count; i++) {
    const placed = new Date(now.getTime() - Math.floor(r() * 14 * DAY));
    const promised = new Date(placed.getTime() + (3 + Math.floor(r() * 4)) * DAY);
    const due = promised.getTime() < now.getTime();
    // Most orders past their date have arrived; the rest are the late ones.
    const status: OrderStatus = due && r() < 0.55 ? 'delivered' : pick(OPEN);
    orders.push({
      id: `ORD-${10400 + i}`,
      customer: `${pick(FIRST)} ${pick(LAST)}`,
      warehouse: r() < 0.35 ? 'Reno' : pick(WAREHOUSES),
      carrier: pick(CARRIERS),
      placedAt: placed.toISOString(),
      promisedAt: promised.toISOString(),
      total: Math.round((15 + r() * 380) * 100) / 100,
      status,
    });
  }
  return orders;
}
