import { CapabilityError, hasRole, money, registry, type CapabilityContext, type LateOrders, type Order, type Principal, type Store } from '@acme/core';
import { VIEW_META_KEY, type AcmeView, type RefundResult } from '@acme/ui/view';
import { registerAppTool } from '@modelcontextprotocol/ext-apps/server';
import { McpServer, type CallToolResult } from '@modelcontextprotocol/server';
import { z } from 'zod';
import type { Config } from './config.ts';
import { holdConfirmation, mintCardToken, spendCardToken, takeConfirmation } from './oneTime.ts';
import { APP_URI, registerAppUi } from './ui.ts';

export interface ServerDeps {
  readonly principal: Principal;
  readonly config: Config;
  readonly store: Store;
  readonly now?: () => Date;
  /** Test hook: serve this instead of the built card HTML. */
  readonly html?: string;
}

/**
 * The server `instructions` are the model's routing table. Claude loads a connector's tools on demand and lists only the
 * first line of each description, so name the tool for each thing people actually type. Add a line every time you see
 * the model pick the wrong tool.
 */
const INSTRUCTIONS = [
  'Acme internal tools. Every call runs as the signed-in person, with their permissions.',
  '"Late orders", "what is late", "which orders are behind", late orders for a warehouse → `late_orders` (draws a card). Pass `warehouse` when one is named.',
  'For anything else, `search_capabilities` first, then `run_capability`.',
  'A card is on screen when a tool says so: do not restate it. Reply in one short sentence, or not at all.',
  'Never press a card\'s buttons for the person. Changes you make with `run_capability` come back as a preview: show it, and call `confirm_capability` only after the person says yes.',
].join('\n');

/** First line of every card tool's text. The card shows the data; the model only needs to know that. */
const CARD_NOTE = 'A card showing this is on screen. Do not restate it: reply in one short sentence (the top next action), or not at all.';

const text = (t: string, extra: Partial<CallToolResult> = {}): CallToolResult => ({ content: [{ type: 'text', text: t }], ...extra });

const fail = (err: unknown): CallToolResult => {
  if (err instanceof CapabilityError) return text(err.message, { isError: true });
  throw err;
};

