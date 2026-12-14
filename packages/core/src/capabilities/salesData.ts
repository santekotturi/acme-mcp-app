// Public sample only. Both the walkthrough and the sample server derive their
// figures from these same monthly net sales, in thousands of USD.
const source = [
  ['San Francisco', [48, 61, 77], [40, 45, 55]],
  ['Seattle', [36, 42, 54], [30, 33, 37]],
  ['Los Angeles', [26, 33, 39], [30, 30, 34]],
  ['Portland', [16, 22, 28], [18, 22, 26]],
] as const;
export const months = ['Jul', 'Aug', 'Sep'];
const sum = (values: readonly number[]) => values.reduce((n, v) => n + v, 0);
function series(label: string, current: readonly number[], prior: readonly number[]) {
  const value = sum(current);
  const previous = sum(prior);
  return {
    label,
    current,
    prior,
    value,
    previous,
    delta: value - previous,
    growth: ((value / previous - 1) * 100).toFixed(1) + '%',
  };
}
export const markets = source.map(([name, now, then]) => series(name, now, then)).sort((a, b) => b.delta - a.delta);
const byMonth = (key: 'current' | 'prior') => months.map((_, i) => sum(markets.map((m) => m[key][i]!)));
export const westSeries = series('West', byMonth('current'), byMonth('prior'));
export const regions = [
  ['West', westSeries.value],
  ['Northeast', 376],
  ['South', 318],
  ['Midwest', 264],
] as const;
export const total = sum(regions.map(([, value]) => value));
export const topGain = markets[0]!.delta + markets[1]!.delta;
export const share = Math.round((100 * topGain) / westSeries.delta);
export const money = (k: number) => '$' + k + 'k';
export const followUp = 'How much did the West grow YoY?';
export const opsQuestion = 'Which cities drove growth in the West?';
const owners: Record<string, string> = { 'San Francisco': 'Maya', Seattle: 'Leo', 'Los Angeles': 'June', Portland: 'Ari' };
// Portland customers with no Q3 repeat order, largest previous order first.
export const accounts = (
  [
    ['Cedar Supply', 'Sam', 'Jun 12', 8400, 'linen collection'],
    ['Northline', 'Kai', 'May 29', 7200, 'sample kit'],
    ['Fern Studio', 'Lena', 'Jun 04', 6150, 'oak display'],
    ['Peak Goods', 'Noah', 'Apr 21', 5300, 'travel range'],
    ['Stone & Co.', 'Ada', 'May 14', 4800, 'stoneware set'],
    ['Elm Market', 'Theo', 'Jun 09', 3500, 'spring collection'],
    ['Fieldwork', 'Ivy', 'Apr 17', 2800, 'starter pack'],
  ] as const
)
  .map(([name, contact, last, amount, product]) => ({ name, contact, last, amount, product, owner: owners.Portland! }))
  .sort((a, b) => b.amount - a.amount);
export const salesSnapshot = { markets, months, westSeries, regions, total, topGain, share, owners, accounts };
