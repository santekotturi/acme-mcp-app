# Internal tools for your AI app

Give your team a way to ask questions about the business and act on the answers in their AI app. One TypeScript operation can power a CLI command, an MCP tool and an interactive card. This starter includes a working sales report from the video and a late-orders example with a simulated refund workflow.

## Give this to your coding agent

> Set this up for our company using https://github.com/santekotturi/acme-mcp-app. If this starter is already open, use this copy. Keep company code private. Read AGENTS.md. Find the existing code or API that answers our first question and show me where permissions are checked. Start with one read-only report using sample data, verify it against a known answer and show me the interactive card. Then prepare a deployment plan and setup instructions for our team. Ask me about missing business rules. Keep credentials out of chat.

Add the question your team keeps asking, who should see the answer, and a path to your service code or API docs. The [agent playbook](AGENTS.md) and [integration worksheet](docs/brief.md) guide the rest.

## Try it locally

Use Node 22.13+ or 24 and pnpm 9. If pnpm is missing and you have Corepack, run `corepack enable`. Then run this from the repository root.

```sh
pnpm demo
```

Open **[the local preview](http://127.0.0.1:4311/)**. Select **West** to see cities, compare with the previous period, or switch to the late-orders card. The panel shows what the model reads and what the card receives. No cloud account, company data or API key is needed.

In a second terminal, run `pnpm acme sales regions --quarter 2026-Q3`. West leads with $482,000. Run `pnpm dev` for the local MCP endpoint at `http://127.0.0.1:3950/mcp`. Both use fixtures by default.

## Make it yours

```sh
pnpm company init "Northstar" northstar
pnpm company add revenue.regions --role sales --title "Net sales by region" --question "Which region leads this quarter?" --route /v1/revenue/regions
pnpm northstar revenue regions --period current
pnpm preview
```

Edit [the company folder](packages/core/src/company/) to map your existing API, database or business function. The generated report has a separate local example and starts unpublished. Restart the preview after adding a tool. Skip `--route` for a custom service adapter.

| What you want | Start here |
|---|---|
| Add a report, lookup or action | [Connect business logic](docs/customize.md) · `pnpm company help` |
| Design a different interaction | [Custom cards](docs/adding-a-card.md) |
| Run a signed-in team pilot | [Deployment](docs/deploy.md) · [Authentication](docs/auth.md) · `pnpm diagnose --team` |
| Configure Claude, ChatGPT or a coding client | [Workspace admin guide](docs/connect.md) |
| Give employees a setup guide | [Team handout](docs/team.md) · `pnpm company team https://tools.example.org/mcp` |

**Local versus live.** The local CLI, stdio and browser preview use examples. Authenticated HTTP defaults to the company catalog. It refuses to start without a published operation. Use `MCP_CATALOG=demo` explicitly to test sign-in on sample data. With a deployed server and personal credentials, `pnpm live` exposes authenticated reads. The company API credential stays on the server.

## How it works

1. A capability declares its role, validated inputs and handler. The registry checks permissions before running the handler. A change needs a preview and a separate confirmation.
2. The MCP server advertises a report tool for each permitted report. It returns a compact summary to the model and sends the approved rows to the card in `_meta`. Plain reads can return their full result to the model, so select fields deliberately.
3. The AI host loads one prebuilt HTML resource in a sandbox and renders the selected Preact card with fresh data. Host support and placement vary. No per-request HTML generation is needed.

See [architecture](docs/architecture.md), [lessons](docs/lessons.md) and [the order card](docs/media/preview.png).

## Walkthrough

<a href="docs/media/acme-demo.mp4"><img src="docs/media/acme-demo.gif" width="800" alt="A timeline: pre-AI admin dashboards, then CLIs and frozen artifact dashboards, then an MCP App where the conversation composes live views from a component library"></a>

<sub>60 seconds of highlights. The [full video (106 s)](docs/media/acme-demo.mp4) walks the timeline: pre-AI internal tools,
2025–26 CLIs and artifacts, 2027 MCP Apps. Its token counts are illustrative; the preview host shows your real ones.
Source and re-render steps: [video/](video/).</sub>

## Development

```sh
pnpm build && pnpm check && pnpm test
pnpm diagnose
pnpm --silent catalog
pnpm verify:starter
```

The catalog command prints machine-readable tool schemas for coding agents. The last command exercises the generator, CLI and authenticated MCP path in a disposable copy with a fake company API. Run it after a full install. See [the video source](video/) and [license](LICENSE).
