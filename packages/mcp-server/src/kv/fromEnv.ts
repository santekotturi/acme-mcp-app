import { companyRegistry } from '@acme/core';
import { memoryKV, type KV } from '../grants.ts';
import { upstashKV } from './upstash.ts';

/** Company writes require shared state. Read-only servers and demos can run in memory. */
export function kvFromEnv(env: Record<string, string | undefined>, log: (msg: string) => void = console.warn): KV {
  if (env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN)
    return upstashKV(env.UPSTASH_REDIS_REST_URL, env.UPSTASH_REDIS_REST_TOKEN);
  if (
    env.AUTH_MODE &&
    env.AUTH_MODE !== 'none' &&
    env.MCP_CATALOG !== 'demo' &&
    companyRegistry.list().some((c) => c.effect === 'change')
  ) {
    throw new Error('Published changes need shared confirmation storage. Configure both Upstash settings or inject a durable KV.');
  }
  if (env.AUTH_MODE && env.AUTH_MODE !== 'none' && env.MCP_CATALOG === 'demo') {
    log(
      'Confirmations and card tokens are kept in memory. That is only right with exactly one instance; set UPSTASH_REDIS_REST_URL/TOKEN (or pass your own KV) to scale out.',
    );
  }
  return memoryKV();
}
