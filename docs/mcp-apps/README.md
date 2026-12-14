# Building with MCP Apps

**Start with the [stable MCP Apps specification](upstream/specification/2026-01-26/apps.mdx) and the [SDK v2 quickstart](upstream/docs/quickstart.md).** The spec defines the protocol. The quickstart shows how to implement it. For a working example in this repository, run `pnpm demo` and select **Explore** in the sales report.

The files under [upstream](upstream/) come from the Model Context Protocol project. This index and the implementation notes below describe this starter. The starter pins [`@modelcontextprotocol/ext-apps` 2.0.4](../../packages/mcp-server/package.json). The general build guide uses older `@modelcontextprotocol/sdk` imports. Follow the v2 quickstart for package names and keep this repository's pnpm setup.

## Follow one question through the code

Ask “Which region led Q3 sales?” The sample answer is **West, $482,000**. Select **CEO · Growth** to see the change from $400,000 to $482,000, or **20.5%**. Use **CEO · What if?** for the interactive scenario from the film, or **Sales ops · Attention** to explore Portland and draft sample follow-ups.

| Step | Where to look | What to check |
| --- | --- | --- |
| Define the answer | [Sales capability](../../packages/core/src/capabilities/sales.ts) and [report helper](../../packages/core/src/report.ts) | The CLI and the card use the same data and role checks. For a real integration, [generate a company report](../customize.md). |
| Advertise the tool | [Server registration](../../packages/mcp-server/src/server.ts) | The tool `sales_regions` points to the HTML resource through `_meta.ui.resourceUri`. Include a useful text answer for clients without UI support. |
| Serve the view | [UI resource](../../packages/mcp-server/src/ui.ts) | The URI matches `ui://acme/app.html`. The resource returns the built HTML with MIME type `text/html;profile=mcp-app`. Review the content security policy before loading external content. |
| Deliver the result | [View contract](../../packages/ui/src/view.ts) and [card runtime](../../packages/ui/src/main.tsx) | The app registers handlers before connecting. It receives the tool result and renders the view selected by `_meta["acme/view"].kind`. That key and the single HTML bundle are starter conventions. |
| Handle interaction | [Sales views](../../packages/ui/src/cards/Sales.tsx), [generic report](../../packages/ui/src/cards/Report.tsx) and [late orders](../../packages/ui/src/cards/LateOrders.tsx) | The West drill-down uses rows already delivered. The refund example calls the server. The server checks permission and a single-use token even for an app-only tool. |
| Verify host behavior | [Preview host](../../packages/mcp-server/preview/host.ts), [server tests](../../packages/mcp-server/test/server.test.ts) and [workspace setup](../connect.md) | Try the dark, narrow layout and an account without write access. Test a real client too. Placement and optional features depend on the host. |

For custom interactions, follow [adding a card](../adding-a-card.md). Run `pnpm build && pnpm check && pnpm test` after changes. Compare `pnpm acme sales regions --quarter 2026-Q3` with the card before replacing the sample.

## How the sales brief skill works

