import { afterEach, describe, expect, it, vi } from 'vitest';
import { bindCompanyApi } from '../src/companyApi.ts';
import { loadConfig } from '../src/config.ts';

const config = {
  AUTH_MODE: 'oidc',
  PUBLIC_URL: 'https://tools.example.org',
  OIDC_ISSUER: 'https://id.example.org',
  CARD_SECRET: 's'.repeat(40),
};
const read = bindCompanyApi(
  { origin: 'https://internal.example.org', token: 'test-only' },
  { id: 'org|42', email: 'user@example.org', roles: ['sales'] },
);
afterEach(() => vi.unstubAllGlobals());

describe('authenticated company tools', () => {
  it('keeps demo and company modes separate', () => {
    expect(loadConfig({}).catalog).toBe('demo');
    expect(loadConfig(config).catalog).toBe('company');
    expect(loadConfig({ ...config, MCP_CATALOG: 'demo', COMPANY_API_TOKEN: 'unused' }).api).toBeUndefined();
    expect(() => loadConfig({ MCP_CATALOG: 'company' })).toThrow(/authentication/);
    expect(() => loadConfig({ ...config, COMPANY_API_URL: 'https://internal.example.org' })).toThrow(/together/);
    for (const PUBLIC_URL of ['http://example.org', 'https://example.org/mcp', 'https://example.org/?other=1']) {
      expect(() => loadConfig({ ...config, PUBLIC_URL })).toThrow(/HTTPS origin/);
    }
  });
  it('binds the actual subject and uses query encoding without following redirects', async () => {
    const get = vi.fn(async () => Response.json([{ label: 'North', value: 42 }]));
    vi.stubGlobal('fetch', get);
    await expect(read('/v1/ranking', { period: 'Q3 & Q4' })).resolves.toEqual([{ label: 'North', value: 42 }]);
    expect(get).toHaveBeenCalledWith(
      new URL('https://internal.example.org/v1/ranking?period=Q3+%26+Q4'),
      expect.objectContaining({
        redirect: 'error',
        headers: expect.objectContaining({ 'x-mcp-subject': 'org%7C42' }),
      }),
    );
    for (const route of ['//example.org', '/test/../foo', '/foo?user=1', 'http://example.org']) {
      await expect(read(route, {})).rejects.toMatchObject({ code: 'invalid_input' });
    }
    expect(get).toHaveBeenCalledTimes(1);
  });
  it('does not expose service error bodies', async () => {
    vi.stubGlobal('fetch', async () => new Response('sensitive source message', { status: 403 }));
    await expect(read('/v1/ranking', {})).rejects.toMatchObject({ code: 'forbidden', message: expect.not.stringContaining('sensitive') });
    vi.stubGlobal('fetch', async () => new Response('not JSON'));
    await expect(read('/v1/ranking', {})).rejects.toMatchObject({ code: 'unavailable' });
  });
});
