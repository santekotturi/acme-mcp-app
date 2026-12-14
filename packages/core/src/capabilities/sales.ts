import { z } from 'zod';
import { defineReport } from '../report.ts';

// The walkthrough uses a single Q3 snapshot. Never silently substitute it for a different quarter.
export const salesRegions = defineReport({
  name: 'sales.regions',
  title: 'Net sales by region · Q3 2026',
  question: 'Which region led Q3 sales? Rank regions by net sales and explore West by city.',
  requiresRole: 'sales',
  input: z.strictObject({ quarter: z.enum(['2026-Q3']).default('2026-Q3') }),
  unit: 'USD',
  load: async () => {
    const details = [
      { label: 'San Francisco', value: 186000 },
      { label: 'Seattle', value: 132000 },
      { label: 'Los Angeles', value: 98000 },
      { label: 'Portland', value: 66000 },
    ];
    return [
      { label: 'West', value: details.reduce((sum, city) => sum + city.value, 0), previous: 400000, details },
      { label: 'Northeast', value: 376000 },
      { label: 'South', value: 318000 },
      { label: 'Midwest', value: 264000 },
    ];
  },
});
