import { registry } from '@acme/core';
import { afterEach, expect, it, vi } from 'vitest';
import { remoteRead } from '../src/remote.ts';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

it('uses the signed-in server for reports and never forwards local roles', async () => {
  vi.stubEnv('MCP_URL', 'https://tools.example.org/mcp');
  vi.stubEnv('MCP_ACCESS_TOKEN', crypto.randomUUID());
  vi.stubEnv('ACME_ROLES', 'admin');
  const request = vi.fn(async (_: URL, options: RequestInit) => {
    const body = JSON.parse(String(options.body));
    expect(body.params).toEqual({ name: 'sales_regions', arguments: { quarter: '2026-Q3' } });
    expect(options.redirect).toBe('error');
    return Response.json({
      result: {
        _meta: {
          'acme/view': {
            data: {
              title: 'Sales',
              unit: 'USD',
              rows: [{ label: 'North', value: 1234 }],
            },
          },
        },
      },
    });
  });
  vi.stubGlobal('fetch', request);
  expect(await remoteRead(registry.get('sales.regions')!, { quarter: '2026-Q3' }, false)).toContain('$1,234');
  await expect(remoteRead(registry.get('orders.refund')!, {}, true)).rejects.toMatchObject({ code: 'forbidden' });
  vi.stubEnv('MCP_URL', 'http://tools.example.org/mcp');
  await expect(remoteRead(registry.get('sales.regions')!, {}, true)).rejects.toMatchObject({ code: 'unavailable' });
  expect(request).toHaveBeenCalledTimes(1);
});
