import { createMemoryStore, seedOrders } from '@acme/core';
import html from '@acme/ui/app-html';
import { createApp } from './app.ts';
import { loadConfig } from './config.ts';
import { kvFromEnv } from './kv/fromEnv.ts';

/**
 * Deno (and Deno Deploy): `deno run --allow-net --allow-env --allow-read src/deno.ts`. Uses the in-memory demo store, so
 * nothing needs file-system write access; pass your database's store instead.
 */
declare const Deno: {
  env: { toObject(): Record<string, string> };
  serve(
    options: { port: number; hostname: string },
    handler: (req: Request, info: { remoteAddr: { hostname: string } }) => Promise<Response>,
  ): unknown;
};

const env = Deno.env.toObject();
const config = loadConfig(env);
const app = createApp({ config, store: createMemoryStore(seedOrders(new Date())), kv: kvFromEnv(env), html });
const hostname = config.authMode === 'none' ? '127.0.0.1' : '0.0.0.0';
Deno.serve({ port: config.port, hostname }, (req, info) => app.fetch(req, { clientAddress: info.remoteAddr.hostname }));
