import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';

/**
 * Two short-lived, single-use grants. Both live in this process's memory, which is right for one instance (the default
 * deploy). With more than one instance, move `used` and `pending` to a shared store (Redis, Firestore, Postgres) so a
 * confirmation made on one instance is found, and spent, on every other.
 */

const TEN_MINUTES = 10 * 60_000;

// ---- confirmations: run_capability -> a person agrees -> confirm_capability -------------------------------------------

interface Pending {
  readonly principalId: string;
  readonly name: string;
  readonly input: unknown;
  readonly preview: string;
  readonly expiresAt: number;
}

const pending = new Map<string, Pending>();

export function holdConfirmation(p: Omit<Pending, 'expiresAt'>, now = Date.now()): string {
  for (const [id, v] of pending) if (v.expiresAt < now) pending.delete(id);
  const id = randomUUID();
  pending.set(id, { ...p, expiresAt: now + TEN_MINUTES });
  return id;
}

/** Spends a confirmation: only the person it was made for, once, within ten minutes. */
export function takeConfirmation(id: string, principalId: string, now = Date.now()): Pending | null {
  const p = pending.get(id);
  if (!p || p.principalId !== principalId) return null;
  pending.delete(id);
  return p.expiresAt < now ? null : p;
}

// ---- card tokens: minted when a card is drawn, spent by the person's click --------------------------------------------

interface Grant {
  readonly sub: string;
  readonly action: string;
  readonly target: string;
  readonly exp: number;
  readonly nonce: string;
}

const used = new Map<string, number>();
const b64 = (s: string | Buffer): string => Buffer.from(s).toString('base64url');

/**
 * A card button's permission slip. The server mints it when it draws the card and it travels only in the result's
 * `_meta`, which the model never reads, so only the card (the person's click) can spend it. It names the person, the
 * action and the one record, and expires.
 */
export function mintCardToken(secret: string, g: Omit<Grant, 'exp' | 'nonce'>, now = Date.now()): string {
  const body = b64(JSON.stringify({ ...g, exp: now + TEN_MINUTES, nonce: randomUUID() } satisfies Grant));
  return `${body}.${b64(createHmac('sha256', secret).update(body).digest())}`;
}

export function spendCardToken(
  secret: string,
  token: string,
  expect: Omit<Grant, 'exp' | 'nonce'>,
  now = Date.now(),
): { ok: true } | { ok: false; reason: string } {
  const [body, sig] = token.split('.');
  if (!body || !sig) return { ok: false, reason: 'malformed' };
  const want = createHmac('sha256', secret).update(body).digest();
  const got = Buffer.from(sig, 'base64url');
  if (got.length !== want.length || !timingSafeEqual(got, want)) return { ok: false, reason: 'bad signature' };
  const g = JSON.parse(Buffer.from(body, 'base64url').toString()) as Grant;
  if (g.sub !== expect.sub || g.action !== expect.action || g.target !== expect.target) return { ok: false, reason: 'wrong grant' };
  if (g.exp < now) return { ok: false, reason: 'expired' };
  for (const [n, exp] of used) if (exp < now) used.delete(n);
  if (used.has(g.nonce)) return { ok: false, reason: 'already used' };
  used.set(g.nonce, g.exp);
  return { ok: true };
}
