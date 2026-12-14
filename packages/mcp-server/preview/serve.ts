import { createServer } from 'node:http';
import path from 'node:path';
import { company, registry } from '@acme/core';
import { createJsonStore } from '@acme/core/json-store';
import html from '@acme/ui/app-html';
import { Client } from '@modelcontextprotocol/client';
import { EXTENSION_ID, RESOURCE_MIME_TYPE } from '@modelcontextprotocol/ext-apps/server';
import { InMemoryTransport } from '@modelcontextprotocol/server';
import { createServer as createVite } from 'vite';
import { loadConfig } from '../src/config.ts';
import { createAcmeServer } from '../src/server.ts';
import { createGrants, memoryKV } from '../src/grants.ts';

/** `pnpm preview`: the preview host on http://127.0.0.1:4311, backed by the real server and your local data. */
const config = loadConfig({ ...process.env, AUTH_MODE: 'none', MCP_CATALOG: 'demo' });
const root = path.resolve(import.meta.dirname, '..', '..', '..');
const store = createJsonStore(
  process.env.ACME_DATA_FILE ? path.resolve(root, process.env.ACME_DATA_FILE) : path.join(root, '.data', 'acme.json'),
);
const grants = createGrants(memoryKV(), config.cardSecret);
const principal = { id: 'dev', email: 'dev@acme.local', roles: config.devRoles };

async function callTool(name: string, args: Record<string, unknown>): Promise<unknown> {
  const server = createAcmeServer({ principal, store, grants, ui: { html } });
  const client = new Client(
    { name: 'preview', version: '0' },
    { capabilities: { extensions: { [EXTENSION_ID]: { mimeTypes: [RESOURCE_MIME_TYPE] } } } },
  );
  const [a, b] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(a), client.connect(b)]);
  try {
    return await client.callTool({ name, arguments: args });
  } finally {
    await client.close();
  }
}

const vite = await createVite({ root: import.meta.dirname, server: { middlewareMode: true }, appType: 'spa', logLevel: 'warn' });
const port = Number(process.env.PREVIEW_PORT ?? 4311);

createServer(async (req, res) => {
  try {
    if (req.headers.host !== '127.0.0.1:' + port && req.headers.host !== 'localhost:' + port) {
      return void res.writeHead(403).end();
    }
    if (req.url === '/api/cards') {
      const cards = registry
        .search('', principal.roles)
        .filter((c) => c.name === 'orders.late' || registry.get(c.name)?.report)
        .map((c) => ({
          tool: c.name === 'orders.late' ? 'late_orders' : c.name.replace('.', '_'),
          title: registry.get(c.name)?.report?.title ?? 'Late orders',
        }));
      res.writeHead(200, { 'content-type': 'application/json' });
      return void res.end(JSON.stringify({ company: company.name, cards }));
    }
    if (req.url === '/api/app.html') {
      res.writeHead(200, { 'content-type': 'text/html' });
      return void res.end(html);
    }
    if (req.url === '/api/call' && req.method === 'POST') {
      if (
        (req.headers.origin && req.headers.origin !== 'http://' + req.headers.host) ||
        !req.headers['content-type']?.startsWith('application/json')
      )
        return void res.writeHead(403).end();
      let body = '';
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 100000) return void res.writeHead(413).end();
      }
      const { name, arguments: args } = JSON.parse(body) as { name: string; arguments: Record<string, unknown> };
      res.writeHead(200, { 'content-type': 'application/json' });
      return void res.end(JSON.stringify(await callTool(name, args ?? {})));
    }
    vite.middlewares(req, res);
  } catch (err) {
    res.writeHead(500, { 'content-type': 'text/plain' });
    res.end(String(err));
  }
}).listen(port, '127.0.0.1', () => {
  console.log(`Card preview on http://127.0.0.1:${port}/  (try ?tool=late_orders&theme=dark&width=390)`);
});
