# Architecture

See the [MCP Apps specification and SDK guides](mcp-apps/README.md) for the protocol behind these implementation choices.

## Local and company catalogs

[Company modules](customize.md) export a real capability, a separate sample and a publication switch. The local registry includes the samples and the two built-in demos. The company registry includes only published business capabilities. It excludes demo orders and sales. `pnpm live` uses the authenticated MCP endpoint for published reads.

The `defineReport` helper creates a read capability from a Zod schema and a loader. Its metadata supplies a role-filtered card tool, routing text and a reusable interactive view. Both the card tool and generic invocation return a compact summary to the model. Only the card tool includes the rows in `_meta`. Plain reads return their result to the model. Scope the response accordingly.

## Shared business logic

Every business operation is a **capability** in `packages/core`: a name (`orders.refund`), a zod input, an effect
(`read` or `change`), an optional role, and a handler that takes explicit arguments and returns data. Delegate external calls to a scoped adapter.

```ts
export const ordersRefund = defineCapability({
  name: 'orders.refund',
  description: 'Refund an order in full and mark it refunded. A person confirms it first.',
  input: z.object({ orderId: z.string().regex(/^ORD-\d+$/) }),
  effect: 'change',
  requiresRole: 'support',
  preview: async (ctx, { orderId }) => `Refund ${orderId} ($184.20) to Jordan Rivera and mark it refunded.`,
  handler: async (ctx, { orderId }) => ctx.store.updateOrder(orderId, { status: 'refunded' /* … */ }),
});
```

The front ends are adapters over the same registry:

| Front end | How it calls | Who it runs as |
|---|---|---|
| `acme` CLI | `registry.invoke` in process; a `change` prints its preview and asks (or `--yes`, `--dry-run`) | `ACME_USER` / git email, `ACME_ROLES` |
| MCP `run_capability` | a `read` answers; a `change` returns its preview and a `confirmationId` | the signed-in person |
| MCP `confirm_capability` | runs the held change, once, for the same person, within 10 minutes | the signed-in person |
| A card's button | one app-only tool call carrying a single-use token | the signed-in person |

`registry.invoke` runs the same gates for every caller, in order: the capability exists → the caller holds its role →
the input parses → a `change` is confirmed. So a check you add there protects the CLI, agents and cards at once.

Keep it that way. When a screen needs data a capability doesn't return, extend the capability; never give the server a
second, hosted-only version of the logic.

## What the model reads vs what the card reads

A card tool returns one MCP result with three parts:

```ts
return {
  content: [{ type: 'text', text: `${CARD_NOTE}\n43 late orders, $8,328.89 at risk. Reno 17, Newark 8, Dallas 8.` }],
  structuredContent: { count, atRisk, byWarehouse },          // small: some hosts show it to the model
  _meta: { 'acme/view': { kind: 'late_orders', data, refundTokens } },  // the card's data; the model never reads _meta
};
```

The host passes the result to the card through `app.ontoolresult`. Treat both `content` and `structuredContent` as potentially
model-visible. The [local preview](../packages/mcp-server/preview/host.ts) counts both when estimating model tokens. Keep
card-only rows in `_meta` and authorize them before returning them. The host and card can read that data.

`CARD_NOTE` tells the model the card is on screen, so it answers in one sentence instead of restating the table.

## The card UI is built, not generated

`packages/ui` is a Preact app built by Vite into **one self-contained HTML file** (`dist/app.html`). The starter inlines its scripts and styles so it can run inside a sandboxed iframe
without external requests. Hosts enforce their own policies on [network access](mcp-apps/upstream/docs/csp-cors.md). The server registers it once as the
resource `ui://acme/app.html`, and every card tool points at it with `_meta.ui.resourceUri`. Hosts fetch and cache it.

One HTML file serves every card. It switches on the view's `kind` (`packages/ui/src/cards/index.ts`). A view carries
data only, never markup.

