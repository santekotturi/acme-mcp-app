import path from 'node:path';
import { createJsonStore } from '@acme/core/json-store';
import html from '@acme/ui/app-html';
import { createApp } from './app.ts';
import { loadConfig } from './config.ts';
import { kvFromEnv } from './kv/fromEnv.ts';

/** Bun: `bun src/bun.ts`. Bun runs the TypeScript directly and reads .env itself. */
declare const Bun: {
  env: Record<string, string | undefined>;
  serve(options: {
    port: number;
    hostname: string;
    fetch(req: Request, server: { requestIP(req: Request): { address: string } | null }): Promise<Response>;
  }): unknown;
};

const root = path.resolve(import.meta.dirname, '..', '..', '..');
const config = loadConfig(Bun.env);
const app = createApp({
  config,
  store: createJsonStore(Bun.env.ACME_DATA_FILE ? path.resolve(root, Bun.env.ACME_DATA_FILE) : path.join(root, '.data', 'acme.json')),
  kv: kvFromEnv(Bun.env),
  html,
});
const hostname = config.authMode === 'none' ? '127.0.0.1' : '0.0.0.0';
Bun.serve({ port: config.port, hostname, fetch: (req, server) => app.fetch(req, { clientAddress: server.requestIP(req)?.address }) });
console.log(`Acme MCP server on http://${hostname}:${config.port}/mcp (bun, auth: ${config.authMode})`);
