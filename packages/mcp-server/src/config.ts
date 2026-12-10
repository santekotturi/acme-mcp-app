import path from 'node:path';

export type AuthMode = 'none' | 'token' | 'oidc';

export interface Config {
  readonly port: number;
  /** The public https origin people add to Claude (without `/mcp`). Undefined when running locally. */
  readonly publicUrl: string | undefined;
  readonly authMode: AuthMode;
  /** token mode: sha256(token) -> person. */
  readonly apiTokens: ReadonlyArray<{ readonly token: string; readonly email: string; readonly roles: readonly string[] }>;
  readonly oidc: { readonly issuer: string; readonly audience: string; readonly rolesClaim: string; readonly scopes: readonly string[] } | undefined;
  readonly cardSecret: string;
  readonly dataFile: string;
  readonly allowedOrigins: readonly string[];
  readonly devRoles: readonly string[];
}

const ROOT = path.resolve(import.meta.dirname, '..', '..', '..');

const list = (v: string | undefined, sep = ','): string[] =>
  (v ?? '')
    .split(sep)
    .map((s) => s.trim())
    .filter(Boolean);

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const authMode = (env.AUTH_MODE ?? 'none') as AuthMode;
  if (!['none', 'token', 'oidc'].includes(authMode)) throw new Error(`AUTH_MODE must be none, token or oidc (got "${authMode}").`);

  const publicUrl = env.PUBLIC_URL?.replace(/\/+$/, '') || undefined;
  if (authMode === 'none' && (env.K_SERVICE || env.NODE_ENV === 'production')) {
    throw new Error('AUTH_MODE=none has no sign-in, so it only runs on your own machine. Set AUTH_MODE=token or oidc to deploy.');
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
    oidc = {
      issuer: env.OIDC_ISSUER,
      audience: env.OIDC_AUDIENCE ?? `${publicUrl}/mcp`,
      rolesClaim: env.OIDC_ROLES_CLAIM ?? 'roles',
      scopes: list(env.OIDC_SCOPES ?? 'openid,email,profile'),
    };
  }

  const cardSecret = env.CARD_SECRET ?? (authMode === 'none' ? 'local-development-only-card-secret' : '');
  if (cardSecret.length < 32) throw new Error('CARD_SECRET must be at least 32 characters (openssl rand -base64 48).');

  return {
    port: Number(env.PORT ?? 3950),
    publicUrl,
    authMode,
    apiTokens,
    oidc,
    cardSecret,
    dataFile: env.ACME_DATA_FILE ? path.resolve(ROOT, env.ACME_DATA_FILE) : path.join(ROOT, '.data', 'acme.json'),
    allowedOrigins: list(env.ALLOWED_ORIGINS),
    devRoles: list(env.ACME_DEV_ROLES ?? 'admin'),
  };
}
