import { regions } from './salesData.ts';

// Expand the film's four regional totals into synthetic transaction rows.
// Paired offsets add variation while preserving the exact net amount in cents.
export const salesPerRegion = 332;
export const salesCount = salesPerRegion * regions.length;
export function saleAt(i: number) {
  const [region, thousands] = regions[i % regions.length]!;
  const n = Math.floor(i / regions.length);
  const cents = thousands * 100_000;
  const offset = (Math.floor(n / 2) * 7727 + (i % regions.length) * 3119) % 65000;
  const net = Math.floor(cents / salesPerRegion) + Number(n < cents % salesPerRegion) + (n % 2 ? offset : -offset);
  return { id: 34070 + i, region, channel: ['online', 'direct', 'retail'][i % 3]!, net };
}
