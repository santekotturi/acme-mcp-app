# Sign-in

`AUTH_MODE` picks how `/mcp` knows who is calling. Whatever the mode, the result is a `Principal` (`id`, `email`, `roles`) that
every tool runs as.

## `none`: local development

No sign-in. The person is `dev@acme.local` with `ACME_DEV_ROLES` (default `admin`). The server only listens on
`127.0.0.1`, refuses any request that isn't from loopback or carries proxy headers, and refuses to start when
`NODE_ENV=production` or on Cloud Run (`K_SERVICE`). Never put it behind a tunnel.

## `token`: static bearer tokens

For automation or a controlled staging client, generate a separate high-entropy token per identity in your secret manager. Store `ACME_API_TOKENS` as semicolon-separated entries of the form `token|email|role,role`. Use a unique email per principal. Inject the corresponding user token as `MCP_ACCESS_TOKEN` for `pnpm smoke` or `pnpm live`. Keep it out of shell history, chat and client configuration files.

Tokens are compared by SHA-256 hash in constant time. Keep the variable in a secret manager. To revoke a token, remove
its entry and redeploy.

Use `oidc` for team deployments. A shared static key would give everyone the same permissions. For an authenticated sandbox with sample tools set `MCP_CATALOG=demo` explicitly.

## `oidc`: OAuth 2.1 through your identity provider

This is what remote connectors use (claude.ai, Claude Desktop, Claude mobile, ChatGPT). The flow:

1. The client calls `/mcp` without a token and gets `401` with
   `WWW-Authenticate: Bearer resource_metadata="https://mcp.acme.example/.well-known/oauth-protected-resource"`.
2. It reads that document (RFC 9728), which names your identity provider as the authorization server.
3. It uses a compatible registration method (DCR, a Client ID Metadata Document, or a pre-registered client) and sends the
   person through the provider's sign-in, with PKCE.
4. It calls `/mcp` with the access token. The server verifies the signature against the provider's JWKS, plus a nonempty subject, expiration, issuer
   and audience (`OIDC_AUDIENCE`, default `${PUBLIC_URL}/mcp`), and reads roles from `OIDC_ROLES_CLAIM`.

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
- **Support your client’s registration flow.** Use dynamic registration, client ID metadata documents or a pre-registered client where supported. Allow only the redirect addresses documented by the client. See [MCP authorization](https://modelcontextprotocol.io/specification/latest/basic/authorization).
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
