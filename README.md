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

Open **[the local preview](http://127.0.0.1:4311/)**. Click **Explore** on the inline sales card. The navigation stays in place while the controls change with each question. No cloud account, company data or API key is needed.

- **CEO** — Choose **CEO · Drivers** to see which cities drove West growth. Try **CEO · What if?** and move the slider. With San Francisco flat, West sales fall from $482k to $436k and growth drops from 20.5% to 9%. Save the scenario and reopen it under **Overview**.
- **Sales Ops** — Choose **Sales ops · Attention**, expand **Portland** and open the seven accounts that haven’t reordered. Click **Select top five**, then **Draft follow-ups**. Switch recipients, edit a draft and approve locally. No email is sent.
- **Build your own view** — Open **Compose a view**, select up to six blocks in order and click **Show my view**. Try `insight`, `simulator` and `table` together. See the [component guide](docs/adding-a-card.md#compose-a-view-from-existing-blocks).

The preview submits real tool calls with preset arguments. A connected agent chooses the arguments from the question. The card uses sample data and keeps board notes, edits and approvals in memory for the lifetime of that card. Hosts may open a new card for a follow-up.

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
| Build to the MCP Apps spec | [Official guides, stable spec, schema and SDK reference](docs/mcp-apps/README.md) |
| Add a report, lookup or action | [Connect business logic](docs/customize.md) · `pnpm company help` |
| Design a different interaction | [Custom cards](docs/adding-a-card.md) |
| Run a signed-in team pilot | [Deployment](docs/deploy.md) · [Authentication](docs/auth.md) · `pnpm diagnose --team` |
| Configure Claude, ChatGPT or a coding client | [Workspace admin guide](docs/connect.md) |
| Give employees a setup guide | [Team handout](docs/team.md) · `pnpm company team https://tools.example.org/mcp` |

**Local versus live.** The local CLI, stdio and browser preview use examples. Authenticated HTTP defaults to the company catalog. It refuses to start without a published operation. Use `MCP_CATALOG=demo` explicitly to test sign-in on sample data. With a deployed server and personal credentials, `pnpm live` exposes authenticated reads. The company API credential stays on the server.

## How it works

1. A capability declares its role, validated inputs and handler. The registry checks permissions before running the handler. A change needs a preview and a separate confirmation.
2. The MCP server advertises a report tool for each permitted report. It returns a compact summary to the model and sends the approved rows to the card in `_meta`. Plain reads can return their full result to the model, so select fields deliberately.
3. The AI host loads one prebuilt HTML resource in a sandbox and renders the selected Preact card with fresh data. For sales, the tool can select and order components from a validated list. Host support and placement vary. No per-request HTML generation is needed.

**Try the skill from the video.** With the demo server connected, give a skill-aware agent [sales-brief](skills/sales-brief/SKILL.md) and ask “What if San Francisco stops growing?” The skill suggests `sales_regions` with `focus` set to `scenario`. The tool points to `ui://acme/app.html`, and the app renders the simulator. [Follow the call](docs/mcp-apps/README.md#how-the-sales-brief-skill-works) or try **CEO · What if?** in the local preview.

See [architecture](docs/architecture.md), [lessons](docs/lessons.md) and [the order card](docs/media/preview.png).

## Walkthrough

[![A CEO models West growth and Sales Ops drafts follow-ups in the same MCP App](docs/media/internal-tools.gif)](docs/media/internal-tools.mp4?raw=1)

[Watch the full 2:18 tutorial with sound](docs/media/internal-tools.mp4?raw=1) · [Video source and rendering instructions](video/)

At 0:38 follow a sales question from business logic to a working slider. The animated Claude demo starts at 0:58. See the token comparison at 1:48 or skip to 1:58 for [custom connector setup and iPhone examples](docs/connect.md#where-interactive-cards-work). The same [sales tool](packages/core/src/capabilities/sales.ts) powers each view. See [how to compose the blocks](docs/adding-a-card.md#compose-a-view-from-existing-blocks). The host decides whether an expanded view appears beside chat or fills the screen.

### Where the 99.3% comes from

Run `pnpm --silent tokens` after installing dependencies. For “Show Q3 sales by region,” the demo uses 16,779 input and output tokens when the model reads 1,328 raw CLI rows and writes a table. A grouped CLI uses 132. The MCP App uses 111 and renders the table itself. The big saving comes from computing totals before sending data to the model. These are [estimates for sample exchanges](docs/lessons.md#reproduce-the-video-comparison), excluding host overhead.

## Development

```sh
pnpm build && pnpm check && pnpm test
pnpm diagnose
pnpm --silent catalog
pnpm verify:starter
```

The catalog command prints machine-readable tool schemas for coding agents. The last command exercises the generator, CLI and authenticated MCP path in a disposable copy with a fake company API. Run it after a full install. See [the video source](video/) and [license](LICENSE).
