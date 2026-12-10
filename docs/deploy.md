# Deploy

The server is one web-standard `fetch` handler (`packages/mcp-server/src/app.ts`) with a short entry file per platform. Pick
where it runs by what your team already uses.

## Pick a platform

| Platform | Entry | Shared state for >1 instance | Scales to zero | Good when |
|---|---|---|---|---|
| **Docker anywhere** (`compose.yaml`) | `node.ts` | one container, or Upstash | no | you have a VM or a cluster already |
| **Google Cloud Run** (`deploy/cloudrun.sh`) | `node.ts` | Upstash (or `--max-instances 1`) | yes | you're on GCP; scales to zero |
| **Fly.io** (`fly.toml`) | `node.ts` | Upstash (or `fly scale count 1`) | yes (machines stop) | you want it near your users, simply |
| **AWS Lambda** (`deploy/aws/template.yaml`) | `lambda.ts` | **Upstash required** (or a DynamoDB KV) | yes | you're on AWS and want serverless |
| **AWS ECS / App Runner** | `node.ts` (the Dockerfile) | Upstash | no | you're on AWS and want a container |
| **Cloudflare Workers** (`wrangler.toml`) | `cloudflare.ts` | a Durable Object (built in) | yes | global, cheap, no servers |
| **Rivet** (Actor Nodes) | `node.ts` (the Dockerfile) | Upstash, or a Rivet actor | not confirmed | you're on Rivet already |
| **Bun / Deno / Deno Deploy** | `bun.ts` / `deno.ts` | Upstash | Deno Deploy: yes | your team runs Bun or Deno |

Every row was smoke-tested locally with `scripts/smoke.mjs`: Node, Bun, Deno, the Lambda bundle (through a Function URL
shim) and Workers (`wrangler dev`). The cloud deploys themselves follow each platform's docs but haven't been run from this
repo; run the smoke test after your first deploy.

## Before any deploy

1. **Sign-in.** `AUTH_MODE=oidc` for Claude connectors, `token` for Claude Code and scripts ([auth.md](auth.md)).
2. **Data.** Replace the demo store with your database: implement `Store` (`packages/core/src/store/types.ts`) and pass it
   in the entry file. Out of the box, `node.ts` and `bun.ts` use a JSON file on local disk, while `deno.ts`, `lambda.ts` and
   `cloudflare.ts` use an in-memory copy of the seed that resets on each cold start. Neither is shared between instances.
   Use something serverless-friendly for Lambda and Workers: Postgres over HTTP (Neon, Supabase), DynamoDB, D1,
   PlanetScale, or your own API.
