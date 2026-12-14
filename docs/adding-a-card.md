# Adding a card

See the [official MCP Apps guides and starter code map](mcp-apps/README.md) for the protocol, SDK examples and host compatibility.

For rankings, comparisons and expandable detail rows, use [the report generator](customize.md). It creates the tool and routing automatically. The steps below are for a specialized interface.

## Compose a view from existing blocks

Run `pnpm demo` and choose **Mix views**. It calls `sales_regions` with `{"focus":"growth","include":"table"}`. The server returns the same sales figures with an ordered list of components. The app renders the requested blocks in order. These commands exercise the same sample without a chat client.

```sh
pnpm acme sales regions --focus growth
pnpm acme sales regions --focus cities
pnpm acme sales regions --focus growth --include table --json
pnpm acme sales regions --focus scenario --blocks insight,simulator,table --json
pnpm acme sales regions --focus attention --blocks heatmap,customers --json
```

| Question | Focus | Default blocks |
| --- | --- | --- |
| Which region led Q3 sales? | `regions` | Metrics, map and regional ranking |
| How much did the West grow year over year? | `growth` | Metrics and monthly trend |
| Which cities drove West growth? | `cities` | West map, contribution bar, city table and summary |
| What if San Francisco stops growing? | `scenario` | Adjustable scenario, chart and board note |
| Which cities need attention? | `attention` | Monthly heatmap with expandable city details |
| Which Portland accounts haven’t reordered? | `accounts` | Selectable customers ranked by previous order value |
| Can I review follow-ups for the top five? | `drafts` | Editable drafts and local approval |

Use **Compose a view** in the preview to try a new combination. The same request over MCP can pass `{"focus":"scenario","blocks":["insight","simulator","table"]}`. The optional `blocks` list replaces the default layout for that focus with one to six names. The [shared catalog](../packages/core/src/salesModel.ts) defines the available names. Add a block to the catalog, implement its renderer and test it in [Sales.test.tsx](../packages/ui/test/Sales.test.tsx). The browser renders only registered components. The tool supplies data and component names.

The [sales capability](../packages/core/src/capabilities/sales.ts) limits `include` to one additional block, skips duplicates and derives a short answer for the model. The [sales view](../packages/ui/src/cards/Sales.tsx) maps block names to components. Each city reuses the metrics and trend with a different series. Switching tabs and going back use the current result. The [runtime](../packages/ui/src/main.tsx) shows a loading state while it waits for a tool result. Expanding requests fullscreen when the host offers it. Hosts decide the layout, and exploration works inline too.

The simulator replaces San Francisco’s current monthly sales with last year’s sales multiplied by the slider growth factor. Other cities stay fixed. At 0%, San Francisco goes from $186k to $140k. The West changes from $482k to $436k against a $400k prior year. The map is schematic. The demo stores a single board scenario and each edited draft in the mounted card. Reloading or opening a fresh card resets them. The local approval marks the selected versions of those drafts as reviewed. Editing an approved draft invalidates its approval. It never calls an email service.

For a real save or send, use a separate change capability with server-side authorization, preview, single-use confirmation, audit and deduplication. Never treat a local approval flag as permission to send. The demo’s sales snapshot includes synthetic contacts for every sales view. For company data, return only the fields authorized for the person and needed for that view.

For your own domain, start with the [generic report](customize.md). If you need composition, define a small enum of supported questions and blocks, validate each input, and map those names to trusted components. Keep the data scoped to the signed-in person before returning it. The CEO and sales ops labels illustrate questions. Both examples use the same sales permission. Never let a requested view or job title grant access. Charts use thousands of USD. Account orders and generic report rows use dollars.

## Build a new card

Say people keep asking "which customers have the most open orders?" Here is the whole path, using `late_orders` as the
model to copy.

## 1. The capability (packages/core)

Run `pnpm company add customers.top --role sales --kind read` and implement the sample and live handlers. Keep only approved data in the plain result. If rows belong only in the card, add a summary path to `run_capability` as the report handler does. Use the same capability input schema for the card.

## 2. The view (packages/ui/src/view.ts)

Add a member to the `AcmeView` union. This is the contract between server and card:

```ts
export type AcmeView =
  | { readonly kind: 'late_orders'; readonly data: LateOrders; readonly refundTokens: Readonly<Record<string, string>> }
  | { readonly kind: 'report'; readonly data: Report; readonly company: string; readonly sample: boolean }
  | { readonly kind: 'top_customers'; readonly data: TopCustomers };
```

Put in only what the card draws. It travels in `_meta`, so size costs page weight, not model tokens.

## 3. The card component (packages/ui/src/cards)

Write `TopCustomers.tsx` and register it in `cards/index.ts` and add the corresponding switch case in `main.tsx`. TypeScript makes you: `CARDS` must have an entry for every
`kind`.

Design it in the browser with demo data: add a case to `src/demo.ts` and run `pnpm --filter @acme/ui dev`.

Rules that keep cards good:

- Draw the answer first (the number, the list), actions second.
- Use the CSS variables in `styles.css`. They pick up the host's theme and fonts.
- Test at 390px wide: phones show cards full screen.
- A button that writes calls one app-only tool. A button that needs judgment ("draft an email", "explain this")
  calls `host.ask(...)` and lets the model do it in the chat.

## 4. The tool (packages/mcp-server/src/server.ts)

Register it with `registerAppTool`, bound to the same `APP_URI`:

```ts
const customers = registry.get('customers.top');
if (customers && hasRole(principal.roles, customers.requiresRole)) registerAppTool(server, 'top_customers', {
  title: 'Top customers',
  description: 'Show the customers with the most open orders as a card.',   // first line = what the model sees in a list
  inputSchema: customers.input,
  annotations: { readOnlyHint: true, openWorldHint: false },
  _meta: { ui: { resourceUri: APP_URI } },
}, async (args) => {
  const r = await registry.invoke(ctx('agent'), 'customers.top', args);
  if (r.status !== 'ok') throw new Error('Expected a read');
  const data = r.output as TopCustomers;
  const view: AcmeView = { kind: 'top_customers', data };
  return {
    content: [{ type: 'text', text: `${CARD_NOTE}\nTop customer: ${data.rows[0]?.name} with ${data.rows[0]?.open} open orders.` }],
    _meta: { [VIEW_META_KEY]: view },
  };
});
```

Then **add a line to the role-filtered `instructions()` function** naming the phrases people type for it:

```
'"Top customers", "who orders the most", "biggest accounts" → `top_customers` (draws a card).',
```

That line matters more than you'd think. See [lessons.md](lessons.md).

## 5. A button that writes (optional)

Copy `order_refund`:

1. A capability with `effect: 'change'` and a `preview`.
2. When drawing the card, mint a token per row the person may act on (`grants.mintCardToken`). Mint none for someone without the
   role, so the button doesn't appear.
3. An app-only tool (`visibility: ['app']`) that spends the token (`grants.spendCardToken`) and runs the capability with
   `{ confirmed: true }`, in one call.

## 6. Test it

- Add a test to `packages/mcp-server/test/server.test.ts`: the model's text stays short, `_meta` has the view, and a
  person without the role gets no tokens.
- `pnpm build && pnpm --filter @acme/mcp-server preview`, then open
  `http://127.0.0.1:4311/?tool=top_customers&theme=dark&width=390`.
- Then try it in a real host ([connect.md](connect.md)). Start a **new chat** after changing tools: clients keep the tool
  list they loaded.
