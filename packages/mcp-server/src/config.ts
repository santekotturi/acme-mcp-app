import type { CompanyApi } from './companyApi.ts';

export function httpsOrigin(raw: string, key: string): string {
  try {
    const url = new URL(raw);
    if (url.protocol === 'https:' && url.pathname === '/' && !url.search && !url.hash && !url.username && !url.password) return url.origin;
  } catch {
    /* Return the setting name only. */
  }
  throw new Error(key + ' must be an HTTPS origin without a path, credentials or query.');
}

export type AuthMode = 'none' | 'token' | 'oidc';

export interface Config {
  readonly port: number;
  readonly catalog: 'demo' | 'company';
  readonly api?: CompanyApi;
  /** The public https origin people add to Claude (without `/mcp`). Undefined when running locally. */
  readonly publicUrl: string | undefined;
  readonly authMode: AuthMode;
  readonly apiTokens: ReadonlyArray<{ readonly token: string; readonly email: string; readonly roles: readonly string[] }>;
  readonly oidc:
    | { readonly issuer: string; readonly audience: string; readonly rolesClaim: string; readonly scopes: readonly string[] }
    | undefined;
  readonly cardSecret: string;
  readonly allowedOrigins: readonly string[];
  readonly devRoles: readonly string[];
}

/** Platforms where `AUTH_MODE=none` must never run: each sets one of these. */
const HOSTED_MARKERS = [
  'K_SERVICE',
  'AWS_LAMBDA_FUNCTION_NAME',
  'FLY_APP_NAME',
  'VERCEL',
  'RAILWAY_ENVIRONMENT',
  'RENDER',
  'RIVET_ENDPOINT',
];

const list = (v: string | undefined, sep = ','): string[] =>
  (v ?? '')
    .split(sep)
    .map((s) => s.trim())
    .filter(Boolean);

/**
 * Reads settings from an env object, not from `process.env` directly, because a Cloudflare Worker gets its env as an
 * argument. No file system, no Node APIs: the same function runs on every platform.
 */
export function loadConfig(env: Record<string, string | undefined>): Config {
  const authMode = (env.AUTH_MODE ?? 'none') as AuthMode;
  if (!['none', 'token', 'oidc'].includes(authMode)) throw new Error(`AUTH_MODE must be none, token or oidc (got "${authMode}").`);

  const publicUrl = env.PUBLIC_URL ? httpsOrigin(env.PUBLIC_URL, 'PUBLIC_URL') : undefined;
  if (authMode === 'none' && (env.NODE_ENV === 'production' || HOSTED_MARKERS.some((k) => env[k]))) {
    throw new Error('AUTH_MODE=none has no sign-in, so it only runs on your own machine. Set AUTH_MODE=token or oidc to deploy.');
  }

  const catalog = env.MCP_CATALOG ?? (authMode === 'none' ? 'demo' : 'company');
  if (catalog !== 'company' && catalog !== 'demo') throw new Error('MCP_CATALOG must be demo or company.');
  if (catalog === 'company' && authMode === 'none') throw new Error('Company tools require token or oidc authentication.');
  let api: CompanyApi | undefined;
  if (catalog === 'company' && (env.COMPANY_API_URL || env.COMPANY_API_TOKEN)) {
    if (!env.COMPANY_API_URL || !env.COMPANY_API_TOKEN?.trim()) throw new Error('Set COMPANY_API_URL and COMPANY_API_TOKEN together.');
    api = { origin: httpsOrigin(env.COMPANY_API_URL, 'COMPANY_API_URL'), token: env.COMPANY_API_TOKEN };
  }

  const apiTokens = list(env.ACME_API_TOKENS, ';').map((entry) => {
    const [token, email, roles] = entry.split('|');
    if (!token || token.length < 24 || !email) throw new Error('ACME_API_TOKENS entries look like "<token of 24+ chars>|email|role,role".');
    return { token, email, roles: list(roles) };
  });
  if (authMode === 'token' && apiTokens.length === 0) throw new Error('AUTH_MODE=token needs ACME_API_TOKENS.');

  let oidc: Config['oidc'];
  if (authMode === 'oidc') {
    if (!env.OIDC_ISSUER || !publicUrl) throw new Error('AUTH_MODE=oidc needs OIDC_ISSUER and PUBLIC_URL.');
    const issuer = URL.parse(env.OIDC_ISSUER);
    if (!issuer || issuer.protocol !== 'https:' || issuer.username || issuer.password || issuer.search || issuer.hash) {
      throw new Error('OIDC_ISSUER must be an HTTPS issuer URL.');
    }
    oidc = {
      issuer: env.OIDC_ISSUER,
      audience: env.OIDC_AUDIENCE ?? `${publicUrl}/mcp`,
      rolesClaim: env.OIDC_ROLES_CLAIM ?? 'roles',
      scopes: list(env.OIDC_SCOPES ?? 'openid,email,profile'),
    };
  }

  const cardSecret = env.CARD_SECRET ?? (authMode === 'none' ? 'local-development-only-card-secret' : '');
  if (cardSecret.trim().length < 32 || (authMode !== 'none' && cardSecret === 'local-development-only-card-secret'))
    throw new Error('CARD_SECRET must be at least 32 characters (openssl rand -base64 48).');

  return {
    catalog,
    api,
    port: Number(env.PORT ?? 3950),
    publicUrl,
    authMode,
    apiTokens,
    oidc,
    cardSecret,
    allowedOrigins: list(env.ALLOWED_ORIGINS),
    devRoles: list(env.ACME_DEV_ROLES ?? 'admin'),
  };
}
