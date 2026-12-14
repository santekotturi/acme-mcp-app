import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { createInterface } from 'node:readline/promises';
import { createJsonStore } from '@acme/core/json-store';
import { CapabilityError, company, companyRegistry, registry, type AnyCapability, type CapabilityContext, type Principal } from '@acme/core';
import { Command, Option } from 'commander';
import { remoteIdentity, remoteRead } from './remote.ts';
import { z } from 'zod';

/**
 * The `acme` CLI. Every command is generated from the capability registry: `orders.late` becomes `acme orders late`, its
 * zod input becomes the flags. There is no hand-written command to keep in sync with the MCP server.
 *
 * Only explicit --live reads use the authenticated HTTP endpoint. Local examples never call it.
 */
const live = process.argv[2] === '--live';
if (live) process.argv.splice(2, 1);

const ROOT = path.resolve(import.meta.dirname, '..', '..', '..');

function principal(): Principal {
  const email =
    process.env.ACME_USER ??
    (() => {
      try {
        return execFileSync('git', ['config', 'user.email'], { encoding: 'utf8' }).trim();
      } catch {
        return '';
      }
    })() ??
    '';
  return {
    id: email || 'local',
    email: email || 'local@acme.example',
    roles: (process.env.ACME_ROLES ?? 'admin').split(',').map((r) => r.trim()).filter(Boolean),
  };
}

const ctx: CapabilityContext = {
  principal: principal(),
  store: createJsonStore(process.env.ACME_DATA_FILE ?? path.join(ROOT, '.data', 'acme.json')),
  now: () => new Date(),
  via: 'cli',
};

interface JsonProp {
  type?: string | string[];
  enum?: unknown[];
  description?: string;
  default?: unknown;
}

const kebab = (s: string): string => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/** Turns a flag's string into the type the schema wants; zod checks it after. */
function coerce(prop: JsonProp, raw: string): unknown {
  const type = Array.isArray(prop.type) ? prop.type[0] : prop.type;
  if (type === 'number' || type === 'integer') return Number(raw);
  if (type === 'array') return raw.split(',').map((part) => part.trim());
  if (type === 'boolean') return raw !== 'false';
  return raw;
}

async function confirm(question: string): Promise<boolean> {
  if (!process.stdin.isTTY) return false;
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await rl.question(`${question} [y/N] `);
  rl.close();
  return /^y(es)?$/i.test(answer.trim());
}

function addCommand(group: Command, cap: AnyCapability): void {
  const verb = cap.name.split('.')[1]!;
  const schema = z.toJSONSchema(cap.input, { io: 'input' }) as { properties?: Record<string, JsonProp>; required?: string[] };
  const props = schema.properties ?? {};
  const positional = cap.cli?.positional;
  const cmd = group.command(positional ? `${kebab(verb)} <${positional}>` : kebab(verb)).description(cap.description);

  for (const [key, prop] of Object.entries(props)) {
    if (key === positional) continue;
    const flag = prop.type === 'boolean' ? `--${kebab(key)}` : `--${kebab(key)} <value>`;
    const opt = new Option(flag, prop.description ?? '');
    if (prop.enum) opt.choices(prop.enum.map(String));
    if (prop.default !== undefined) opt.default(prop.default);
    cmd.addOption(opt);
  }
  cmd.option('--json', 'print the result as JSON');
  if (cap.effect === 'change') {
    cmd.option('--dry-run', 'show what would happen and stop');
    cmd.option('-y, --yes', 'skip the confirmation prompt');
  }

  cmd.action(async (...args: unknown[]) => {
    const opts = (positional ? args[1] : args[0]) as Record<string, unknown>;
    const input: Record<string, unknown> = {};
    if (positional) input[positional] = args[0];
    for (const [key, prop] of Object.entries(props)) {
      const v = opts[key];
      if (key !== positional && v !== undefined) input[key] = typeof v === 'string' ? coerce(prop, v) : v;
    }

    if (live) {
      console.log(await remoteRead(cap, input, !!opts.json));
      return;
    }
    let result = await registry.invoke(ctx, cap.name, input);
    if (result.status === 'needs_confirmation') {
      console.log(result.preview);
      if (opts.dryRun) return;
      if (!opts.yes && !(await confirm('Go ahead?'))) {
        console.log('Nothing changed.');
        return;
      }
      result = await registry.invoke(ctx, cap.name, input, { confirmed: true });
    }
    if (result.status !== 'ok') return;
    console.log(opts.json || result.text === null ? JSON.stringify(result.output, null, 2) : result.text);
  });
}

const program = new Command(company.slug).description(company.name + (live ? ' · authenticated reads' : ' · local sample data')).showHelpAfterError();
const groups = new Map<string, Command>();
for (const cap of (live ? companyRegistry : registry).list()) {
  if (live && cap.effect === 'change') continue;
  const name = cap.name.split('.')[0]!;
  if (!groups.has(name)) groups.set(name, program.command(name).description(`${name} commands`));
  addCommand(groups.get(name)!, cap);
}
program
  .command('whoami')
  .description('Who the CLI runs as')
  .action(async () => console.log(live ? await remoteIdentity() : `${ctx.principal.email} (${ctx.principal.roles.join(', ')})`));

try {
  await program.parseAsync();
} catch (err) {
  if (err instanceof CapabilityError) {
    console.error(err.message);
    process.exit(2);
  }
  if (live) {
    console.error('Company request failed. Check the endpoint, network and sign-in.');
    process.exit(1);
  }
  throw err;
}
