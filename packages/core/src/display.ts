import type { Report } from './report.ts';

export function displayValue(value: number, unit: Report['unit']): string {
  const n = value.toLocaleString('en-US', { maximumFractionDigits: 2 });
  return unit === 'USD' ? '$' + n : unit === 'percent' ? n + '%' : n;
}

export { salesBlocks, projectWest, navigation, followup, territories, cityPins } from './salesModel.ts';
