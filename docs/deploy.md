# Deploy

The server is one web-standard `fetch` handler (`packages/mcp-server/src/app.ts`) with a short entry file per platform. Pick
where it runs by what your team already uses.

## Recommended first rollout

Start with one read-only report and one pilot group. These steps configure your own deployment. The repository does not provision an identity provider or grant employees access.

1. **Prepare the tool.** Follow [customize](customize.md). Test live mappings with stubs and enable only reviewed modules with `publish: true`. Local CLI, preview and stdio always use samples. Authenticated servers now default to `MCP_CATALOG=company` and refuse an empty catalog. For a separate sandbox with sample sales and orders, explicitly set `MCP_CATALOG=demo` and omit all business credentials.
2. **Pick an endpoint.** Reserve an HTTPS origin such as `https://tools.example.org`. Set up DNS, TLS and your ingress to forward `/mcp`, `/health` and `/.well-known/*`. Preserve the Authorization and WWW-Authenticate headers. Use an ingress body limit, rate limits and your organization's network policy. Cloud AI clients need a reachable endpoint.
3. **Configure [sign-in](auth.md).** Restrict the provider to your organization. Issue short-lived access JWTs for this resource with a stable subject, expiry and roles. Configure OAuth client registration or a compatible pre-registered client. Map a least-privileged group to your first role. Never assign `admin` to the entire workspace.
4. **Inject settings.** Use the platform's secret manager for the signing key, any service credential and shared state token. In a protected staging environment run `pnpm build && pnpm check && pnpm test && pnpm diagnose --team`. The diagnosis reads environment variables and an optional root `.env`. It checks configuration locally without contacting your provider or checking the actual credentials.
5. **Deploy** with the Docker or Cloud Run steps below. Keep the previous revision available. The starter API adapter works across the HTTP runtimes. Custom database clients and additional services may need runtime-specific bindings.
6. **Verify** using `pnpm smoke https://tools.example.org/mcp`. With no token this checks public health, denial of anonymous calls and OAuth discovery. Inject a personal short-lived `MCP_ACCESS_TOKEN` through a trusted credential manager and rerun for tool discovery, identity and card resource checks. The script never invokes business actions. Test an actual read separately and compare with the source. Try an unauthorized user too.
7. **Onboard** one group using [workspace setup](connect.md). Run `pnpm company team https://tools.example.org/mcp` and review `.data/team.md` before sharing it. Track failures and timeouts without logging request bodies. Roll back the revision and withdraw access if results or permissions differ from the source.

### Runtime settings

| Setting | Value |
|---|---|
| `MCP_CATALOG` | `company` for approved tools |
| `AUTH_MODE`, `PUBLIC_URL` | `oidc`, `https://tools.example.org` without the path |
| `OIDC_ISSUER` | Exact issuer URL from your identity service |
| `OIDC_AUDIENCE`, `OIDC_ROLES_CLAIM` | Default to the full connector URL ending in `/mcp` and `roles` |
| `CARD_SECRET` | Random secret of at least 32 characters, same across replicas |
| `COMPANY_API_URL`, `COMPANY_API_TOKEN` | HTTPS origin and restricted service secret for the GET adapter. Verify subject-level permissions at the source. |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Shared atomic state for confirmations and spent tokens. Configure before enabling writes on hosted Node or serverless. Workers use the included Durable Object. |

The demo order store is local JSON on Node and Bun and seeded memory on Workers, Lambda and Deno. Never use it for real orders or audit records. Use the existing business service or supply your own durable store. A single process's memory can disappear on restart. A replica limit does not preserve confirmations across revisions.

## Pick a platform

| Platform | Entry | Shared state for >1 instance | Scales to zero | Good when |
|---|---|---|---|---|
| **Docker anywhere** (`compose.yaml`) | `node.ts` | Upstash for changes | no | you have a VM or a cluster already |
| **Google Cloud Run** (`deploy/cloudrun.sh`) | `node.ts` | Upstash | yes | you're on GCP; scales to zero |
| **Fly.io** (`fly.toml`) | `node.ts` | Upstash | yes (machines stop) | you want it near your users, simply |
| **AWS Lambda** (`deploy/aws/template.yaml`) | `lambda.ts` | **Upstash required** (or a DynamoDB KV) | yes | you're on AWS and want serverless |
| **AWS ECS / App Runner** | `node.ts` (the Dockerfile) | Upstash | no | you're on AWS and want a container |
| **Cloudflare Workers** (`wrangler.toml`) | `cloudflare.ts` | a Durable Object (built in) | yes | global, cheap, no servers |
| **Rivet** (Actor Nodes) | `node.ts` (the Dockerfile) | Upstash, or a Rivet actor | not confirmed | you're on Rivet already |
| **Bun / Deno / Deno Deploy** | `bun.ts` / `deno.ts` | Upstash | Deno Deploy: yes | your team runs Bun or Deno |

## Docker on a VM

Configure a protected, untracked `.env` with the settings above or inject them with your orchestration system. Keep personal client tokens out of this file. The included Compose configuration binds the server to the VM's loopback address. Terminate TLS on a reverse proxy on the same machine.

```sh
docker compose up --build -d
curl -fsS http://127.0.0.1:8080/health
pnpm smoke https://tools.example.org/mcp
```

Check container status with `docker compose ps`. For rollback, restore the previous image and its corresponding settings. For other container platforms use the root Dockerfile, port 8080 and health path `/health`.

## Google Cloud Run

Use a staging project and a dedicated runtime service account. Enable the Run, Cloud Build, Artifact Registry and Secret Manager APIs. Create the two secrets in Secret Manager first. Give the runtime account [secret access](https://cloud.google.com/run/docs/configuring/services/secrets) only on those secrets. If the tool uses no HTTP API, omit both API flags.

```sh
./deploy/cloudrun.sh --project my-staging-project --service northstar-tools \
  --service-account tools@my-staging-project.iam.gserviceaccount.com \
  --url https://tools.example.org --issuer https://id.example.org/ \
  --card-secret tools-signing --api-url https://reports.example.org --api-secret tools-read
```

This prints a plan. For a separate sample-only deployment, omit the two API flags and add `--demo`. Review it, then append `--apply` to the same command to deploy. It uses source build, public ingress with app-level OAuth and one instance. It preserves existing environment bindings, so remove obsolete settings and secrets separately. For a custom role claim, audience or shared confirmation store, configure those bindings on the service before enabling their corresponding tools. Start with read-only access. Route your chosen domain to it using [Cloud Run domain routing](https://cloud.google.com/run/docs/mapping-custom-domains). Verify discovery against the exact URL. The script does not change DNS or grant IAM permissions.

To roll back, route traffic to the last known good revision with `gcloud run services update-traffic northstar-tools --project my-staging-project --region us-central1 --to-revisions PREVIOUS_REVISION=100`.

## Other deployment targets

Use the same runtime settings, including credentials for published readers. Add them through the platform's secret bindings before starting the service. The examples below cover platform-specific steps. Review each for your network, storage and identity requirements.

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

For API-backed tools, add `COMPANY_API_URL` and a secret binding for `COMPANY_API_TOKEN` to the template. The template creates one arm64 Node 22 function with a Function URL (`AuthType: NONE`: the server checks sign-in itself).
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
printf 'AUTH_MODE=token\nMCP_CATALOG=demo\nACME_API_TOKENS=%s|you@acme.example|admin\nCARD_SECRET=%s\n' "$(openssl rand -hex 24)" "$(openssl rand -hex 24)" > .dev.vars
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
