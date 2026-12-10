# Deploy

The server is one stateless container that listens on `$PORT` and serves `/mcp`, `/health` and (in `oidc` mode)
`/.well-known/oauth-protected-resource`. It runs anywhere containers run.

## Before you deploy

- Pick `AUTH_MODE=oidc` (connectors) or `token` (Claude Code and scripts). See [auth.md](auth.md).
- Replace the JSON store with your database (`Store` in `packages/core/src/store/types.ts`). The JSON file lives on the
  container's disk: it resets on every deploy and isn't shared between instances.
- Generate `CARD_SECRET` (at least 32 characters) and keep it in a secret manager.
- Decide your public URL (`PUBLIC_URL`), e.g. `https://mcp.acme.example`. People add `${PUBLIC_URL}/mcp` as the connector,
  and in `oidc` mode it's also the token audience.

## Google Cloud Run (scripted)

```bash
gcloud auth login
./deploy/cloudrun.sh --project my-project --url https://mcp.acme.example --issuer https://acme.us.auth0.com/          # prints the commands
./deploy/cloudrun.sh --project my-project --url https://mcp.acme.example --issuer https://acme.us.auth0.com/ --apply  # runs them
```

The script enables the APIs, creates the `acme-card-secret` secret (generated, never printed), builds from source with the
Dockerfile, deploys, and maps your domain. Settings and why:

| Flag | Why |
|---|---|
| `--allow-unauthenticated` | Cloud Run lets requests in; the server's own sign-in decides who they are |
| `--max-instances 1` | confirmations and spent card tokens are in memory (`src/oneTime.ts`); move them to a shared store before raising it |
| `--min-instances 0` | scales to zero. Set `1` if the first card after a quiet hour feels slow (cold start) |
| `--timeout 120` | a tool call that takes longer is a tool that needs a background job |

`/healthz` is reserved by Cloud Run's front end, so health is at `/health`.

### Smoke test

```bash
curl -fsS https://mcp.acme.example/health
curl -fsS https://mcp.acme.example/.well-known/oauth-protected-resource
curl -i -X POST https://mcp.acme.example/mcp     # 401, with WWW-Authenticate: Bearer resource_metadata="…"
```

Then add the connector ([connect.md](connect.md)) and ask, in a **new chat**, "which orders are late?"

### Roll back

```bash
gcloud run revisions list --service acme-mcp --region us-central1
gcloud run services update-traffic acme-mcp --region us-central1 --to-revisions <previous-revision>=100
```

Clients keep the URL, so a rollback needs nothing from users.

## Anywhere else

```bash
docker build -t acme-mcp .
docker run -p 8080:8080 \
  -e AUTH_MODE=oidc -e PUBLIC_URL=https://mcp.acme.example -e OIDC_ISSUER=https://acme.us.auth0.com/ \
  -e CARD_SECRET=… acme-mcp
```

Fly.io, Render, Railway, ECS and Kubernetes all work the same way. Requirements: public https (connectors refuse plain
http), a stable URL, and request timeouts of at least a minute.

## In front of it (recommended as you grow)

The server limits request size and checks `Origin`, but it doesn't rate-limit. Put it behind a load balancer or WAF with
a per-IP limit (Cloud Armor, Cloudflare, AWS WAF) before you open it to a large company.

## Continuous deploy

`.github/workflows/ci.yml` builds, typechecks and tests every push. To deploy on merge to `main`, add a step that runs
`gcloud run deploy … --source .` with a deploy-only service account, or connect Cloud Build to the repo. After a deploy,
start a new chat: clients cache the tool list.
