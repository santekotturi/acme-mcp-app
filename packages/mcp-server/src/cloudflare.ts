import { createMemoryStore, seedOrders } from '@acme/core';
import html from '@acme/ui/app-html';
import { DurableObject } from 'cloudflare:workers';
import { createApp, type AcmeApp } from './app.ts';
import { loadConfig } from './config.ts';
import type { KV } from './grants.ts';

/**
 * Cloudflare Workers: `wrangler dev` / `wrangler deploy` (wrangler.toml). Settings come from wrangler vars and secrets.
 *
 * Confirmations and card tokens live in one Durable Object. A Durable Object handles one request at a time, which makes
 * set-if-absent and take atomic with no locks. Workers KV would not do: it is eventually consistent, so a token could be
 * spent twice. The demo store starts from the seed in every isolate; bind D1 or your database for real data.
 */
export class Grants extends DurableObject {
  async setIfAbsent(key: string, value: string, ttlMs: number): Promise<boolean> {
    const now = Date.now();
    const existing = await this.ctx.storage.get<{ v: string; exp: number }>(key);
    if (existing && existing.exp > now) return false;
    await this.ctx.storage.put(key, { v: value, exp: now + ttlMs });
    if ((await this.ctx.storage.getAlarm()) === null) await this.ctx.storage.setAlarm(now + 15 * 60_000);
    return true;
  }

  async take(key: string): Promise<string | null> {
    const existing = await this.ctx.storage.get<{ v: string; exp: number }>(key);
    if (!existing) return null;
    await this.ctx.storage.delete(key);
    return existing.exp > Date.now() ? existing.v : null;
  }

  /** Every 15 minutes while anything is stored: drop what has expired. */
  async alarm(): Promise<void> {
    const now = Date.now();
    const all = await this.ctx.storage.list<{ v: string; exp: number }>();
    const dead = [...all].filter(([, e]) => e.exp <= now).map(([k]) => k);
    if (dead.length) await this.ctx.storage.delete(dead);
    if (all.size > dead.length) await this.ctx.storage.setAlarm(now + 15 * 60_000);
  }
}

interface Env {
  readonly GRANTS: DurableObjectNamespace<Grants>;
  readonly [key: string]: unknown;
}

let app: AcmeApp | undefined;

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    if (!app) {
      // A stub is an I/O object, and Workers forbids using one request's I/O objects in another, so get it per call.
      const grants = () => env.GRANTS.get(env.GRANTS.idFromName('grants'));
      const kv: KV = { setIfAbsent: (k, v, ttl) => grants().setIfAbsent(k, v, ttl), take: (k) => grants().take(k) };
      const vars = Object.fromEntries(Object.entries(env).filter((e): e is [string, string] => typeof e[1] === 'string'));
      app = createApp({ config: loadConfig(vars), store: createMemoryStore(seedOrders(new Date())), kv, html });
    }
    return app.fetch(req);
  },
};
