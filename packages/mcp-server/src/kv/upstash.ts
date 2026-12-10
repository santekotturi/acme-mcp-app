import type { KV } from '../grants.ts';

/**
 * Upstash Redis over its REST API: plain `fetch`, so it works from Lambda, Workers, Vercel, Fly and anywhere else, with
 * no connection to keep open. Set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN.
 * Any Redis with a REST proxy that speaks the same protocol works too.
 */
export function upstashKV(url: string, token: string): KV {
  async function command(args: (string | number)[]): Promise<unknown> {
    const res = await fetch(url, {
      method: 'POST',
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: JSON.stringify(args),
    });
    if (!res.ok) throw new Error(`Upstash ${args[0]} failed (${res.status}).`);
    return ((await res.json()) as { result: unknown }).result;
  }
  return {
    async setIfAbsent(key, value, ttlMs) {
      return (await command(['SET', key, value, 'NX', 'PX', Math.max(1, Math.round(ttlMs))])) === 'OK';
    },
    async take(key) {
      return ((await command(['GETDEL', key])) as string | null) ?? null;
    },
  };
}
