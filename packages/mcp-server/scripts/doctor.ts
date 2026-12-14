import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { company, companyRegistry, needsApi, registry } from '@acme/core';
import { loadConfig } from '../src/config.ts';

const root = resolve(import.meta.dirname, '../../..');
const team = process.argv.includes('--team');
const check = (ok: boolean, message: string) => {
  console.log((ok ? '✓ ' : '✗ ') + message);
  if (!ok) process.exitCode = 1;
};
const active = team ? companyRegistry : registry;
if (process.argv.includes('--json')) {
  const entries = active.search('', ['admin']).map((entry) => ({
    ...entry,
    tool: active.get(entry.name)?.report ? entry.name.replace('.', '_') : entry.name === 'orders.late' ? 'late_orders' : 'run_capability',
    published: !!companyRegistry.get(entry.name),
  }));
  console.log(JSON.stringify({ company, catalog: team ? 'company' : 'demo', entries }, null, 2));
  process.exit(0);
}
console.log(company.name + (team ? ' · deployment' : ' · local samples'));
check(Number(process.versions.node.split('.')[0]) >= 22, 'Node 22+');
check(existsSync(resolve(root, 'packages/ui/dist/app-html.js')), 'Built card HTML (pnpm build)');
for (const item of active.list()) {
  console.log([item.name, item.effect, item.requiresRole || 'all', item.report ? 'card ' + item.name.replace('.', '_') : ''].join('  '));
}
if (team) {
  check(active.list().length > 0, 'At least one reviewed tool has publish: true');
  const file = resolve(root, '.env');
  if (existsSync(file)) process.loadEnvFile(file);
  try {
    const config = loadConfig({ ...process.env, NODE_ENV: 'production' });
    check(config.catalog === 'company', 'MCP_CATALOG=company');
    check(config.authMode === 'oidc', 'AUTH_MODE=oidc for team sign-in');
    if (needsApi) check(!!config.api, 'COMPANY_API_URL and COMPANY_API_TOKEN configured');
    if (active.list().some((c) => c.effect === 'change')) {
      check(
        !!(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN),
        'Shared confirmation storage for Node deployments with writes',
      );
    }
    if (!process.exitCode && config.publicUrl) console.log('After deploying: pnpm company team ' + config.publicUrl + '/mcp');
  } catch (err) {
    check(false, err instanceof Error && !(err instanceof TypeError) ? err.message : 'Check the URLs in your deployment configuration.');
  }
} else {
  console.log('Preview: pnpm preview   ·   Deployment: pnpm diagnose --team');
}
