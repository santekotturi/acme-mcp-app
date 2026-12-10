import { memoryKV, type KV } from '../grants.ts';
import { upstashKV } from './upstash.ts';

/** Shared store when one is configured, otherwise this process's memory (fine for a single instance). */
export function kvFromEnv(env: Record<string, string | undefined>, log: (msg: string) => void = console.warn): KV {
  if (env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN) return upstashKV(env.UPSTASH_REDIS_REST_URL, env.UPSTASH_REDIS_REST_TOKEN);
  if (env.AUTH_MODE && env.AUTH_MODE !== 'none') {
    log('Confirmations and card tokens are kept in memory. That is only right with exactly one instance; set UPSTASH_REDIS_REST_URL/TOKEN (or pass your own KV) to scale out.');
  }
  return memoryKV();
}
