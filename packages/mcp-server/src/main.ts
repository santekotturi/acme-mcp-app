import { existsSync } from 'node:fs';
import path from 'node:path';
import { createJsonStore } from '@acme/core';
import { loadConfig } from './config.ts';
import { createHttpServer } from './http.ts';
import { appHtml } from './ui.ts';

const envFile = path.resolve(import.meta.dirname, '..', '..', '..', '.env');
if (existsSync(envFile)) process.loadEnvFile(envFile);

const config = loadConfig();
const store = createJsonStore(config.dataFile);
await appHtml(); // warm the card HTML so the first card does not wait on disk

// Locally, listen on loopback only. In a container, listen on every interface.
const host = config.authMode === 'none' ? '127.0.0.1' : '0.0.0.0';
createHttpServer(config, store).listen(config.port, host, () => {
  console.log(`Acme MCP server on http://${host === '0.0.0.0' ? 'localhost' : host}:${config.port}/mcp (auth: ${config.authMode})`);
});