The optional [sales-brief skill](../../skills/sales-brief/SKILL.md) gives the agent examples of which tool arguments fit each question. A skill is an instruction file for a compatible agent, separate from the [MCP Apps protocol](https://modelcontextprotocol.io/extensions/apps/overview). The MCP server does not install or run it. The app also works when the model picks a tool using its description alone.

1. Connect the [sample server](../connect.md) with the sales role. In an agent that supports [Agent Skills](https://agentskills.io/what-are-skills), add the `skills/sales-brief` folder through its skill manager or point your agent to the file in this checkout. Keep the demo skill separate from live company reporting.
2. Ask “What if San Francisco stops growing?” The agent can request `tools/call` with the following parameters.

   ```json
   {
     "name": "sales_regions",
     "arguments": { "quarter": "2026-Q3", "focus": "scenario" }
   }
   ```

3. The tool definition advertises `_meta.ui.resourceUri` as `ui://acme/app.html`. The host can fetch that resource ahead of time with `resources/read`. The bundled app runs in a sandboxed iframe. The URI identifies the whole app. Individual components such as `simulator` are keys inside it.
4. The server checks the sales role and invokes `sales.regions`. The host delivers the result via `ui/notifications/tool-result`. In this starter the app reads `result._meta["acme/view"].data.explorer`. Its `focus` selects `layouts.scenario`, which contains `["simulator"]`. The client uses the supplied snapshot to recalculate the projection when you move the slider.
5. Ask for the drivers alongside the simulator. The same tool can take `"blocks": ["insight", "simulator"]` alongside the scenario focus. The app renders both in order from the same bundle. The host decides whether to reuse the view or open another one.

To check the result without an agent, run `pnpm demo` and select **CEO · What if?** or **Compose a view**. The preview supplies arguments directly and exercises the tool and renderer. It does not test automatic skill discovery.

## Official specification and guides

| Reference in this checkout | When to use it | Live reference |
| --- | --- | --- |
| [MCP Apps overview](upstream/extensions/apps/overview.mdx) | Decide when to use an interactive view | [MCP site](https://modelcontextprotocol.io/extensions/apps/overview) |
| [Build an MCP App](upstream/extensions/apps/build.mdx) | Explore the agent-assisted and manual paths | [MCP site](https://modelcontextprotocol.io/extensions/apps/build) |
| [Stable specification · 2026-01-26](upstream/specification/2026-01-26/apps.mdx) | Check discovery, messages, lifecycle, sandboxing and permissions | [Published spec](https://github.com/modelcontextprotocol/ext-apps/blob/main/specification/2026-01-26/apps.mdx) |
| [SDK message schema](upstream/schema.json) | Inspect the SDK's machine-readable message definitions | [Latest schema](https://github.com/modelcontextprotocol/ext-apps/blob/main/src/generated/schema.json) |
| [SDK overview](upstream/docs/overview.md) | Understand the host, server and view | [Rendered guide](https://apps.extensions.modelcontextprotocol.io/api/documents/overview.html) |
| [Quickstart](upstream/docs/quickstart.md) | Build a tool, resource and view with SDK v2 | [Rendered guide](https://apps.extensions.modelcontextprotocol.io/api/documents/quickstart.html) |
| [Agent skills](upstream/docs/agent-skills.md) | Create an app or adapt an existing server or web app | [Rendered guide](https://apps.extensions.modelcontextprotocol.io/api/documents/agent-skills.html) |
| [Patterns](upstream/docs/patterns.md) | Refresh data, handle errors, theme a card, persist state or update model context | [Rendered guide](https://apps.extensions.modelcontextprotocol.io/api/documents/patterns.html) |
| [Testing](upstream/docs/testing-mcp-apps.md) | Test with the reference host and a real client | [Rendered guide](https://apps.extensions.modelcontextprotocol.io/api/documents/testing-mcp-apps.html) |
| [Authorization](upstream/docs/authorization.md) | Choose server-wide or per-tool authorization | [Rendered guide](https://apps.extensions.modelcontextprotocol.io/api/documents/authorization.html) |
| [CSP and CORS](upstream/docs/csp-cors.md) | Diagnose blocked scripts, media or API calls | [Rendered guide](https://apps.extensions.modelcontextprotocol.io/api/documents/csp-and-cors.html) |
| [OpenAI Apps migration](upstream/docs/migrate_from_openai_apps.md) | Port an existing implementation to MCP Apps | [Rendered guide](https://apps.extensions.modelcontextprotocol.io/api/documents/migrate-openai-app.html) |
| [SDK v2 migration](upstream/docs/migrate-to-2.md) | Update v1 imports, types and integrations | [Rendered guide](https://apps.extensions.modelcontextprotocol.io/api/documents/migrate-to-v2.html) |

For design history, see [SEP-1865](upstream/seps/1865-mcp-apps-interactive-user-interfaces-for-mcp.mdx). The [draft snapshot](upstream/specification/draft/apps.mdx) and [current draft](https://github.com/modelcontextprotocol/ext-apps/blob/main/specification/draft/apps.mdx) cover proposed changes. Target the stable specification by default. Check host capabilities before relying on optional features or draft behavior.

## Live API and host references

- **SDK** · [Search the API](https://apps.extensions.modelcontextprotocol.io/api/) · [Server helpers](https://apps.extensions.modelcontextprotocol.io/api/modules/server-helpers.html) · [App](https://apps.extensions.modelcontextprotocol.io/api/modules/app.html) · [Types](https://apps.extensions.modelcontextprotocol.io/api/modules/types.html) · [React hooks](https://apps.extensions.modelcontextprotocol.io/api/modules/_modelcontextprotocol_ext-apps_react.html) · [AppBridge](https://apps.extensions.modelcontextprotocol.io/api/modules/app-bridge.html) · [Message transport](https://apps.extensions.modelcontextprotocol.io/api/modules/message-transport.html)
- **Core MCP** · [Specification](https://modelcontextprotocol.io/specification/latest) · [Tools](https://modelcontextprotocol.io/specification/latest/server/tools) · [Resources](https://modelcontextprotocol.io/specification/latest/server/resources) · [Transports](https://modelcontextprotocol.io/specification/latest/basic/transports) · [Authorization](https://modelcontextprotocol.io/specification/latest/basic/authorization)
- **Examples** · [Preact](https://github.com/modelcontextprotocol/ext-apps/tree/v2.0.4/examples/basic-server-preact) · [Reference host](https://github.com/modelcontextprotocol/ext-apps/tree/v2.0.4/examples/basic-host) · [All examples](https://github.com/modelcontextprotocol/ext-apps/tree/v2.0.4/examples) · [Official coding agent skills](https://github.com/modelcontextprotocol/ext-apps/tree/v2.0.4/plugins/mcp-apps/skills)
- **Clients** · [Extension support matrix](https://modelcontextprotocol.io/extensions/client-matrix) · [Claude](https://claude.com/docs/connectors/building/mcp-apps/getting-started) · [ChatGPT](https://developers.openai.com/apps-sdk/mcp-apps-in-chatgpt/)

## Sources and updates

The Model Context Protocol project and its contributors authored the [SDK guides, specification and schema](https://github.com/modelcontextprotocol/ext-apps/tree/7af9a75da720b8a81be0f9aff47b25f75e9530ad) and the [MCP site guides and SEP](https://github.com/modelcontextprotocol/modelcontextprotocol/tree/583690ba12fa3fd1c30a316495151226ac37f090/docs). The [upstream license](upstream/LICENSE) covers these files, including [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) for documentation and the project's Apache-2.0 and MIT terms for specifications and code. The snapshot expands site-relative links and image URLs and trims trailing whitespace in the specifications. Some upstream TypeDoc annotations and MDX components display best on the live site. Site animations and generated API pages require internet access.

To verify this snapshot, run `node scripts/sync-mcp-docs.mjs --check` from the repository root with the GitHub CLI authenticated. When updating the SDK, review [upstream releases](https://github.com/modelcontextprotocol/ext-apps/releases), update the pinned revisions in the [sync script](../../scripts/sync-mcp-docs.mjs), run it without `--check`, and review the diff, licenses and index together. Normal builds and tests use no documentation downloads.
