# From one business question to a working tool

Start with a question you can verify independently. For example, “Which sales region leads this quarter?” Pick an owner who knows whether the number includes taxes, refunds and cancellations. Decide the timezone, currency, source, allowed roles, tenant boundary and which fields may reach chat. Record the expected answer for an anonymized test case.

## 1. Create the company and the first report

Use a private copy of the starter. Node 22.13+ or 24 and pnpm 9 are recommended. Run these from its root.

```sh
pnpm install --frozen-lockfile
pnpm company init "Northstar" northstar
pnpm company add revenue.regions --role sales --title "Net sales by region" --question "Which region leads this quarter?" --route /v1/revenue/regions
pnpm northstar revenue regions --period current
pnpm preview
```

Open [your report](http://127.0.0.1:4311/?tool=revenue_regions). Expand North, compare periods and switch to the phone width. The local fixture is deliberately small. To see the video example choose **Net sales by region · Q3 2026** and select **Explore** → **Explore West by city** → **San Francisco** → **What if San Francisco stops growing?**. See [how to combine existing components](adding-a-card.md#compose-a-view-from-existing-blocks).

The init command sets the MCP server identity, report branding, CLI name and an alias in the root package. Existing `@acme/*` imports, the original `pnpm acme` command and the internal resource URI stay stable. Use `pnpm run northstar` if a pnpm command shadows the alias.

## 2. Connect the existing business rule

Edit **`packages/core/src/company/tools/revenue.regions.ts`**. This one module supplies the input schema, role, routing question, CLI, MCP report tool and card. Generated modules start with `publish: false`. Local commands, stdio, preview and demo HTTP use the separate `sample` handler. Only authenticated company HTTP uses published handlers.

### If you have an internal API

The generated live reader calls `GET /v1/revenue/regions?period=current` on `COMPANY_API_URL`. Configure an HTTPS origin without a path. The server sends its own read-only service credential as a Bearer token and an `X-MCP-Subject` header containing the percent-encoded authenticated subject. The service must authenticate the calling service, decode the subject once, and check current organization, membership and row permissions before querying. Token mode uses the configured email as subject. OIDC uses the verified subject for your issuer. Never accept the subject, roles, tenant or arbitrary URLs from tool input.

The default report accepts this JSON array. Set `unit: 'USD'` for dollar amounts. Use `number` for counts or `percent` for percentage points.

```json
[
  {"label":"West","value":482000,"previous":400000,"details":[{"label":"Seattle","value":132000}]},
  {"label":"Northeast","value":376000}
]
```

For a different response shape, import your service's schema or define a narrow one and map its fields inside `load`. For example, if the source returns net cents and a region code, replace the body with this.

```ts
const source = z.object({
  regions: z.array(z.object({ code: z.string(), netCents: z.number().int() })).max(100),
});
const raw = await readCompanyApi(ctx, '/v1/revenue/regions', { period });
return source.parse(raw).regions.map(r => ({ label: r.code, value: r.netCents / 100 }));
```

Use an enum or a bounded date range for real period filters. Avoid sending raw records. The reader refuses redirects, times out after eight seconds and caps responses at 1 MB. The card accepts at most 100 rows with up to 50 detail rows each. Only include data approved for the user and the host. The highest label and value appear in the model summary. All rows travel in the card metadata.

### If you have a database, SDK or several services

Omit `--route`. The generated live handler fails closed until implemented. Put typed adapters beside `company/api.ts`. Import an existing business function or inject a narrow interface into `CapabilityContext` and supply it in the runtime adapter. Keep Node-specific SDKs in the Node entry. Use the authenticated principal when selecting the tenant, parameterize queries, authorize each resource and aggregate with a hard limit. Join results by stable IDs and define what happens if one source fails. For a report using only your own adapter, set `needsApi: false`. The order `Store` is specific to the example. A payroll or inventory integration does not need to implement it.

### If the result is a lookup or an action

```sh
pnpm company add support.count --kind read --role support --question "How many support tickets are open?" --route /v1/tickets/count
pnpm company add support.close --kind change --role support --question "Close one resolved ticket"
pnpm northstar support count --period current
pnpm northstar support close --id T42 --dry-run
```

A plain read selects a small model-visible result (initially `{count: number}`). A change uses a simulation locally. Its two live methods start disabled. Implement a preview with target, current revision and consequence. Require independent approval for sensitive actions. Revalidate authorization and version when committing, use idempotency, and audit the actor and outcome in your own durable service. The model's confirmation token alone cannot prove a person approved. See [custom cards](adding-a-card.md) for direct app buttons. Keep writes unpublished until your approval requirements are met.

## 3. Verify, then release

1. Edit the fixture to match a known anonymized example. Add a test under `packages/core/test/` using a fake `ctx.readApi`. Check the real mapper, empty results, bad data and denial before any service call. See [the tests](../packages/core/test/report.test.ts).
2. Keep one default export per `group.verb.ts`. Run `pnpm company sync` after manually adding or deleting files. The generated manifest is committed with the tool. Restart the preview after edits.
3. Run `pnpm build && pnpm check && pnpm test && pnpm diagnose`. Compare CLI and card values against the source. Set `publish: true` only on reviewed modules. Check `pnpm live --help` for published reads. No command here deploys anything.
4. Follow [deployment](deploy.md). For a live terminal read inject `MCP_URL` (the full HTTPS endpoint) and the user's short-lived `MCP_ACCESS_TOKEN` from your approved credential manager. Run `pnpm live whoami` then `pnpm live revenue regions --period current`. The server enforces the user's role. Never give teammates the service token.
5. Repeat for the next question. The same report component handles rankings, comparisons and one level of drill-down. Use [the custom card guide](adding-a-card.md) for a different interaction.
