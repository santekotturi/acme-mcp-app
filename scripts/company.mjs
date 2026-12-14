import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const folder = resolve(root, 'packages/core/src/company');
const tools = resolve(folder, 'tools');
const read = (file) => readFileSync(file, 'utf8');
const json = (file) => JSON.parse(read(file));
const save = (file, data) => writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
const profile = resolve(folder, 'settings.json');
const settings = json(profile);
const groupVerb = /^[a-z][a-zA-Z0-9]*\.[a-z][a-zA-Z0-9]*$/;
const help = `pnpm company init "Northstar" northstar
pnpm company add revenue.regions --role sales --title "Sales by region" --question "Which region leads?" --route /v1/regions
pnpm company add support.lookup --role support --kind read
pnpm company add support.close --role support --kind change
pnpm company sync                  Rebuild the import list after adding or removing files by hand
pnpm company team https://mcp.example.org/mcp
pnpm diagnose                        Check the local build and print the tool catalog
pnpm diagnose --team                 Check the deployment settings without sending any requests`;

function requireThat(ok, message) {
  if (!ok) throw new Error(message);
}

function init(name, slug) {
  requireThat(name && /^[\p{L}\p{N}][\p{L}\p{N} .&'’-]{0,59}$/u.test(name), 'Use a company name up to 60 characters.');
  requireThat(slug && /^[a-z][a-z0-9-]{0,30}$/.test(slug), 'Use a short lowercase CLI name, e.g. northstar.');
  const pkgFile = resolve(root, 'package.json');
  const pkg = json(pkgFile);
  const binFile = resolve(root, 'packages/cli/package.json');
  const cli = json(binFile);
  const previous = settings.slug;
  if (slug !== previous) {
    requireThat(
      ![...Object.keys(pkg.scripts)].some((key) => slug === 'pre' + key || slug === 'post' + key) &&
        !(slug in pkg.scripts) &&
        !(slug in cli.bin) &&
        !/^(preinstall$|postinstall$|prepare$|install$|add$|i$|run$|exec$|dlx$|remove$|update$|publish$|link$|setup$|node$|help$|pnpm$|npm$|git$)/.test(
          slug,
        ),
      'CLI name already in use or reserved.',
    );
    if (previous !== 'acme') {
      requireThat(
        pkg.scripts[previous] === pkg.scripts.acme && cli.bin[previous] === cli.bin.acme,
        'Previous CLI alias was customized. Review package.json before renaming.',
      );
      delete pkg.scripts[previous];
      delete cli.bin[previous];
    }
    pkg.scripts[slug] = pkg.scripts.acme;
    cli.bin[slug] = cli.bin.acme;
    save(pkgFile, pkg);
    save(binFile, cli);
  }
  save(profile, { name, slug });
  console.log('Configured ' + name + '. Try pnpm run ' + slug + ' sales regions --quarter 2026-Q3');
}

function manifest(extra) {
  const files = existsSync(tools) ? readdirSync(tools).filter((f) => f.endsWith('.ts')) : [];
  if (extra) {
    requireThat(!files.some((f) => f.toLowerCase() === extra.toLowerCase()), 'Tool already exists. Edit the existing file.');
    files.push(extra);
  }
  files.sort();
  for (const f of files) requireThat(groupVerb.test(f.slice(0, -3)), 'Expected group.verb.ts in tools/. Move helpers one directory up.');
  const imports = files.map((f, i) => 'import tool' + i + " from './tools/" + f + "';\n").join('');
  return (
    '// Managed by pnpm company add / sync. Put one default export per file in tools/.\n' +
    "import type { CompanyTool } from '../catalog.ts';\n" +
    imports +
    '\nexport const modules: readonly CompanyTool[] = [' +
    files.map((_, i) => 'tool' + i).join(', ') +
    '];\n'
  );
}

function add(name, { role, kind = 'report', route, title, question }) {
  requireThat(name && groupVerb.test(name) && name.length <= 58, 'Expected group.verb, e.g. revenue.regions.');
  requireThat(
    ![
      'orders.late',
      'orders.list',
      'orders.refund',
      'sales.regions',
      'sales.list',
      'order.refund',
      'late.orders',
      'search.capabilities',
      'run.capability',
      'confirm.capability',
    ].includes(name) && !/^(whoami|help)\./.test(name),
    'Reserved starter or MCP command name.',
  );
  requireThat(role && /^[a-zA-Z][a-zA-Z0-9:_-]{0,63}$/.test(role), 'Pass --role with a role from your identity provider.');
  requireThat(['report', 'read', 'change'].includes(kind), 'Use --kind report, read or change.');
  requireThat(
    !route || (kind !== 'change' && /^\/[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*$/.test(route)),
    'Use a fixed read route like /v1/revenue. Changes require a custom handler.',
  );
  requireThat(!title || kind === 'report', '--title applies to reports only.');
  const file = name + '.ts';
  const index = manifest(file);
  const q = JSON.stringify;
  const label = title || name.replace('.', ' ');
  const prompt = question || (kind === 'change' ? 'Apply ' : 'Show ') + label + '.';
  requireThat(label.length <= 80 && prompt.length <= 240 && !/[\r\n]/.test(label + prompt), 'Use one short title and question.');
  const shared = `  name: ${q(name)},
  requiresRole: ${q(role)},`;
  const query = `input: z.strictObject({ period: z.string().trim().min(1).max(32).default('current') }),`;
  const get = route ? `readCompanyApi(ctx, ${q(route)}, { period })` : null;
  const blocked = "throw new CapabilityError('unavailable', 'Connect the approved business operation before publishing.');";
  let source = "import { z } from 'zod';\n";
  if (route) source += "import { readCompanyApi } from '../api.ts';\n";
  else source += "import { CapabilityError } from '../../registry.ts';\n";
  if (kind === 'report') {
    source += `import { defineReport } from '../../report.ts';

const options = {
${shared}
  title: ${q(label)},
  question: ${q(prompt)},
  ${query}
  unit: 'number', // number, USD or percent (0–100)
} as const;

const capability = defineReport({
  ...options,
  // Only the authenticated company server calls this. Map your source to { label, value } rows.
  load: async (ctx, { period }) => {
    ${get ? 'return ' + get + ';' : blocked}
  },
});

const sample = defineReport({
  ...options,
  load: async () => [
    { label: 'North', value: 72, previous: 63, details: [{ label: 'A', value: 52 }, { label: 'B', value: 20 }] },
    { label: 'South', value: 48, previous: 51 },
  ],
});
`;
  } else {
    source += `import { defineCapability } from '../../define.ts';

const options = {
${shared}
  description: ${q(prompt)},
  effect: ${q(kind)},
  ${kind === 'read' ? query : 'input: z.strictObject({ id: z.string().trim().min(1).max(80) }),'}
} as const;

`;
    if (kind === 'read')
      source += `// Explicitly select what the model may read. Never return the upstream payload directly.
const response = z.object({ count: z.number().int().nonnegative() });
const capability = defineCapability({
  ...options,
  handler: async (ctx, { period }) => {
    ${get ? 'return response.parse(await ' + get + ');' : blocked}
  },
});
const sample = defineCapability({ ...options, handler: async () => response.parse({ count: 42 }) });
`;
    else
      source += `// Implement both with the same scoped service. Recheck access, audit and deduplicate the write.
const capability = defineCapability({
  ...options,
  preview: async (ctx, { id }) => { ${blocked} },
  handler: async (ctx, { id }) => { ${blocked} },
});
const sample = defineCapability({
  ...options,
  preview: async (_ctx, { id }) => 'Simulate ' + options.name + ' for ' + id + ' (no writes).',
  handler: async (_ctx, { id }) => ({ simulated: true, id }),
});
`;
  }
  source += `
// Keep false until you have verified permissions and results in tests.
export default { publish: false, needsApi: ${Boolean(route)}, capability, sample };
`;
  mkdirSync(tools, { recursive: true });
  writeFileSync(resolve(tools, file), source, { flag: 'wx' });
  writeFileSync(resolve(folder, 'modules.ts'), index);
  console.log('Created packages/core/src/company/tools/' + file + ' (local sample only).');
  console.log(
    'pnpm run ' +
      settings.slug +
      ' ' +
      name.replace('.', ' ').replace(/[A-Z]/g, (c) => '-' + c.toLowerCase()) +
      (kind === 'change' ? ' --id test --dry-run' : ' --period current'),
  );
  if (kind === 'report') console.log('Restart pnpm preview and open http://127.0.0.1:4311/?tool=' + name.replace('.', '_'));
  console.log('Next: docs/customize.md');
}

function team(endpoint) {
  const url = URL.parse(endpoint);
  requireThat(
    url && url.protocol === 'https:' && url.href === url.origin + '/mcp' && !url.port,
    'Use https://your-host/mcp with no credentials, parameters or custom port.',
  );
  const guide = read(resolve(root, 'docs/team.md'))
    .replaceAll('acme-tools', () => settings.slug + '-tools')
    .replaceAll('Acme', () => settings.name)
    .replaceAll('https://mcp.acme.example/mcp', () => url.href);
  const out = resolve(root, '.data');
  mkdirSync(out, { recursive: true });
  writeFileSync(resolve(out, 'team.md'), guide);
  console.log('Generated .data/team.md. Review before sharing. No credentials are included.');
}

try {
  const {
    positionals: [cmd, ...args],
    values,
  } = parseArgs({
    allowPositionals: true,
    options: Object.fromEntries(['role', 'title', 'question', 'route', 'kind'].map((k) => [k, { type: 'string' }])),
  });
  requireThat(cmd === 'add' || !Object.keys(values).length, 'Options are only supported for add.');
  if (cmd === 'init' && args.length === 2) init(...args);
  else if (cmd === 'add' && args.length === 1) add(args[0], values);
  else if (cmd === 'sync' && !args.length) writeFileSync(resolve(folder, 'modules.ts'), manifest());
  else if (cmd === 'check' && !args.length)
    requireThat(read(resolve(folder, 'modules.ts')) === manifest(), 'Run pnpm company sync to refresh modules.ts.');
  else if (cmd === 'team' && args.length === 1) team(args[0]);
  else if (!cmd || cmd === 'help') console.log(help);
  else throw new Error(help);
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
}
