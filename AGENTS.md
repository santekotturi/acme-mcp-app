# Set up this company’s tools

If someone gives you this repo and says “set this up for us”, start here. Claude Code also loads this file through `CLAUDE.md`.

## First session

1. Work in a private copy. Keep existing work intact. Read [customize](docs/customize.md), inspect `packages/core/src/company/` and run `pnpm install --frozen-lockfile && pnpm build && pnpm diagnose`. Use `pnpm --silent catalog` for a JSON inventory with schemas and tool names or `pnpm --silent catalog --team` for published operations only. Try `pnpm acme sales regions --quarter 2026-Q3`. The sample answer is West, $482,000.
2. Inspect the company code or API contracts you’re authorized to use. Identify existing services, typed methods, policy checks, tenant boundaries, audit patterns and how the team already calculates the answer. Cite file paths. Never collect credentials in chat or copy production records into fixtures.
3. Ask only for missing decisions. Start with the company name, one repeated question, the trusted source and the roles allowed to see it. Clarify metric definitions, units, timezone and an example answer with the business owner. Use [the worksheet](docs/brief.md) when mapping multiple areas.
4. Run `pnpm company init "Company Name" company-slug` once. Check the existing profile before renaming. Use `pnpm company add group.verb --role role --question "What people ask"` for a report. Add `--route /v1/report` for a fixed GET endpoint, `--kind read` for a small model-visible result or `--kind change` for a guarded action. Use one module per operation. Avoid a general query executor.
5. Edit the generated file in `packages/core/src/company/tools/`. Keep live logic behind the authenticated handler and synthetic data in the sample. Map only authorized fields. Reuse the company's canonical service and check access per record in that service. Avoid hardcoding Acme's order model into other domains.
6. Prove the answer against a known fixture. Cover roles, bad input, an empty response, a wrong tenant and upstream failure. Use [the report test](packages/core/test/report.test.ts) as a starting point. Run `pnpm build && pnpm check && pnpm test`. Compare CLI and preview output. Exercise dark and phone modes at `pnpm preview`.
7. Leave incomplete handlers at `publish: false`. Explain missing integration details, never substitute a sample in a live response. Once reviewed, enable only approved tools and run `pnpm diagnose --team` with the target settings. Follow [deployment](docs/deploy.md) and [client setup](docs/connect.md) for a pilot. Do not provision infrastructure, grant access, deploy or distribute material without authorization.
8. Hand back the working files, what uses fixtures versus the business service, the permission matrix, checks run, first question with expected answer, deploy and rollback instructions, and `pnpm company team https://your-host/mcp` to generate the employee handout.

## Building MCP Apps

For tool, resource, view or host changes, start with the [MCP Apps reference](docs/mcp-apps/README.md). Use the [stable spec](docs/mcp-apps/upstream/specification/2026-01-26/apps.mdx) for protocol requirements and the [v2 quickstart](docs/mcp-apps/upstream/docs/quickstart.md) for SDK usage. Check the installed types and target host capabilities. Treat the upstream examples as reference material. Keep the starter’s permissions, confirmation flow and test coverage when adapting them.

## Invariants

- The registry in `packages/core/src/catalog.ts` drives the CLI and MCP. Run `pnpm company sync` after manual file additions or removals. Keep helper modules outside `tools/`. Never put service credentials or network calls at module scope.
- Reports register a CLI command, routing description and an MCP card automatically. For custom cards use [adding a card](docs/adding-a-card.md). Keep model text short. Put approved UI rows in `_meta`, never credentials. A card is a data recipient too.
- Every company capability needs a role. Identity comes from the authenticated principal. Changes require a preview, confirmation, fresh authorization and durable deduplication and audit in the business service. One button, one app-only server call with a single-use person/action/target token.
- Runtime adapters live in `packages/mcp-server/src/`. Keep Node-only imports out of shared handlers, core integrations and UI. Keep browser code separate from all company modules. Only import browser-safe helpers and types in cards.
- No secrets in URLs, tool output, logs or commits. Use the target platform’s secret store. Never pass an incoming user token through to another API.
