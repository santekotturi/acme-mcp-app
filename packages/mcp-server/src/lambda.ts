import { createMemoryStore, seedOrders } from '@acme/core';
import html from '@acme/ui/app-html';
import { createApp, type AcmeApp } from './app.ts';
import { loadConfig } from './config.ts';
import { kvFromEnv } from './kv/fromEnv.ts';

/**
 * AWS Lambda behind a Function URL or an API Gateway HTTP API (payload v2). `pnpm --filter @acme/mcp-server build:lambda`
 * bundles this file into dist/lambda/index.mjs; deploy/aws/template.yaml deploys it.
 *
 * Lambda runs many copies at once, so confirmations and card tokens must live in a shared store: set
 * UPSTASH_REDIS_REST_URL/TOKEN, or pass a DynamoDB-backed KV (two methods, see grants.ts). The demo store below starts
 * from the seed in every copy; give it your database.
 */
interface HttpEvent {
  readonly rawPath: string;
  readonly rawQueryString?: string;
  readonly headers?: Record<string, string | undefined>;
  readonly body?: string;
  readonly isBase64Encoded?: boolean;
  readonly requestContext: { readonly domainName: string; readonly http: { readonly method: string } };
}

interface HttpResult {
  statusCode: number;
  headers: Record<string, string>;
  body: string;
  isBase64Encoded: false;
}

let app: AcmeApp | undefined;

export async function handler(event: HttpEvent): Promise<HttpResult> {
  app ??= createApp({
    config: loadConfig(process.env),
    store: createMemoryStore(seedOrders(new Date())),
    kv: kvFromEnv(process.env),
    html,
  });
  const method = event.requestContext.http.method;
  const headers = new Headers();
  for (const [k, v] of Object.entries(event.headers ?? {})) if (v !== undefined) headers.set(k, v);
  const body = event.body === undefined ? undefined : event.isBase64Encoded ? Buffer.from(event.body, 'base64') : event.body;
  const url = `https://${event.requestContext.domainName}${event.rawPath}${event.rawQueryString ? `?${event.rawQueryString}` : ''}`;
  const res = await app.fetch(new Request(url, { method, headers, ...(method === 'GET' || method === 'HEAD' || body === undefined ? {} : { body }) }));
  return { statusCode: res.status, headers: Object.fromEntries(res.headers), body: await res.text(), isBase64Encoded: false };
}
