import { existsSync } from 'node:fs';
import path from 'node:path';
import { createJsonStore } from '@acme/core';
import { StdioServerTransport } from '@modelcontextprotocol/server/stdio';
import { loadConfig } from './config.ts';
import { createAcmeServer } from './server.ts';

/**
 * The same server over stdio, for a desktop app that launches it as a local process (Claude Desktop's
 * claude_desktop_config.json). It runs as whoever started it: ACME_USER and ACME_ROLES, like the CLI.
 */
const envFile = path.resolve(import.meta.dirname, '..', '..', '..', '.env');
if (existsSync(envFile)) process.loadEnvFile(envFile);

const config = loadConfig({ ...process.env, AUTH_MODE: 'none' });
const email = process.env.ACME_USER ?? 'local@acme.example';
const server = createAcmeServer({
  principal: { id: email, email, roles: (process.env.ACME_ROLES ?? 'admin').split(',') },
  config,
  store: createJsonStore(config.dataFile),
});
await server.connect(new StdioServerTransport());
