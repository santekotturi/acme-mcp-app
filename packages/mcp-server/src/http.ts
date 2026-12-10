import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import type { Store } from '@acme/core';
import { NodeStreamableHTTPServerTransport } from '@modelcontextprotocol/node';
import { createAuthenticator, protectedResourceMetadata } from './auth.ts';
import type { Config } from './config.ts';
import { createAcmeServer } from './server.ts';

const MAX_BODY = 1_000_000;

function json(res: ServerResponse, status: number, body: unknown, headers: Record<string, string> = {}): void {
  res.writeHead(status, { 'content-type': 'application/json', ...headers });
  res.end(JSON.stringify(body));
}

async function readJson(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += (chunk as Buffer).length;
    if (size > MAX_BODY) throw Object.assign(new Error('Request too large.'), { status: 413 });
    chunks.push(chunk as Buffer);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || 'null');
}

const log = (event: string, fields: Record<string, unknown> = {}): void => {
  // One JSON line per event: Cloud Run and most log tools parse it. Never log tokens or request bodies.
  process.stdout.write(`${JSON.stringify({ severity: 'INFO', event, ...fields })}\n`);
};

/**
 * The HTTP front door. Stateless Streamable HTTP: every POST /mcp builds a new McpServer for the signed-in person, answers,
 * and is gone. No sessions to pin, so any number of instances can serve any client.
 */
export function createHttpServer(config: Config, store: Store): Server {
  const authenticate = createAuthenticator(config);
  const origins = new Set([...config.allowedOrigins, ...(config.publicUrl ? [new URL(config.publicUrl).origin] : [])]);

  return createServer((req, res) => {
    void handle(req, res).catch((err: unknown) => {
      const status = (err as { status?: number }).status ?? 500;
      if (status === 500) process.stderr.write(`${JSON.stringify({ severity: 'ERROR', event: 'unhandled', message: String(err) })}\n`);
      if (!res.headersSent) json(res, status, { error: status === 500 ? 'Internal error.' : (err as Error).message });
    });
  });

  async function handle(req: IncomingMessage, res: ServerResponse): Promise<void> {
    const url = new URL(req.url ?? '/', 'http://localhost');

    // Cloud Run reserves /healthz, so health lives at /health.
    if (url.pathname === '/health') return json(res, 200, { ok: true });

    if (url.pathname.startsWith('/.well-known/oauth-protected-resource')) {
      if (config.authMode !== 'oidc') return json(res, 404, { error: 'This server does not use OAuth.' });
      return json(res, 200, protectedResourceMetadata(config), { 'cache-control': 'public, max-age=3600' });
    }

    if (url.pathname !== '/mcp') return json(res, 404, { error: 'Not found.' });

    // Stateless: no server-to-client stream (GET) and no sessions to end (DELETE).
    if (req.method !== 'POST') return json(res, 405, { error: 'Use POST.' }, { allow: 'POST' });

    // A browser page may not drive this server from another site (DNS rebinding and CSRF). Server-to-server calls, which
    // is how Claude's connectors call, carry no Origin.
    const origin = req.headers.origin;
    if (origin && !origins.has(origin)) return json(res, 403, { error: 'Origin not allowed.' });

    const auth = await authenticate(req);
    if (!auth.ok) {
      return json(res, auth.status, { error: auth.message }, auth.wwwAuthenticate ? { 'www-authenticate': auth.wwwAuthenticate } : {});
    }

    const body = await readJson(req);
    const started = Date.now();
    const rpc = body as { method?: string; params?: { name?: string } } | null;
    const server = createAcmeServer({ principal: auth.principal, config, store });
    const transport = new NodeStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
    res.on('close', () => {
      void transport.close().catch(() => {});
      void server.close().catch(() => {});
    });
    await server.connect(transport);
    await transport.handleRequest(req, res, body);
    log('mcp_request', {
      who: auth.principal.email,
      method: rpc?.method,
      tool: rpc?.method === 'tools/call' ? rpc.params?.name : undefined,
      status: res.statusCode,
      ms: Date.now() - started,
    });
  }
}
