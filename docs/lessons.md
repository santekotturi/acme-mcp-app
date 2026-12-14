# Lessons from production

What we learned running this pattern at Wide Worlds, where the ops team uses MCP App cards in Claude every day. Each one
cost us a bug report.

## The model reads the text, so keep it short

Claude reads a result's `text` content, and `structuredContent` only when there's no text. Put a note and a digest in
the text and everything else in `_meta`. When we put the full list in the text, Claude printed it back as a table under
the card, which doubled the tokens and the scrolling.

On our ops questions, moving rows to `_meta` cut what the model reads by 64–99% per question. The biggest drops were on
lists and boards: about 80 tokens instead of 5,000–9,000.

## Reproduce the video comparison

The film uses a separate synthetic sales example. After `pnpm install --frozen-lockfile`, run `pnpm --silent tokens` from the repository root. No API keys or model calls are needed. The [script](../packages/mcp-server/scripts/tokens.ts) runs two CLI commands and calls the actual MCP tool over an in-memory transport. It sums the text export in cents and checks all four totals against the report sent to the app.

The sample question is “Show Q3 sales by region.” The [fixture](../packages/core/src/capabilities/salesRows.ts) expands the four sample totals into 1,328 transactions. Each path uses those transactions.

| Example exchange | Input | Output | Total |
| --- | ---: | ---: | ---: |
| `acme sales list --quarter 2026-Q3` with every row in context | 16,714 | 65 | 16,779 |
| `acme sales regions --quarter 2026-Q3` with four grouped rows | 67 | 65 | 132 |
| `sales_regions` with a rendered card | 82 | 29 | 111 |

- **Input** counts one copy of the question and the tool response visible to the model. The CLI baseline assumes the harness passes all stdout without truncation. The app count includes both `content` and `structuredContent`. The host delivers `_meta` to the card separately.
- **Output** counts a scripted CLI command or serialized MCP call and a sample answer. Both answers report the winning region. The CLI answers also include a four-row Markdown table. The app renders the regional breakdown from its own data.
- **Scope** uses `o200k_base` via `gpt-tokenizer` on each text segment. This is a comparison of example payloads. It excludes system prompts, tool definitions, skill instructions, message wrappers, prior turns, repeated context, hidden reasoning and retries. Host behavior, tokenizer, replies and billing vary. No production usage logs enter this test.

The reduction against raw rows is `100 × (1 − 111 / 16,779) = 99.34%`. Grouping in the CLI gets most of that saving. The app uses about 16% fewer combined tokens than the grouped CLI in this example, despite a slightly larger model input. It can also redraw the scenario chart as a user drags the slider without a model round trip.

## A card is not always faster

The model stops reading and typing rows, but fetching the data takes as long as before. If a query takes 10 seconds, the
card takes 10 seconds. The win is cost, context left for the rest of the chat, and everyone seeing the same thing. For
speed, cache or precompute your slow reads.

## Instructions are the routing table

Claude loads a connector's tools on demand and lists only the first line of each description. Without a hint it guessed
wrong in every way we can name:

- It opened a web browser for "open Backstage" (our app's name), because nothing said that was a tool.
- It drew every group for "which contracts are behind?" instead of passing the `behind` filter.
- It answered "show me the recruits" with a plain-text list of handles instead of the card.
- It called a third-party analytics connector for "show me the KPIs".

Each was fixed by one line in the server `instructions` naming the phrases people type and the tool to use. Keep a log of
misroutes and add a line for each.

## Tell the model the card is there

Without `CARD_NOTE` ("A card showing this is on screen. Do not restate it…") the model restates the card. With it, it
answers in one sentence or not at all.

## The server never sees the client's capabilities

A stateless server builds a new `McpServer` per request, so it never sees the client's `initialize` and can't tell
whether this client draws cards. Write card results that read well as text too: the note plus digest is a fine answer in
a terminal.

## Hosts differ

- Claude Code in a terminal calls tools but draws nothing.
- Claude Desktop's chat draws cards from connectors and from `claude_desktop_config.json` servers.
- Phones show cards full screen, under the chat box and the navigation bar: respect `safeAreaInsets`.
- Clients keep the tool list they loaded. After a deploy, start a new chat before deciding a fix didn't work.

## Keep the HTML small

The card's HTML is sent inline, and a phone waits for all of it. Preact instead of React saved us most of a megabyte. The
SDK's `App` class brings the MCP protocol layer and zod with it. This starter uses it for clarity, at about 230 KB
(63 KB gzipped). If size matters, the wire is plain JSON-RPC over `postMessage` and a hand-written client of a few hundred
lines does the same job; that cut about 600 KB from our first card bundle.

## Declare every outside origin

Cards run in a sandbox with no network. An image from your CDN shows as broken until its origin is in
`csp.resourceDomains` on the UI resource.

## A click is one server call, and the model can't click

Early on, a button chained two tool calls from the page. When the second failed, the first was already done. Now every
click is one tool that makes all of its writes on the server, and so is its Undo.

Hide action tools from the model (`visibility: ["app"]`) and require a token minted when the card was drawn. Hiding alone
isn't enough: a model told about a tool's name in a message can still try to call it, and the token is what stops it.

## Confirmations need people, not just a second call

`run_capability` → preview → `confirm_capability` lets a person approve a change in the chat. But the model makes both
calls, and nothing in the protocol stops it confirming straight away. Mark confirm tools `destructiveHint: true` so hosts
can ask the person. For anything that sends money or messages, prefer a card button: a click is unmistakably the person.

## Test in the cheapest place that can show the problem

| Where | Catches | Time |
|---|---|---|
| `pnpm test` (in-memory MCP client) | tool shapes, roles, what the model gets vs what the card gets | seconds |
| `pnpm --filter @acme/mcp-server preview` | layout, light/dark, 390px, button flows | seconds |
| `pnpm dev` + Claude Code or Desktop (local config) | real prompts, routing, real data | a minute |
| Deployed, in claude.ai and on a phone | what only the real host shows: panels, safe areas, sign-in | minutes |
