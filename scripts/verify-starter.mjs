// End-to-end onboarding check in a disposable copy. Run after pnpm install.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, basename } from 'node:path';
const root = resolve(import.meta.dirname, '..');
const cwd = mkdtempSync(join(tmpdir(), 'mcp-onboarding-'));
const run = (...args) => execFileSync('pnpm', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const company = (...args) => run('company', ...args);
const read = (file) => readFileSync(join(cwd, file), 'utf8');

try {
  for (const file of [
    'package.json',
    'pnpm-lock.yaml',
    'pnpm-workspace.yaml',
    'tsconfig.base.json',
    'scripts',
    'packages',
    'docs/team.md',
  ]) {
    cpSync(join(root, file), join(cwd, file), {
      recursive: true,
      filter: (src) =>
        !['node_modules', 'dist', '.data', '.wrangler', '.dev.vars'].includes(basename(src)) && !basename(src).startsWith('.env'),
    });
  }
  // Exclude custom modules so downstream forks can run the generator test too.
  rmSync(join(cwd, 'packages/core/src/company/tools'), { recursive: true, force: true });
  company('sync');
  run('install', '--frozen-lockfile', '--offline');
  company('init', 'Example Widgets', 'widgets');
  company('init', 'Example Widgets', 'widgets');
  assert.throws(() => company('init', 'Bad', 'build'));
  assert.throws(() => company('add', '../escape', '--role', 'viewer'));
  assert.throws(() => company('add', 'metric.top', '--role', 'sales', '--route', '//example.org'));
  company('add', 'metric.top', '--role', 'sales', '--title', 'Top teams', '--route', '/v1/top');
  assert.throws(() => company('add', 'metric.top', '--role', 'sales'));
  company('add', 'metric.count', '--kind', 'read', '--role', 'sales', '--route', '/v1/count');
  company('add', 'metric.archive', '--kind', 'change', '--role', 'admin');
  company('sync');
  company('add', 'metric.plain', '--kind', 'read', '--role', 'sales');
  run('build');
  run('check');
  assert.match(run('widgets', 'metric', 'top'), /North\s+72/);
  assert.match(run('widgets', 'metric', 'count'), /42/);
  assert.match(run('widgets', 'metric', 'archive', '--id', 'a1', '--dry-run'), /no writes/);
  assert.doesNotMatch(run('live', '--help'), /metric commands/);
  const tool = 'packages/core/src/company/tools/metric.top.ts';
  writeFileSync(join(cwd, tool), read(tool).replace('publish: false', 'publish: true'));
  assert.match(run('live', '--help'), /metric commands/);
  const published = JSON.parse(run('--silent', 'catalog', '--team'));
  assert.deepEqual(
    published.entries.map((e) => e.name),
    ['metric.top'],
  );
  company('team', 'https://tools.example.org/mcp');
  assert.match(read('.data/team.md'), /Example Widgets/);
  assert.match(read('.data/team.md'), /widgets-tools https:\/\/tools.example.org\/mcp/);
  assert.throws(() => company('team', 'https://tools.example.org/mcp?private=1'));
  run('--filter', '@acme/mcp-server', 'exec', 'tsx', 'scripts/pilot.ts');
  console.log('Passed: company setup, all three templates, CLI, team handout and authenticated MCP pilot.');
} catch (e) {
  console.error(e.stdout?.slice(-2500) || e.message);
  process.exitCode = 1;
} finally {
  rmSync(cwd, { recursive: true, force: true });
}
