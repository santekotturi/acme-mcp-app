import { existsSync } from 'node:fs';
import path from 'node:path';
import { createJsonStore } from '@acme/core/json-store';
import html from '@acme/ui/app-html';
import { StdioServerTransport } from '@modelcontextprotocol/server/stdio';
import { loadConfig } from './config.ts';
import { createGrants, memoryKV } from './grants.ts';
import { createAcmeServer } from './server.ts';

/**
 * The same server over stdio, for a desktop app that launches it as a local process (Claude Desktop's
 * claude_desktop_config.json). It runs as whoever started it: ACME_USER and ACME_ROLES, like the CLI.
 */
const root = path.resolve(import.meta.dirname, '..', '..', '..');
if (existsSync(path.join(root, '.env'))) process.loadEnvFile(path.join(root, '.env'));

const config = loadConfig({ ...process.env, AUTH_MODE: 'none' });
const email = process.env.ACME_USER ?? 'local@acme.example';
const server = createAcmeServer({
  principal: { id: email, email, roles: (process.env.ACME_ROLES ?? 'admin').split(',') },
  store: createJsonStore(process.env.ACME_DATA_FILE ? path.resolve(root, process.env.ACME_DATA_FILE) : path.join(root, '.data', 'acme.json')),
  grants: createGrants(memoryKV(), config.cardSecret),
  ui: { html },
});
await server.connect(new StdioServerTransport());
