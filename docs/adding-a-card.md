# Adding a card

Say people keep asking "which customers have the most open orders?" Here is the whole path, using `late_orders` as the
model to copy.

## 1. The capability (packages/core)

If no capability answers the question yet, add one in `packages/core/src/capabilities/` and list it in `catalog.ts`. It
returns plain data. It's immediately a CLI command (`acme customers top`) and reachable through `run_capability`, before
any card exists.

## 2. The view (packages/ui/src/view.ts)

Add a member to the `AcmeView` union. This is the contract between server and card:

```ts
export type AcmeView =
  | { readonly kind: 'late_orders'; readonly data: LateOrders; readonly refundTokens: Readonly<Record<string, string>> }
  | { readonly kind: 'top_customers'; readonly data: TopCustomers };
```

Put in only what the card draws. It travels in `_meta`, so size costs page weight, not model tokens.

## 3. The card component (packages/ui/src/cards)

Write `TopCustomers.tsx` and register it in `cards/index.ts`. TypeScript makes you: `CARDS` must have an entry for every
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
registerAppTool(server, 'top_customers', {
  title: 'Top customers',
  description: 'Show the customers with the most open orders as a card.',   // first line = what the model sees in a list
  inputSchema: z.object({ limit: z.number().int().max(50).default(10) }),
  annotations: { readOnlyHint: true, openWorldHint: false },
  _meta: { ui: { resourceUri: APP_URI } },
}, async (args) => {
  const r = await registry.invoke(ctx('agent'), 'customers.top', args);
  const data = (r as { output: TopCustomers }).output;
  const view: AcmeView = { kind: 'top_customers', data };
  return {
    content: [{ type: 'text', text: `${CARD_NOTE}\nTop customer: ${data.rows[0]?.name} with ${data.rows[0]?.open} open orders.` }],
    _meta: { [VIEW_META_KEY]: view },
  };
});
```

Then **add a line to `INSTRUCTIONS`** naming the phrases people type for it:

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
