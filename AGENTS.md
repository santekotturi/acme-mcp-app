# Working in this repo

Instructions for coding agents (Claude Code, Codex and others).

## Shape

- `packages/core`: capabilities (one business operation each), the registry, the `Store` interface.
- `packages/cli`: the `acme` CLI, generated from the registry. Never hand-write a command that duplicates a capability.
- `packages/ui`: the card UI, built into one HTML file. `src/view.ts` is the contract with the server.
- `packages/mcp-server`: the MCP server. `src/app.ts` is one web-standard `fetch` handler; `src/node.ts`, `bun.ts`,
  `deno.ts`, `lambda.ts`, `cloudflare.ts` and `stdio.ts` only hand it requests. Keep platform code out of `app.ts`,
  `server.ts`, `auth.ts` and `grants.ts`: no `node:*` imports there (Web Crypto, `fetch`, `Request`/`Response` only).

## Rules

1. **Capabilities first.** New business logic goes in `packages/core/src/capabilities/` and `catalog.ts`. The CLI and the
   server call it; neither gets its own copy.
2. **A change has a preview.** `effect: 'change'` needs `preview`, and runs only confirmed.
3. **Card tools return a short note in `content`, data in `_meta`.** Keep the model's text under ~400 characters. Start it
   with `CARD_NOTE`.
4. **A click is one server call.** A button that writes calls one app-only tool (`visibility: ['app']`) that checks a
   token minted when the card was drawn (`grants.mintCardToken` / `grants.spendCardToken`) and makes every write itself.
5. **New card or tool → a line in `INSTRUCTIONS`** naming the phrases people type for it.
6. **Never put secrets in code, logs or tool results.** Tokens go in `_meta` only when the card needs them, and only
   single-use ones.

## Checks

```bash
pnpm install && pnpm build && pnpm check && pnpm test
pnpm --filter @acme/mcp-server preview   # look at the card: ?theme=dark&width=390
```

Docs: `docs/architecture.md`, `docs/adding-a-card.md`, `docs/lessons.md`.
