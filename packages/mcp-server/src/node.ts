import { company } from '@acme/core';
import { existsSync } from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';
import { createJsonStore } from '@acme/core/json-store';
import html from '@acme/ui/app-html';
import { createApp } from './app.ts';
import { loadConfig } from './config.ts';
import { kvFromEnv } from './kv/fromEnv.ts';

/**
 * Node (local dev, Docker, Cloud Run, Fly.io, Rivet, ECS, Render, Railway, a VM): a plain node:http server that turns each
 * request into a web `Request` for the app.
 */
const root = path.resolve(import.meta.dirname, '..', '..', '..');
if (existsSync(path.join(root, '.env'))) process.loadEnvFile(path.join(root, '.env'));

const env = process.env;
const config = loadConfig(env);
const app = createApp({
  config,
  store: createJsonStore(env.ACME_DATA_FILE ? path.resolve(root, env.ACME_DATA_FILE) : path.join(root, '.data', 'acme.json')),
  kv: kvFromEnv(env),
  html,
});

const MAX_BODY = 1_000_000;

// Locally, listen on loopback only. In a container, on every interface.
const host = config.authMode === 'none' ? '127.0.0.1' : '0.0.0.0';

createServer(async (req, res) => {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += (chunk as Buffer).length;
    if (size > MAX_BODY) {
      res.writeHead(413, { 'content-type': 'application/json' }).end('{"error":"Request too large."}');
      return;
    }
    chunks.push(chunk as Buffer);
  }
  const headers = new Headers();
  for (const [k, v] of Object.entries(req.headers)) if (v !== undefined) headers.set(k, Array.isArray(v) ? v.join(', ') : v);
  const method = req.method ?? 'GET';
  const request = new Request(`http://${req.headers.host ?? 'localhost'}${req.url ?? '/'}`, {
    method,
    headers,
    ...(method === 'GET' || method === 'HEAD' ? {} : { body: Buffer.concat(chunks) }),
  });
  const response = await app.fetch(request, { clientAddress: req.socket.remoteAddress });
  res.writeHead(response.status, Object.fromEntries(response.headers));
  res.end(Buffer.from(await response.arrayBuffer()));
}).listen(config.port, host, () => {
  console.log(`${company.name} MCP server on http://${host === '0.0.0.0' ? 'localhost' : host}:${config.port}/mcp (node, auth: ${config.authMode}, catalog: ${config.catalog})`);
});