3. **Shared state.** More than one instance at once (Lambda always) needs `UPSTASH_REDIS_REST_URL` and
   `UPSTASH_REDIS_REST_TOKEN`, or your own `KV` ([architecture.md](architecture.md#stateless-server)). Without it,
   confirmations and spent card tokens live in one instance's memory, and the server logs a warning.
4. **Secrets.** `CARD_SECRET` (`openssl rand -base64 48`), plus `ACME_API_TOKENS` in token mode. Keep them in the platform's
   secret store, never in the repo.
5. **`PUBLIC_URL`**: the https origin people add to Claude (`https://mcp.acme.example`, no `/mcp`). In `oidc` mode it's also
   the token audience.

After any deploy:

```bash
node packages/mcp-server/scripts/smoke.mjs https://mcp.acme.example <token>
```

Then add the connector ([connect.md](connect.md)) and ask "which orders are late?" in a **new chat**.

## Docker (any machine)

```bash
cp .env.example .env          # set AUTH_MODE, tokens or OIDC, CARD_SECRET
docker compose up --build     # http://localhost:8080/mcp
```

The image ships the server, its capabilities and the built card, not the CLI. `compose.yaml` keeps the JSON data on a
volume. For a server other people use, put https in front (Caddy, Traefik, a cloud load balancer).

## Google Cloud Run

```bash
./deploy/cloudrun.sh --project my-project --url https://mcp.acme.example --issuer https://acme.us.auth0.com/          # prints
./deploy/cloudrun.sh --project my-project --url https://mcp.acme.example --issuer https://acme.us.auth0.com/ --apply  # runs
```

It enables the APIs, creates `acme-card-secret`, builds the Dockerfile from source, deploys with `--allow-unauthenticated`
(Cloud Run lets the request in; the server's own sign-in decides who it is) and `--max-instances 1`, and maps your domain.
To scale out, add the Upstash variables and raise `--max-instances`. Health is at `/health`, because Cloud Run reserves
`/healthz`.

Roll back without touching any client: `gcloud run services update-traffic acme-mcp --to-revisions <previous>=100`.

## Fly.io

```bash
fly launch --no-deploy --copy-config        # once; set `app` in fly.toml to the name it gives you
fly secrets set CARD_SECRET="$(openssl rand -base64 48)" OIDC_ISSUER=https://acme.us.auth0.com/ PUBLIC_URL=https://<app>.fly.dev
fly scale count 1                           # or set the Upstash secrets and run more
fly deploy
```

Machines stop when idle and start on the next request. Use `fly certs add mcp.acme.example` for your own domain.

## AWS Lambda

```bash
pnpm build && pnpm --filter @acme/mcp-server build:lambda      # → packages/mcp-server/dist/lambda/index.mjs (one file)
sam deploy --guided --template-file deploy/aws/template.yaml
```

The template creates one arm64 Node 22 function with a Function URL (`AuthType: NONE`: the server checks sign-in itself).
The first deploy prints the URL; set it as `PublicUrl` and deploy again (or put CloudFront or API Gateway with your domain
in front, and use that).

Lambda runs many copies at once, so the template requires the Upstash parameters. To stay all-AWS, write a DynamoDB `KV`:
`setIfAbsent` is a `PutItem` with `ConditionExpression: attribute_not_exists(pk)` and a TTL attribute; `take` is a
`DeleteItem` with `ReturnValues: ALL_OLD`. For secrets, move `CardSecret` to SSM Parameter Store or Secrets Manager once
you're past trying it out.

**Containers instead:** the Dockerfile runs as-is on ECS Fargate or App Runner (port 8080, health check `/health`). Same
environment variables.

## Cloudflare Workers

```bash
pnpm build
cd packages/mcp-server
printf 'AUTH_MODE=token\nACME_API_TOKENS=%s|you@acme.example|admin\nCARD_SECRET=%s\n' "$(openssl rand -hex 24)" "$(openssl rand -hex 24)" > .dev.vars
pnpm cf:dev                                  # local, in workerd: http://localhost:8787/mcp
wrangler secret put CARD_SECRET              # then set PUBLIC_URL / OIDC_ISSUER in wrangler.toml [vars]
pnpm cf:deploy
```

Confirmations and spent card tokens live in one Durable Object (`Grants` in `src/cloudflare.ts`). It handles one request at a
time, which makes "spend once" atomic with no locks. Workers KV would not do: it's eventually consistent, so a token could
be spent twice. Bind D1 or Hyperdrive for your data.

## Rivet

Rivet's managed **Actor Nodes** run a Docker image and forward the cluster's public URL (`https://<cluster>.onrivet.dev`) to
`PORT`, so the Dockerfile works as-is:

```bash
npx @rivetkit/cli login
npx @rivetkit/cli link --org <org> --cluster <cluster>
npx @rivetkit/cli deploy          # 5–10 minutes; prints a build id. Roll back with --build <id>
```

Rivet sets `RIVET_ENDPOINT`, `RIVET_TOKEN` and `RIVET_POOL` itself; don't set them. Set the usual variables (`AUTH_MODE`,
`PUBLIC_URL=https://<cluster>.onrivet.dev`, `CARD_SECRET`, …) for the deploy.

Not yet confirmed against Rivet's docs: how the public URL handles path routing and long requests. This server returns
plain JSON (no streaming), which is the easy case. Try it with the smoke script first.

Rivet's actors are also a natural home for the shared state. An actor keyed `grants`, with a SQLite table and one
`UPDATE … RETURNING` per spend, would replace Upstash. That isn't built here.

## Bun, Deno, Deno Deploy

```bash
pnpm --filter @acme/mcp-server bun      # bun src/bun.ts
pnpm --filter @acme/mcp-server deno     # deno run --allow-net --allow-env --allow-read src/deno.ts
```

`deno.ts` uses the in-memory store, so it needs no write access. Point Deno Deploy at it as the entry point.

## Vercel, Netlify, Railway, Render

- **Railway and Render** run the Dockerfile; health check `/health`.
- **Vercel and Netlify** run web-standard handlers: export `app.fetch` from a function file, the same way `lambda.ts` wraps
  it. They run many copies, so set the Upstash variables. Not included or tested here.

## In front of it (as you grow)

The server limits request size and checks `Origin`, but doesn't rate-limit. Before you open it to a large company, put a
per-IP limit in front: Cloud Armor, Cloudflare (built in on Workers), AWS WAF or Fly's proxy.
