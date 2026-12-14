import { companyRegistry, needsApi, registry, type Store } from '@acme/core';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/server';
import { bindCompanyApi } from './companyApi.ts';
import { createAuthenticator, protectedResourceMetadata } from './auth.ts';
import type { Config } from './config.ts';
import { createGrants, type KV } from './grants.ts';
import { createAcmeServer } from './server.ts';
import { claudeUiDomain } from './ui.ts';

const MAX_BODY = 1_000_000;

export interface AppDeps {
  readonly config: Config;
  /** Your data. `@acme/core` ships a JSON-file store (Node) and an in-memory one; production passes its database. */
  readonly store: Store;
  /** Shared state for confirmations and spent card tokens (`grants.ts`). */
  readonly kv: KV;
  /** The built card HTML (`import html from '@acme/ui/app-html'`). */
  readonly html: string;
  readonly log?: (event: string, fields: Record<string, unknown>) => void;
  readonly now?: () => Date;
}

export interface RequestContext {
  /** The socket's remote address, when the runtime knows it. Only `AUTH_MODE=none` uses it (to insist on 127.0.0.1). */
  readonly clientAddress?: string;
}

const json = (status: number, body: unknown, headers: Record<string, string> = {}): Response =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...headers } });

/** One JSON line per event: Cloud Run, CloudWatch, Fly, Workers logs and most log tools parse it. Never log tokens or bodies. */
const defaultLog = (event: string, fields: Record<string, unknown>): void => console.log(JSON.stringify({ severity: 'INFO', event, ...fields }));

/**
 * The whole server as one web-standard handler: `Request` in, `Response` out. It has no idea what it runs on. Each
 * platform gets a few lines that hand it requests: `node.ts`, `bun.ts`, `deno.ts`, `lambda.ts`, `cloudflare.ts`.
 *
 * Stateless: every POST /mcp builds a new McpServer for the signed-in person, answers and is gone. The only state between
 * requests is in `kv`, so any instance (or isolate, or Lambda) can answer any call when `kv` is shared.
 */
export function createApp(deps: AppDeps) {
  const { config } = deps;
  const active = config.catalog === 'company' ? companyRegistry : registry;
  if (!active.list().length) throw new Error('No published company tools. See docs/customize.md or set MCP_CATALOG=demo for sample data.');
  if (config.catalog === 'company' && needsApi && !config.api) throw new Error('Published tools need COMPANY_API_URL and COMPANY_API_TOKEN.');
  const log = deps.log ?? defaultLog;
  const authenticate = createAuthenticator(config);
  const grants = createGrants(deps.kv, config.cardSecret);
  const origins = new Set([...config.allowedOrigins, ...(config.publicUrl ? [new URL(config.publicUrl).origin] : [])]);
  const connectorUrl = config.publicUrl ? `${config.publicUrl}/mcp` : undefined;
  const domain = connectorUrl?.startsWith('https://') ? claudeUiDomain(connectorUrl) : Promise.resolve(undefined);

  async function handle(req: Request, ctx: RequestContext): Promise<Response> {
    const url = new URL(req.url);

    // Cloud Run reserves /healthz, so health lives at /health.
    if (url.pathname === '/health') return json(200, { ok: true });

    if (url.pathname.startsWith('/.well-known/oauth-protected-resource')) {
      if (config.authMode !== 'oidc') return json(404, { error: 'This server does not use OAuth.' });
      return json(200, protectedResourceMetadata(config), { 'cache-control': 'public, max-age=3600' });
    }

    if (url.pathname !== '/mcp') return json(404, { error: 'Not found.' });

    // Stateless: no server-to-client stream (GET) and no sessions to end (DELETE).
    if (req.method !== 'POST') return json(405, { error: 'Use POST.' }, { allow: 'POST' });

    // A browser page may not drive this server from another site (DNS rebinding, CSRF). Server-to-server calls, which is
    // how Claude's connectors call, carry no Origin.
    const origin = req.headers.get('origin');
    if (origin && !origins.has(origin)) return json(403, { error: 'Origin not allowed.' });

    const auth = await authenticate(req, ctx.clientAddress);
    if (!auth.ok) return json(auth.status, { error: auth.message }, auth.wwwAuthenticate ? { 'www-authenticate': auth.wwwAuthenticate } : {});

    if (Number(req.headers.get('content-length') ?? 0) > MAX_BODY) return json(413, { error: 'Request too large.' });
    const text = await req.text();
    if (text.length > MAX_BODY) return json(413, { error: 'Request too large.' });
    let body: unknown;
    try {
      body = JSON.parse(text);
    } catch {
      return json(400, { error: 'The body is not JSON.' });
    }

    const started = Date.now();
    const rpc = body as { method?: string; params?: { name?: string } } | null;
    const server = createAcmeServer({
      principal: auth.principal,
      registry: active,
      readApi: config.api ? bindCompanyApi(config.api, auth.principal) : undefined,
      store: deps.store,
      grants,
      ui: { html: deps.html, domain: await domain },
      ...(deps.now ? { now: deps.now } : {}),
    });
    const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
    await server.connect(transport);
    try {
      const res = await transport.handleRequest(req, { parsedBody: body });
      log('mcp_request', {
        who: auth.principal.email,
        method: rpc?.method,
        tool: rpc?.method === 'tools/call' ? rpc.params?.name : undefined,
        status: res.status,
        ms: Date.now() - started,
      });
      return res;
    } finally {
      // JSON responses are complete when handleRequest returns, so the server can go.
      void transport.close().catch(() => {});
      void server.close().catch(() => {});
    }
  }

  return {
    async fetch(req: Request, ctx: RequestContext = {}): Promise<Response> {
      try {
        return await handle(req, ctx);
      } catch {
        console.error(JSON.stringify({ severity: 'ERROR', event: 'unhandled' }));
        return json(500, { error: 'Internal error.' });
      }
    },
  };
}

export type AcmeApp = ReturnType<typeof createApp>;
