// Illustrative Q3 net sales in thousands of USD. Use the same snapshot for
// the walkthrough, the CLI result, the MCP tool response and the chart.
export const cities = [
  ['San Francisco', 186],
  ['Seattle', 132],
  ['Los Angeles', 98],
  ['Portland', 66],
] as const;
export const west = cities.reduce((sum, [, sales]) => sum + sales, 0);
export const regions = [
  ['West', west],
  ['Northeast', 376],
  ['South', 318],
  ['Midwest', 264],
] as const;
export const total = regions.reduce((sum, [, sales]) => sum + sales, 0);
export const lastYear = 400;
export const growth = ((west / lastYear - 1) * 100).toFixed(1) + '%';
export const money = (k: number) => '$' + k + 'k';
export const followUp = 'How much did the West grow YoY?';