The page talks to the host through `App` from `@modelcontextprotocol/ext-apps`:

- `app.ontoolresult` receives each result (and its `_meta`).
- `app.callServerTool` runs a tool on this server through the host, as the signed-in person.
- `app.sendMessage` puts a message in the chat for the model ("Draft an apology email to…").
- `app.onhostcontextchanged` / `applyHostStyleVariables` pick up the host's theme, fonts and safe areas.

## A click is one server call

The Refund button calls `order_refund`. That tool is:

- **Hidden from the model**: `_meta.ui.visibility: ["app"]` keeps it out of the model's tool list.
- **Gated by a token only the card has**: when the server draws the card, it mints one HMAC-signed, single-use token per
  order the person may refund (person, action, order, 10 minutes). The token travels only in `_meta`, so the model can't
  read it and can't press the button for anyone.
- **Everything in one call**: the click is the confirmation, so `order_refund` runs the capability with
  `{ confirmed: true }`. If a click means two writes, both happen in that one server call, never chained from the page.

A person without the `support` role gets no tokens, so their card shows no Refund buttons: the card only offers what the
server will let them do.

## Stateless server

`POST /mcp` builds a fresh `McpServer` for the signed-in person, answers, and is gone (`sessionIdGenerator: undefined`,
JSON responses). Any instance can answer any request, so scaling is just more instances.

Two things do hold state: pending confirmations and spent card tokens (`src/grants.ts`). They go through a two-method
`KV` interface (`setIfAbsent` with an expiry, and `take`, which reads and deletes in one step). Pick by platform:

| KV | When |
|---|---|
| `memoryKV()` | local samples or read-only servers |
| `upstashKV()` (set `UPSTASH_REDIS_REST_URL` / `_TOKEN`) | several instances, Lambda, Vercel: plain `fetch`, works everywhere |
| the `Grants` Durable Object (`src/cloudflare.ts`) | Cloudflare Workers |
| your own: DynamoDB, Postgres, Firestore | two methods; each has a conditional write and a delete-returning-old |

## Runs anywhere

`src/app.ts` is the whole server as one web-standard handler, `fetch(Request) → Response`. It uses only `fetch`, Web Crypto
and the MCP SDK's `WebStandardStreamableHTTPServerTransport`, so it has no idea what it runs on. The card HTML is imported
as a string (`@acme/ui/app-html`, written by `pnpm build`), so nothing reads files at run time. Each platform gets a
short entry file that hands it requests:

| Entry | Platform |
|---|---|
| `src/node.ts` | Node: local, Docker, Cloud Run, Fly.io, Rivet, ECS/Fargate, App Runner, Render, Railway, a VM |
| `src/bun.ts`, `src/deno.ts` | Bun, Deno (and Deno Deploy) |
| `src/lambda.ts` | AWS Lambda (Function URL or API Gateway HTTP API) |
| `src/cloudflare.ts` | Cloudflare Workers, with a Durable Object for the KV |
| `src/stdio.ts` | a desktop app that starts the server as a local process |

Run `pnpm smoke https://tools.example.org/mcp` for read-only checks against the HTTP transports. Inject `MCP_ACCESS_TOKEN` for authenticated checks. Local stdio runs sample tools with the identity supplied by its launcher.

## Security model in one list

- `/mcp` requires a bearer token (`token` mode) or an OAuth access token from your identity provider, checked against its
  issuer, audience and keys (`oidc` mode). `none` only answers `127.0.0.1` and refuses to start in production.
- Requests with a browser `Origin` that isn't allowed get a 403 (DNS rebinding, CSRF).
- Every capability checks the caller's role in the registry, for every front end.
- Changes need a preview and a confirmation. Card buttons need a single-use token the model never sees.
- The refund sample records an audit entry. Implement durable audit logging for each business write in your own service.
- The image ships the server and its capabilities, not the CLI: nothing on the host runs shell commands.
- Body size limit, one JSON log line per request, no tokens or bodies in logs.
