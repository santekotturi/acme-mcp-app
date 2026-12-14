import { projectWest, salesBlocks } from '../salesModel.ts';
import { z } from 'zod';
import { textTable } from '../format.ts';
import { saleAt, salesCount } from './salesRows.ts';
import { defineCapability } from '../define.ts';
import { defineReport, type Report } from '../report.ts';
import { markets, money, salesSnapshot, share, topGain, westSeries } from './salesData.ts';

const focus = z.enum(['regions', 'growth', 'cities', 'scenario', 'attention', 'accounts', 'drafts']);
const block = z.enum(salesBlocks);
export type SalesBlock = z.infer<typeof block>;
export type SalesFocus = z.infer<typeof focus>;
export type SalesExplorer = {
  focus: SalesFocus;
  layouts: Record<SalesFocus, SalesBlock[]>;
  snapshot: typeof salesSnapshot;
  summary: string;
};

// The server selects an initial view from the question. Only named, client-side
// blocks from this catalog cross the wire. Identity still comes from the host.
const ranking = defineReport({
  name: 'sales.regions',
  title: 'Net sales by region · Q3 2026',
  question:
    'Rank Q3 sales by region (regions), compare West year over year (growth), or explain which cities drove West growth (cities). Use scenario to model San Francisco growth, attention for lagging cities, accounts for Portland customers without repeat orders, drafts for five follow-ups (local demo only, never sends).',
  requiresRole: 'sales',
  input: z.strictObject({
    quarter: z.enum(['2026-Q3']).default('2026-Q3'),
    focus: focus.default('regions'),
    blocks: z.array(block).min(1).max(6).optional().describe('Optional ordered components to replace the default layout.'),
    include: block.optional().describe('Add a second perspective, e.g. include table with growth for a city breakdown.'),
  }),
  unit: 'USD',
  load: async () => {
    const totals = new Map<string, number>();
    for (let i = 0; i < salesCount; i++) {
      const { region, net } = saleAt(i);
      totals.set(region, (totals.get(region) ?? 0) + net);
    }
    return Array.from(totals, ([label, cents]) => ({
      label,
      value: cents / 100,
      ...(label === 'West' && {
        previous: westSeries.previous * 1000,
        details: markets.map((m) => ({ label: m.label, value: m.value * 1000 })),
      }),
    }));
  },
});

export const salesRegions = defineCapability({
  ...ranking,
  handler: async (ctx, input): Promise<Report> => {
    const report = await ranking.handler(ctx, input);
    const layouts: SalesExplorer['layouts'] = {
      regions: ['metrics', 'map', 'ranking'],
      growth: ['metrics', 'trend'],
      cities: ['map', 'mix', 'table', 'insight'],
      scenario: ['simulator'],
      attention: ['heatmap'],
      accounts: ['customers'],
      drafts: ['editor'],
    };
    if (input.blocks) layouts[input.focus] = [...new Set(input.blocks)];
    const selected = layouts[input.focus];
    if (input.include && !selected.includes(input.include)) selected.push(input.include);
    const portland = markets.find((m) => m.label === 'Portland')!;
    const flat = projectWest(salesSnapshot, 0);
    const summary = {
      scenario: 'With San Francisco flat, West sales would be ' + money(flat.value) + ' (' + flat.growth + ' YoY).',
      attention:
        'Portland was flat at ' + money(portland.value) + '. ' + salesSnapshot.owners.Portland + ' owns the market.',
      accounts: salesSnapshot.accounts.length + ' Portland accounts did not reorder in Q3.',
      drafts: 'Review five sample follow-ups in the app. No email is sent.',
      regions: 'West leads at $' + (westSeries.value * 1000).toLocaleString('en-US') + '.',
      growth:
        'West grew ' + westSeries.growth + ' YoY, up ' + money(westSeries.delta) + ' to ' + money(westSeries.value) + '.',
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

// Raw export for the CLI comparison. For questions about totals use sales.regions.
export const salesList = defineCapability({
  name: 'sales.list',
  description: 'Export all sample Q3 sales transactions with net amounts in cents. Use sales.regions for summaries.',
  requiresRole: 'sales',
  effect: 'read',
  input: z.strictObject({ quarter: z.literal('2026-Q3').default('2026-Q3') }),
  handler: async () => Array.from({ length: salesCount }, (_, i) => saleAt(i)),
  format: rows => textTable(
    ['Order', 'Region', 'Channel', 'Net USD'],
    rows.map(r => [r.id, r.region, r.channel, '$' + (r.net / 100).toFixed(2)]),
  ),
});
