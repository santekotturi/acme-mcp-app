import type { SalesExplorer } from './capabilities/sales.ts';
import { displayValue } from './display.ts';
import { z } from 'zod';
import { defineCapability, type CapabilityContext, type CapabilityDef } from './define.ts';
import { textTable } from './format.ts';
import { CapabilityError } from './registry.ts';

const metric = z.strictObject({
  label: z.string().trim().min(1).max(80),
  value: z.number().finite(),
  previous: z.number().finite().optional(),
});
export const reportRows = z.array(metric.extend({ details: z.array(metric).max(50).optional() })).max(100);
export type ReportRows = z.infer<typeof reportRows>;
export interface Report {
  title: string;
  unit: 'number' | 'USD' | 'percent';
  rows: ReportRows;
  explorer?: SalesExplorer;
}

export function defineReport<I extends z.ZodObject>(def: {
  name: string;
  title: string;
  question: string;
  requiresRole: string;
  input: I;
  unit?: Report['unit'];
  load: (ctx: CapabilityContext, input: z.output<I>) => Promise<unknown>;
}): CapabilityDef<I, Report> {
  return defineCapability({
    name: def.name,
    description: def.question,
    requiresRole: def.requiresRole,
    input: def.input,
    effect: 'read',
    report: { title: def.title },
    handler: async (ctx, input): Promise<Report> => {
      const data = reportRows.safeParse(await def.load(ctx, input));
      if (!data.success)
        throw new CapabilityError(
          'invalid_result',
          'Expected up to 100 report rows with a label and numeric value. Check the source mapping.',
        );
      return { title: def.title, unit: def.unit ?? 'number', rows: data.data.sort((a, b) => b.value - a.value) };
    },
    format: ({ title, unit, rows }) =>
      title +
      '\n' +
      (rows.length
        ? textTable(
            ['Rank', 'Name', 'Value'],
            rows.map((r, i) => [i + 1, r.label, displayValue(r.value, unit)]),
          )
        : 'No results.'),
  });
}
