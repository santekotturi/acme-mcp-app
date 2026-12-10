import { createHash, timingSafeEqual } from 'node:crypto';
import type { IncomingMessage } from 'node:http';
import type { Principal } from '@acme/core';
import { createRemoteJWKSet, jwtVerify, type JWTPayload } from 'jose';
import type { Config } from './config.ts';

export type AuthResult =
  | { readonly ok: true; readonly principal: Principal }
  | { readonly ok: false; readonly status: 401 | 403; readonly message: string; readonly wwwAuthenticate?: string };

const LOOPBACK = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1']);
const sha = (s: string): Buffer => createHash('sha256').update(s).digest();

export const protectedResourceMetadataUrl = (config: Config): string =>
  `${config.publicUrl ?? `http://127.0.0.1:${config.port}`}/.well-known/oauth-protected-resource`;

/**
 * Who is calling `/mcp`. Three modes, one result: a `Principal` the tools act as.
 *
 * - `none`  local development only: loopback address and loopback Host header, or refused.
 * - `token` static bearer tokens, one per person or script.
 * - `oidc`  OAuth 2.1 access tokens from your identity provider, checked against its JWKS, issuer and audience. This is what
 *           claude.ai, Claude Desktop and ChatGPT connectors use: on a 401 they read the `resource_metadata` address, find
 *           your provider there, register themselves and send the person through its sign-in.
 */
export function createAuthenticator(config: Config) {
  // Only OAuth has metadata to point at; a token client just needs to know a bearer token is wanted.
  const challenge = config.authMode === 'oidc' ? `Bearer resource_metadata="${protectedResourceMetadataUrl(config)}"` : 'Bearer realm="acme"';
  const tokens = config.apiTokens.map((t) => ({ ...t, hash: sha(t.token) }));

  let jwks: ReturnType<typeof createRemoteJWKSet> | undefined;
  async function keys(): Promise<ReturnType<typeof createRemoteJWKSet>> {
    if (jwks) return jwks;
    const issuer = config.oidc!.issuer.replace(/\/+$/, '');
    const res = await fetch(`${issuer}/.well-known/openid-configuration`);
    if (!res.ok) throw new Error(`Could not read ${issuer}/.well-known/openid-configuration (${res.status}).`);
    const meta = (await res.json()) as { jwks_uri: string };
    jwks = createRemoteJWKSet(new URL(meta.jwks_uri));
    return jwks;
  }

  const rolesFrom = (payload: JWTPayload): string[] => {
    const raw = payload[config.oidc!.rolesClaim];
    if (Array.isArray(raw)) return raw.map(String);
    if (typeof raw === 'string') return raw.split(/[\s,]+/).filter(Boolean);
    return [];
  };

  return async function authenticate(req: IncomingMessage): Promise<AuthResult> {
    if (config.authMode === 'none') {
      const host = (req.headers.host ?? '').replace(/:\d+$/, '');
      const local = LOOPBACK.has(req.socket.remoteAddress ?? '') && ['127.0.0.1', 'localhost', '[::1]'].includes(host);
      if (!local || req.headers['x-forwarded-for']) {
        return { ok: false, status: 403, message: 'AUTH_MODE=none only answers 127.0.0.1. Use token or oidc behind a tunnel or in the cloud.' };
      }
      return { ok: true, principal: { id: 'dev', email: 'dev@acme.local', roles: config.devRoles } };
    }

    const header = req.headers.authorization ?? '';
    const bearer = /^Bearer\s+(.+)$/i.exec(header)?.[1]?.trim();
    if (!bearer) return { ok: false, status: 401, message: 'Sign in required.', wwwAuthenticate: challenge };

    if (config.authMode === 'token') {
      const h = sha(bearer);
      const match = tokens.find((t) => timingSafeEqual(t.hash, h));
      if (!match) return { ok: false, status: 401, message: 'Unknown token.', wwwAuthenticate: `${challenge}, error="invalid_token"` };
      return { ok: true, principal: { id: match.email, email: match.email, roles: match.roles } };
    }

    try {
      const { payload } = await jwtVerify(bearer, await keys(), { issuer: config.oidc!.issuer, audience: config.oidc!.audience });
      const email = typeof payload.email === 'string' ? payload.email : String(payload.sub);
      return { ok: true, principal: { id: String(payload.sub), email, roles: rolesFrom(payload) } };
    } catch {
      return { ok: false, status: 401, message: 'Invalid or expired token.', wwwAuthenticate: `${challenge}, error="invalid_token"` };
    }
  };
}

/** RFC 9728: tells an MCP client which authorization server signs tokens for this resource. */
export function protectedResourceMetadata(config: Config): Record<string, unknown> {
  return {
    resource: `${config.publicUrl}/mcp`,
    authorization_servers: [config.oidc!.issuer],
    scopes_supported: config.oidc!.scopes,
    bearer_methods_supported: ['header'],
    resource_name: 'Acme',
  };
}
