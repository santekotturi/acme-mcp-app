# Acme MCP App

A starter for your company's internal tools: **one set of business operations, a CLI for engineers, and an MCP App that
draws real cards inside Claude** (and any other MCP Apps host) for everyone else.

Clone it, rename Acme, replace the demo orders with your own data, and add cards.

<a href="docs/media/acme-demo.mp4"><img src="docs/media/acme-demo.gif" width="800" alt="A timeline: pre-AI admin dashboards, then CLIs and frozen artifact dashboards, then an MCP App where the conversation composes live views from a component library"></a>

<sub>50 seconds of highlights. The [full video (97 s)](docs/media/acme-demo.mp4) walks the timeline: pre-AI internal tools,
2025–26 CLIs and artifacts, 2027 MCP Apps. Its token counts are illustrative; the preview host shows your real ones.
Source and re-render steps: [video/](video/).</sub>

## Why this shape

Most companies go through the same eras:

0. **Internal tools for everything (pre-AI).** One admin dashboard per feature, never cleaned up. Every page is a
   question someone asked once, frozen into a layout, and everyone inherits all of it.
1. **A CLI that runs everything.** Great for engineers and for Claude Code. But every answer is a wall of text and ASCII
   tables, and Claude spends tens of thousands of tokens reading rows and typing them back.
2. **Artifacts and dashboards.** Someone asks Claude for a dashboard, then everyone does. Now there are hundreds, each with
   its own copy of the data and its own answer to "how many orders are late?"
3. **An MCP App.** The team builds its components once. Claude composes them for each question and the server fills them
   with live data, so every question gets its own view and there's no dashboard to maintain afterwards. The model
   reads a two-line note instead of every row, everyone sees the same numbers and buttons, and every click runs on your
   server as the signed-in person.

This repo is step 3, built on top of step 1, so you keep the CLI and gain the cards.

## How it works

```
                 ┌─────────────────────────── packages/core ───────────────────────────┐
                 │  capabilities: orders.late, orders.list, orders.refund  (zod in, data out) │
                 │  registry: role check → input check → preview/confirm → handler           │
                 └──────────────┬───────────────────────────────────┬──────────────────┘
                                │                                   │
                  packages/cli  │                                   │  packages/mcp-server
          acme orders late ─────┘                                   └───── POST /mcp (stateless, per request)
          acme orders refund ORD-1 --dry-run                               │
                                                                           ├─ late_orders ──► text: "43 late, $8.3k at risk…"   (model)
                                                                           │                  _meta: every row + button tokens (card)
                                                                           ├─ order_refund   (app-only: the card's Refund button)
                                                                           ├─ search_capabilities / run_capability / confirm_capability
                                                                           └─ ui://acme/app.html  ◄── packages/ui, built once
```

- **The UI is not generated.** `packages/ui` is a normal Preact app, built once into a single HTML file. The host loads it
  in a sandboxed iframe and hands it each tool result. The only tokens spent are the model choosing the tool and reading a
  short note.
- **The model and the card read different parts of the same result.** `content` (what the model reads) is a note and a
  digest. `_meta` (what only the card reads) carries every row.
- **A click is one server call.** The Refund button calls `order_refund`, a tool hidden from the model
  (`visibility: ["app"]`), with a single-use token the server minted for this person and this order when it drew the card.
- **Capabilities first.** Every operation is defined once in `packages/core`. The CLI generates its commands from it and the
  MCP server exposes it to agents, with the same role checks and the same preview-then-confirm for changes.

The preview host (`pnpm --filter @acme/mcp-server preview`) shows the split for every card:

![The Late Orders card next to what the model reads (about 120 tokens) and what the card gets (about 4,400)](docs/media/preview.png)

More in [docs/architecture.md](docs/architecture.md).

## Quick start

Needs Node 22+ and pnpm (`corepack enable`).

```bash
pnpm install
pnpm build                      # builds the card UI into packages/ui/dist/app.html
pnpm acme orders late           # the CLI: a wall of text
pnpm acme orders refund ORD-10411 --dry-run
pnpm dev                        # the MCP server on http://127.0.0.1:3950/mcp, no sign-in (local only)
pnpm --filter @acme/mcp-server preview   # a local MCP Apps host on http://127.0.0.1:4311 to see and click the card
pnpm test
```

The demo data is a JSON file (`.data/acme.json`) created on first run, shared by the CLI and the local server: refund
from the card, then run `pnpm acme orders late` and it's gone.

## Connect it to Claude

| Where | How | Cards? |
|---|---|---|
| Claude Code (terminal) | `claude mcp add --transport http acme http://127.0.0.1:3950/mcp` | Tools only; a terminal draws no cards |
| Claude Desktop, local | add the stdio server to `claude_desktop_config.json` | Yes |
| claude.ai, Desktop and mobile, as a connector | deploy with `AUTH_MODE=oidc`, then **Settings → Connectors → Add custom connector** with `https://<your host>/mcp` | Yes |

Step by step, plus ChatGPT and other hosts: [docs/connect.md](docs/connect.md).

## Make it yours

1. **Rename.** Search for `acme` / `Acme` (package names, the server name, `ui://acme/...`, the CLI binary).
2. **Swap the data.** Implement `Store` (`packages/core/src/store/types.ts`) over your database or API and pass it in
   your runtime entry (`packages/mcp-server/src/node.ts`, `lambda.ts`, …) and the CLI. Nothing else changes.
3. **Add capabilities.** One file per area in `packages/core/src/capabilities/`, listed in `catalog.ts`. They show up in
   `acme --help` and in `search_capabilities`.
4. **Add cards** for the questions people ask most: [docs/adding-a-card.md](docs/adding-a-card.md).
5. **Pick sign-in** (`AUTH_MODE=token` or `oidc`): [docs/auth.md](docs/auth.md).
6. **Deploy** anywhere: Docker, Cloud Run, Fly.io, AWS Lambda or ECS, Cloudflare Workers, Rivet, Bun or Deno. See
   [docs/deploy.md](docs/deploy.md).
7. **Read [docs/lessons.md](docs/lessons.md)** before you ship: what we learned running this in production.

## Layout

```
packages/
  core/         capabilities, registry, the Store interface and a JSON-file demo store
  cli/          `acme`: commands generated from the registry
  ui/           the card UI (Preact + Vite, one self-contained HTML file) and the view contract (src/view.ts)
  mcp-server/   src/app.ts: the server as one fetch(Request) → Response handler (auth, card tools, confirmations)
                src/node.ts · bun.ts · deno.ts · lambda.ts · cloudflare.ts · stdio.ts: one entry per platform
                preview/: a local MCP Apps host · scripts/smoke.mjs: test any deployed server
deploy/         cloudrun.sh, aws/template.yaml (Lambda)      fly.toml · compose.yaml · packages/mcp-server/wrangler.toml
docs/           architecture, adding a card, auth, deploy, connecting clients, lessons
```

## License

MIT
