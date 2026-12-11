import { decodeText, equalBytes, fromBase64Url, hmacSha256, toBase64Url } from './crypto.ts';

/**
 * The only state the server keeps between requests: changes waiting for a person's OK, and card-button tokens already
 * spent. It needs two atomic operations, which every shared store can do:
 *
 * - `setIfAbsent`: write a key only if it isn't there, with an expiry (Redis `SET NX PX`, DynamoDB
 *   `attribute_not_exists`, a Durable Object, Postgres `INSERT … ON CONFLICT DO NOTHING`).
 * - `take`: read a key and delete it in one step, so two requests can't both spend it (Redis `GETDEL`, DynamoDB
 *   `DeleteItem` with `ReturnValues: ALL_OLD`).
 *
 * `memoryKV` is right for one process. With more than one instance or a serverless platform (Lambda, Workers, Vercel),
 * use a shared one (`kv/upstash.ts`, `kv/durableObject.ts`) or write yours: two methods.
 */
export interface KV {
  setIfAbsent(key: string, value: string, ttlMs: number): Promise<boolean>;
  take(key: string): Promise<string | null>;
}

export function memoryKV(now: () => number = Date.now): KV {
  const map = new Map<string, { value: string; exp: number }>();
  const sweep = (): void => {
    const t = now();
    for (const [k, v] of map) if (v.exp < t) map.delete(k);
  };
  return {
    async setIfAbsent(key, value, ttlMs) {
      sweep();
      if (map.has(key)) return false;
      map.set(key, { value, exp: now() + ttlMs });
      return true;
    },
    async take(key) {
      sweep();
      const v = map.get(key);
      map.delete(key);
      return v ? v.value : null;
    },
  };
}

const TEN_MINUTES = 10 * 60_000;

export interface PendingChange {
  readonly principalId: string;
  readonly name: string;
  readonly input: unknown;
  readonly preview: string;
}

interface CardGrant {
  readonly sub: string;
  readonly action: string;
  readonly target: string;
  readonly exp: number;
  readonly nonce: string;
}

export type GrantSpec = Omit<CardGrant, 'exp' | 'nonce'>;

export function createGrants(kv: KV, secret: string, now: () => number = Date.now) {
  return {
    /** run_capability → a person agrees → confirm_capability. */
    async holdConfirmation(p: PendingChange): Promise<string> {
      const id = crypto.randomUUID();
      await kv.setIfAbsent(`confirm:${id}`, JSON.stringify(p), TEN_MINUTES);
      return id;
    },

    /** Spends a confirmation: only for the person it was made for, once, within ten minutes. */
    async takeConfirmation(id: string, principalId: string): Promise<PendingChange | null> {
      const raw = await kv.take(`confirm:${id}`);
      if (!raw) return null;
      const p = JSON.parse(raw) as PendingChange;
      return p.principalId === principalId ? p : null;
    },

    /**
     * A card button's permission slip, minted when the server draws the card. It travels only in the result's `_meta`,
     * which the model never reads, so only the card (the person's click) can spend it. Signed, so it needs no storage
     * until it's spent.
     */
    async mintCardToken(g: GrantSpec): Promise<string> {
      const body = toBase64Url(JSON.stringify({ ...g, exp: now() + TEN_MINUTES, nonce: crypto.randomUUID() } satisfies CardGrant));
      return `${body}.${toBase64Url(await hmacSha256(secret, body))}`;
    },

    async spendCardToken(token: string, expect: GrantSpec): Promise<{ ok: true } | { ok: false; reason: string }> {
      const [body, sig] = token.split('.');
      if (!body || !sig) return { ok: false, reason: 'malformed' };
      if (!equalBytes(fromBase64Url(sig), await hmacSha256(secret, body))) return { ok: false, reason: 'bad signature' };
      const g = JSON.parse(decodeText(fromBase64Url(body))) as CardGrant;
      if (g.sub !== expect.sub || g.action !== expect.action || g.target !== expect.target) return { ok: false, reason: 'wrong grant' };
      if (g.exp < now()) return { ok: false, reason: 'expired' };
      const fresh = await kv.setIfAbsent(`spent:${g.nonce}`, '1', g.exp - now() + 60_000);
      return fresh ? { ok: true } : { ok: false, reason: 'already used' };
    },
  };
}

export type Grants = ReturnType<typeof createGrants>;