/** A fresh server per request: the deploy is stateless, so any instance can answer any call. */
export function createAcmeServer(deps: ServerDeps): McpServer {
  const { principal, config } = deps;
  const now = deps.now ?? (() => new Date());
  const ctx = (via: CapabilityContext['via']): CapabilityContext => ({ principal, store: deps.store, now, via });

  const server = new McpServer({ name: 'acme', version: '0.1.0' }, { instructions: INSTRUCTIONS });
  registerAppUi(server, config, deps.html === undefined ? {} : { html: deps.html });

  server.registerTool(
    'whoami',
    {
      title: 'Who am I',
      description: 'The signed-in person and their roles.',
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async () => text(`Signed in as ${principal.email}. Roles: ${principal.roles.join(', ') || 'none'}.`, { structuredContent: { ...principal } }),
  );

  // ---- cards -------------------------------------------------------------------------------------------------------

  const lateInput = z.object({ warehouse: z.string().trim().min(1).optional().describe('Only this warehouse, e.g. "Reno".') });

  registerAppTool(
    server,
    'late_orders',
    {
      title: 'Late orders',
      description: 'Show orders past their promised delivery date as a card, oldest first, with Refund buttons.',
      inputSchema: lateInput,
      annotations: { readOnlyHint: true, openWorldHint: false },
      _meta: { ui: { resourceUri: APP_URI } },
    },
    async (args): Promise<CallToolResult> => {
      try {
        const r = await registry.invoke(ctx('agent'), 'orders.late', args);
        const data = (r as { output: LateOrders }).output;
        const canRefund = hasRole(principal.roles, registry.get('orders.refund')!.requiresRole);
        const view: AcmeView = {
          kind: 'late_orders',
          data,
          refundTokens: canRefund
            ? Object.fromEntries(data.orders.map((o) => [o.id, mintCardToken(config.cardSecret, { sub: principal.id, action: 'orders.refund', target: o.id })]))
            : {},
        };
        const top = data.byWarehouse.slice(0, 3).map((w) => `${w.warehouse} ${w.count}`).join(', ');
        const oldest = data.orders[0];
        const digest = `${data.count} late orders, ${money(data.atRisk)} at risk.${top ? ` ${top}.` : ''}${oldest ? ` Oldest: ${oldest.id}, ${oldest.daysLate} days.` : ''}`;
        return {
          // What the model reads: about 60 tokens, however many orders there are.
          content: [{ type: 'text', text: `${CARD_NOTE}\n${digest}` }],
          structuredContent: { count: data.count, atRisk: data.atRisk, byWarehouse: data.byWarehouse },
          // What the card reads: every row, and the tokens its buttons spend. The model never sees `_meta`.
          _meta: { [VIEW_META_KEY]: view },
        };
      } catch (err) {
        return fail(err);
      }
    },
  );

  // A button on the card. `visibility: ['app']` keeps it out of the model's tool list; the one-time token makes sure that
  // only a click on a card this server drew for this person can spend it.
  const refundInput = z.object({ orderId: z.string(), token: z.string() });
  registerAppTool(
    server,
    'order_refund',
    {
      title: 'Refund order',
      description: 'For the card only: refund one order after the person clicks Refund.',
      inputSchema: refundInput,
      annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: false },
      _meta: { ui: { resourceUri: APP_URI, visibility: ['app'] } },
    },
    async ({ orderId, token }): Promise<CallToolResult> => {
      const spent = spendCardToken(config.cardSecret, token, { sub: principal.id, action: 'orders.refund', target: orderId });
      if (!spent.ok) return text(`This button has expired (${spent.reason}). Ask for the card again.`, { isError: true });
      try {
        // The click is the confirmation: one server call does the whole thing.
        const r = await registry.invoke(ctx('card'), 'orders.refund', { orderId }, { confirmed: true });
        const order = (r as { output: Order }).output;
        const result: RefundResult = { order };
        return text(`Refunded ${order.id}.`, { structuredContent: { ...result } });
      } catch (err) {
        return fail(err);
      }
    },
  );

  // ---- every capability, for agents ---------------------------------------------------------------------------------

  server.registerTool(
    'search_capabilities',
    {
      title: 'Search capabilities',
      description: 'Find the Acme operation for a request (by words), with its input schema.',
      inputSchema: z.object({ query: z.string().describe('What the person wants, e.g. "refund an order".') }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ query }) => {
      const found = registry.search(query, principal.roles).slice(0, 8);
      return text(
        found.length === 0 ? 'Nothing matched. Try other words.' : found.map((c) => `${c.name} (${c.effect}): ${c.description}`).join('\n'),
        { structuredContent: { capabilities: found } },
      );
    },
  );

  server.registerTool(
    'run_capability',
    {
      title: 'Run capability',
      description: 'Run an Acme operation by name. Reads answer now; changes return a preview to confirm.',
      inputSchema: z.object({ name: z.string(), input: z.record(z.string(), z.unknown()).default({}) }),
      annotations: { readOnlyHint: false, openWorldHint: false },
    },
    async ({ name, input }) => {
      try {
        const r = await registry.invoke(ctx('agent'), name, input);
        if (r.status === 'needs_confirmation') {
          const confirmationId = holdConfirmation({ principalId: principal.id, name, input: r.input, preview: r.preview });
          return text(`Needs the person's OK. Show them this and ask: "${r.preview}" If they agree, call confirm_capability with confirmationId ${confirmationId}.`, {
            structuredContent: { status: r.status, preview: r.preview, confirmationId },
          });
        }
        return text(r.text ?? JSON.stringify(r.output), { structuredContent: { status: r.status, output: r.output as Record<string, unknown> } });
      } catch (err) {
        return fail(err);
      }
    },
  );

  server.registerTool(
    'confirm_capability',
    {
      title: 'Confirm change',
      description: 'Carry out a change the person has just approved, by its confirmationId.',
      inputSchema: z.object({ confirmationId: z.string() }),
      annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: false },
    },
    async ({ confirmationId }) => {
      const p = takeConfirmation(confirmationId, principal.id);
      if (!p) return text('That confirmation has expired or was already used. Run the capability again.', { isError: true });
      try {
        const r = await registry.invoke(ctx('agent'), p.name, p.input, { confirmed: true });
        return text(r.status === 'ok' ? (r.text ?? 'Done.') : 'Not run.', { structuredContent: { status: r.status } });
      } catch (err) {
        return fail(err);
      }
    },
  );

  return server;
}
