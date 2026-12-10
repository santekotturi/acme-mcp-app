# Sign-in

`AUTH_MODE` picks how `/mcp` knows who is calling. Whatever the mode, the result is a `Principal` (`id`, `email`, `roles`) that
every tool runs as.

## `none`: local development

No sign-in. The person is `dev@acme.local` with `ACME_DEV_ROLES` (default `admin`). The server only listens on
`127.0.0.1`, refuses any request that isn't from loopback or carries proxy headers, and refuses to start when
`NODE_ENV=production` or on Cloud Run (`K_SERVICE`). Never put it behind a tunnel.

## `token`: static bearer tokens

For Claude Code, scripts and a small team. Each entry in `ACME_API_TOKENS` is `token|email|role,role`, separated by `;`:

```bash
ACME_API_TOKENS="$(openssl rand -hex 24)|ana@acme.example|support;$(openssl rand -hex 24)|bot@acme.example|viewer"
```

```bash
claude mcp add --transport http acme https://mcp.acme.example/mcp --header "Authorization: Bearer <token>"
```

Tokens are compared by SHA-256 hash in constant time. Keep the variable in a secret manager. To revoke a token, remove
its entry and redeploy.

claude.ai and Claude Desktop connectors can't send a static header. They need `oidc`.

## `oidc`: OAuth 2.1 through your identity provider

This is what remote connectors use (claude.ai, Claude Desktop, Claude mobile, ChatGPT). The flow:

1. The client calls `/mcp` without a token and gets `401` with
   `WWW-Authenticate: Bearer resource_metadata="https://mcp.acme.example/.well-known/oauth-protected-resource"`.
2. It reads that document (RFC 9728), which names your identity provider as the authorization server.
3. It registers itself with the provider (Dynamic Client Registration, or a Client ID Metadata Document) and sends the
   person through the provider's sign-in, with PKCE.
4. It calls `/mcp` with the access token. The server verifies the signature against the provider's JWKS, plus the issuer
   and the audience (`OIDC_AUDIENCE`, default `${PUBLIC_URL}/mcp`), and reads roles from `OIDC_ROLES_CLAIM`.

```bash
AUTH_MODE=oidc
PUBLIC_URL=https://mcp.acme.example
OIDC_ISSUER=https://acme.us.auth0.com/
OIDC_AUDIENCE=https://mcp.acme.example/mcp     # optional; this is the default
OIDC_ROLES_CLAIM=https://acme.example/roles    # where your provider puts roles
```

### What your provider must do

- **Issue JWT access tokens** with your MCP URL as the audience. Some providers issue opaque tokens unless you name an
  API/audience; check that yours issues JWTs for this audience.
- **Let MCP clients register themselves**: Dynamic Client Registration (RFC 7591) or Client ID Metadata Documents.
  Claude registers itself the first time someone connects; you don't pre-create a client per person.
- **Publish discovery** at `${OIDC_ISSUER}/.well-known/openid-configuration` with a `jwks_uri`.
- **Put roles in the token.** Usually a custom claim set by a rule or action, from your groups.
- Restrict sign-in to your company's accounts (a Google Workspace or Microsoft Entra connection limited to your domain).

Several identity providers document MCP setups (Auth0, WorkOS, Stytch, Descope, Keycloak and others). Follow your
provider's MCP guide for the DCR and audience settings, then set the four variables above.

### Building your own authorization server

At Wide Worlds we run our own OAuth 2.1 authorization server inside the MCP server, federated to Google Workspace sign-in,
because we wanted control over the consent screen and token lifetimes. It's several hundred lines plus storage for codes,
refresh tokens and registered clients. If you go that way, you must have:

- PKCE (S256) required, refresh token rotation, and revoking the whole token family when a refresh token is replayed.
- A **consent page** after sign-in that names the client and the address it's sending the code to. Registration is open
  to anyone, so without it a link anyone builds could hand a signed-in employee's code to someone else's redirect.
- A live check of the person on refresh and before every write (disabled, roles removed), not only at sign-in.

Start with a hosted provider. Move to your own only if you hit a limit.

## Roles

Roles are plain strings. `admin` holds every role. A capability declares `requiresRole`; the registry refuses others with a
message the model can pass on ("orders.refund needs the support role, which ana@acme.example does not have"). Cards mint
button tokens only for actions the person may take, so they never show a button that would fail.
