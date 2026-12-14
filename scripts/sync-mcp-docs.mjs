// Maintainer task only. Read pinned upstream files as data, never run their examples.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import assert from 'node:assert/strict';

const apps = '7af9a75da720b8a81be0f9aff47b25f75e9530ad'; // ext-apps v2.0.4
const core = '583690ba12fa3fd1c30a316495151226ac37f090';
const root = resolve(import.meta.dirname, '../docs/mcp-apps/upstream');
const read = (repo, ref, file) => Buffer.from(execFileSync('gh', [
  'api', `repos/modelcontextprotocol/${repo}/contents/${file}?ref=${ref}`,
  '--jq', '.content',
], { maxBuffer: 4 * 1024 * 1024 }).toString(), 'base64');
const sdk = (file) => read('ext-apps', apps, file);
const site = (file) => read('modelcontextprotocol', core, file);
const files = new Map();
const license = sdk('LICENSE');
assert.deepEqual(license, site('LICENSE'), 'Upstream licenses differ. Preserve both before updating.');
files.set('LICENSE', license);

// TypeDoc lists the guides separately from the generated module API.
const guides = [...sdk('typedoc.config.mjs').toString().matchAll(/"(docs\/[\w-]+\.md)"/g)];
assert.equal(guides.length, 9, 'Review the upstream guide list and update the index.');
for (const [, file] of guides) files.set(file, sdk(file));
files.set('docs/quickstart-success.png', sdk('docs/quickstart-success.png'));
files.set('schema.json', sdk('src/generated/schema.json'));
for (const version of ['2026-01-26', 'draft']) {
  const file = `specification/${version}/apps.mdx`;
  files.set(file, sdk(file).toString().replace(/[ \t]+$/gm, ''));
}
for (const file of ['extensions/apps/overview.mdx', 'extensions/apps/build.mdx', 'seps/1865-mcp-apps-interactive-user-interfaces-for-mcp.mdx']) {
  const body = site('docs/' + file).toString()
    .replaceAll('](/', '](https://modelcontextprotocol.io/')
    .replaceAll('src="../../images/', `src="https://raw.githubusercontent.com/modelcontextprotocol/modelcontextprotocol/${core}/docs/images/`);
  files.set(file, body);
}
for (const [file, data] of files) {
  const dest = resolve(root, file);
  if (process.argv.includes('--check')) {
    assert.deepEqual(readFileSync(dest), Buffer.from(data), file + ' differs from upstream');
  } else {
    mkdirSync(dirname(dest), { recursive: true });
    writeFileSync(dest, data);
  }
}
console.log(`${files.size} MCP Apps reference files ${process.argv.includes('--check') ? 'verified' : 'written'}.`);
