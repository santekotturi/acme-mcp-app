import { z } from 'zod';
import { defineCapability } from '../define.ts';
import { defineReport, type Report } from '../report.ts';
import { markets, money, regions, salesSnapshot, share, topGain, westSeries } from './salesData.ts';

const focus = z.enum(['regions', 'growth', 'cities']);
const block = z.enum(['metrics', 'ranking', 'trend', 'mix', 'table', 'insight']);
export type SalesBlock = z.infer<typeof block>;
export type SalesFocus = z.infer<typeof focus>;
export type SalesExplorer = {
  focus: SalesFocus;
  layouts: Record<SalesFocus, SalesBlock[]>;
  snapshot: typeof salesSnapshot;
  summary: string;
};

// The server selects an initial view from the question. Only named, read-only
// blocks from this catalog cross the wire. Identity still comes from the host.
const ranking = defineReport({
  name: 'sales.regions',
  title: 'Net sales by region · Q3 2026',
  question:
    'Rank Q3 sales by region (regions), compare West year over year (growth), or explain which cities drove West growth (cities). Choose focus by question.',
  requiresRole: 'sales',
  input: z.strictObject({
    quarter: z.enum(['2026-Q3']).default('2026-Q3'),
    focus: focus.default('regions'),
    include: block.optional().describe('Add a second perspective, e.g. include table with growth for a city breakdown.'),
  }),
  unit: 'USD',
  load: async () =>
    regions.map(([label, k]) => ({
      label,
      value: k * 1000,
      ...(label === 'West' && {
        previous: westSeries.previous * 1000,
        details: markets.map((m) => ({ label: m.label, value: m.value * 1000 })),
      }),
    })),
});

export const salesRegions = defineCapability({
  ...ranking,
  handler: async (ctx, input): Promise<Report> => {
    const report = await ranking.handler(ctx, input);
    const layouts: SalesExplorer['layouts'] = {
      regions: ['metrics', 'ranking'],
      growth: ['metrics', 'trend'],
      cities: ['mix', 'table', 'insight'],
    };
    const selected = layouts[input.focus];
    if (input.include && !selected.includes(input.include)) selected.push(input.include);
    const summary = {
      regions: 'West leads at $' + (westSeries.value * 1000).toLocaleString('en-US') + '.',
      growth: 'West grew ' + westSeries.growth + ' YoY, up ' + money(westSeries.delta) + ' to ' + money(westSeries.value) + '.',
      cities:
        markets
          .slice(0, 2)
          .map((m) => m.label)
          .join(' and ') +
        ' drove ' +
        share +
        '% of West growth (' +
        money(topGain) +
        ' of ' +
        money(westSeries.delta) +
        ').',
    };
    return { ...report, explorer: { focus: input.focus, layouts, summary: summary[input.focus], snapshot: salesSnapshot } };
  },
  format: (report) =>
    report.explorer && report.explorer.focus !== 'regions' ? report.explorer.summary : ranking.format!(report),
});
