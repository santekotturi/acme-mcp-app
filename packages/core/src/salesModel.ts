// Browser-safe calculations. The app and the animation consume the same units ($k).
import type { salesSnapshot } from './capabilities/salesData.ts';
type Snapshot = typeof salesSnapshot;
export const salesBlocks = [
  'metrics',
  'ranking',
  'trend',
  'mix',
  'table',
  'insight',
  'map',
  'simulator',
  'heatmap',
  'customers',
  'editor',
] as const;
export const navigation = ['Overview', 'Sales', 'Customers', 'Orders', 'Finance'] as const;
export function projectWest({ westSeries: west, markets }: Snapshot, rate: number) {
  const sf = markets.find((m) => m.label === 'San Francisco')!;
  const current = west.current.map((v, i) => v - sf.current[i]! + sf.prior[i]! * (1 + rate / 100));
  const value = Math.round(current.reduce((a, b) => a + b, 0) * 100) / 100;
  return {
    ...west,
    label: 'Scenario',
    current,
    value,
    growth: ((value / west.previous - 1) * 100).toFixed(1) + '%',
    delta: value - west.value,
  };
}
export function followup(account: Snapshot['accounts'][number]) {
  return (
    'Hi ' +
    account.contact +
    ',\n\nHow is the ' +
    account.product +
    ' working out for ' +
    account.name +
    '? I can put together a repeat order for you this week. Would that help?\n\n' +
    account.owner
  );
}
// Schematic sales territories, in a 500 × 300 viewBox. Positions are illustrative.
export const territories = [
  'M24 7L42 17L51 10L98 23L153 30L184 32L176 116L152 114L146 190L123 187L101 202L61 185L54 160L34 139L23 110L12 73L23 33Z',
  'M386 92L395 79L404 78L399 64L422 58L434 37L451 35L461 9L474 8L486 34L466 47L456 67L474 69L438 82L427 106L416 121L391 117Z',
  'M152 114L176 116L220 120L250 120L254 136L322 135L341 142L364 116L387 102L391 117L416 121L430 147L413 163L391 176L378 198L405 245L402 267L390 263L363 225L347 214L330 206L307 208L294 221L264 212L242 224L222 244L225 266L201 255L180 220L166 211L155 221L123 187L146 190Z',
  'M184 32L249 34L253 24L261 33L292 39L273 54L295 54L320 39L312 54L338 62L351 58L345 70L334 67L328 89L339 95L347 72L360 67L374 86L366 98L386 92L387 102L364 116L341 142L322 135L254 136L250 120L220 120L176 116Z',
];
export const cityPins: Record<string, [number, number]> = {
  'San Francisco': [34, 126],
  Seattle: [49, 24],
  'Los Angeles': [62, 164],
  Portland: [37, 55],
};
