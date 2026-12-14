import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { createMemoryStore, createRegistry, defineReport, registry, type CapabilityContext } from '../src/index.ts';
import { readCompanyApi } from '../src/company/api.ts';

const ctx: CapabilityContext = {
  principal: { id: 'test', email: 'test@example.org', roles: ['sales'] },
  store: createMemoryStore([]),
  now: () => new Date(),
  via: 'agent',
};

const report = defineReport({
  name: 'test.ranking',
  title: 'Sample report',
  question: 'Which team leads?',
  requiresRole: 'sales',
  input: z.strictObject({ period: z.enum(['current', 'previous']) }),
  load: (context, { period }) => readCompanyApi(context, '/v1/regions', { period }),
});
const catalog = createRegistry([report]);
const invoke = (readApi?: CapabilityContext['readApi']) => catalog.invoke({ ...ctx, readApi }, report.name, { period: 'current' });

describe('report adapter', () => {
  it('reproduces the walkthrough, including the city breakdown', async () => {
    const result = await registry.invoke(ctx, 'sales.regions', { quarter: '2026-Q3' });
    expect(result).toMatchObject({
      status: 'ok',
      output: {
        unit: 'USD',
        rows: [
          { label: 'West', value: 482000, previous: 400000, details: expect.arrayContaining([{ label: 'Seattle', value: 132000 }]) },
          { value: 376000 },
          { value: 318000 },
          { value: 264000 },
        ],
      },
    });
    await expect(registry.invoke(ctx, 'sales.regions', { quarter: '2026-Q2' })).rejects.toMatchObject({ code: 'invalid_input' });
  });

  it('keeps raw transactions behind the sales role and out of the regional report', async () => {
    const result = await registry.invoke(ctx, 'sales.list', { quarter: '2026-Q3' });
    if (result.status !== 'ok') throw new Error('Expected sales rows');
    expect(result.output).toHaveLength(1328);
    expect(result.text?.trim().split('\n')).toHaveLength(1330);
    const report = await registry.invoke(ctx, 'sales.regions', { quarter: '2026-Q3' });
    if (report.status !== 'ok') throw new Error('Expected regional report');
    expect(JSON.stringify(report.output)).not.toContain('"channel"');
    const viewer = { ...ctx, principal: { ...ctx.principal, roles: ['viewer'] } };
    await expect(registry.invoke(viewer, 'sales.list', {})).rejects.toMatchObject({ code: 'forbidden' });
  });

  it('calls the scoped service only after authorization and validation', async () => {
    let calls = 0;
    const withApi = {
      ...ctx,
      readApi: async () => {
        calls++;
        return [];
      },
    };
    await expect(catalog.invoke({ ...withApi, principal: { ...ctx.principal, roles: [] } }, report.name, {})).rejects.toMatchObject({
      code: 'forbidden',
    });
    await expect(catalog.invoke(withApi, report.name, { period: 'current', tenant: 'other' })).rejects.toMatchObject({
      code: 'invalid_input',
    });
    expect(calls).toBe(0);
    await expect(invoke()).rejects.toMatchObject({ code: 'unavailable' });
  });

  it('validates and ranks the source, including empty and malformed responses', async () => {
    const result = await invoke(async (route, query) => {
      expect(route).toBe('/v1/regions');
      expect(query).toEqual({ period: 'current' });
      return [
        { label: 'A', value: 1 },
        { label: 'B', value: 10 },
      ];
    });
    expect(result).toMatchObject({ output: { rows: [{ label: 'B' }, { label: 'A' }] } });
    expect(await invoke(async () => [])).toMatchObject({ output: { rows: [] } });
    for (const invalid of [
      [{ label: 'X', value: 'oops' }],
      [{ label: 'Y', value: 8, private: true }],
      Array(101).fill({ label: 'a', value: 1 }),
    ]) {
      await expect(invoke(async () => invalid)).rejects.toMatchObject({ code: 'invalid_result' });
    }
  });
});
