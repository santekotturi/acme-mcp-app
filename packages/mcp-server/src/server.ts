import {
  CapabilityError,
  hasRole,
  money,
  registry as demoRegistry,
  company,
  displayValue,
  type Registry,
  type Report,
  type CapabilityContext,
  type LateOrders,
  type Order,
  type Principal,
  type Store,
} from '@acme/core';
import { VIEW_META_KEY, type AcmeView, type RefundResult } from '@acme/ui/view';
import { registerAppTool } from '@modelcontextprotocol/ext-apps/server';
import { McpServer, type CallToolResult } from '@modelcontextprotocol/server';
import { z } from 'zod';
import type { Grants } from './grants.ts';
import { APP_URI, registerAppUi, type AppUi } from './ui.ts';

export interface ServerDeps {
  readonly principal: Principal;
  readonly registry?: Registry;
  readonly readApi?: CapabilityContext['readApi'];
  readonly store: Store;
  /** Pending confirmations and card-button tokens, in whatever shared store this platform has (`grants.ts`). */
  readonly grants: Grants;
  readonly ui: AppUi;
  readonly now?: () => Date;
}

/**
 * The server `instructions` are the model's routing table. Claude loads a connector's tools on demand and lists only the
 * first line of each description, so name the tool for each thing people actually type. Add a line every time you see
 * the model pick the wrong tool.
 */
const instructions = (registry: Registry, roles: readonly string[]) =>
  [
    company.name + ' internal tools. Every call runs as the signed-in person, with their permissions.',
    ...registry
      .list()
      .filter((cap) => cap.report && hasRole(roles, cap.requiresRole))
      .map((cap) => cap.description + ' → ' + cap.name.replace('.', '_') + ' (draws a card).'),
    ...(registry.get('orders.late')
      ? [
          '"Late orders", "what is late", "which orders are behind", late orders for a warehouse → `late_orders` (draws a card). Pass `warehouse` when one is named.',
        ]
      : []),
    'For anything else, `search_capabilities` first, then `run_capability`.',
    'A card is on screen when a tool says so: do not restate it. Reply in one short sentence, or not at all.',
    ...(registry.list().some((c) => c.effect === 'change' && hasRole(roles, c.requiresRole))
      ? ['Never press card buttons. Show each change preview and call confirm_capability only after the person says yes.']
      : ['Only read operations are available to this account.']),
  ].join('\n');

/** First line of every card tool's text. The card shows the data; the model only needs to know that. */
const CARD_NOTE = 'A card showing this is on screen. Do not restate it: reply in one short sentence (the top next action), or not at all.';

const text = (t: string, extra: Partial<CallToolResult> = {}): CallToolResult => ({ content: [{ type: 'text', text: t }], ...extra });

const reportSummary = ({ rows, unit, explorer }: Report) => {
  if (explorer) return explorer.summary;
  const first = rows[0];
  return first ? first.label + ' leads at ' + displayValue(first.value, unit) + '.' : 'No results.';
};

const fail = (err: unknown): CallToolResult => {
  if (err instanceof CapabilityError) return text(err.message, { isError: true });
  return text('Tool failed. Ask the service owner to check its implementation.', { isError: true });
};

/** A fresh server per request: the deploy is stateless, so any instance can answer any call. */
export function createAcmeServer(deps: ServerDeps): McpServer {
  const { principal, grants, registry = demoRegistry } = deps;
  const canChange = registry.list().some((c) => c.effect === 'change' && hasRole(principal.roles, c.requiresRole));
  const now = deps.now ?? (() => new Date());
  const ctx = (via: CapabilityContext['via']): CapabilityContext => ({ principal, store: deps.store, readApi: deps.readApi, now, via });

  const server = new McpServer(
    { name: company.slug, title: company.name, version: '0.1.0' },
    { instructions: instructions(registry, principal.roles) },
  );
  registerAppUi(server, deps.ui);

  server.registerTool(
    'whoami',
    {
      title: 'Who am I',
      description: 'The signed-in person and their roles.',
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async () =>
      text(`Signed in as ${principal.email}. Roles: ${principal.roles.join(', ') || 'none'}.`, { structuredContent: { ...principal } }),
  );

  // ---- cards -------------------------------------------------------------------------------------------------------

  for (const cap of registry.list()) {
    if (!cap.report || !hasRole(principal.roles, cap.requiresRole)) continue;
    registerAppTool(
      server,
      cap.name.replace('.', '_'),
      {
        title: cap.report.title,
        description: cap.description,
        inputSchema: cap.input,
        annotations: { readOnlyHint: true, openWorldHint: false },
        _meta: { ui: { resourceUri: APP_URI } },
      },
      async (args): Promise<CallToolResult> => {
        try {
          const result = await registry.invoke(ctx('agent'), cap.name, args);
          if (result.status !== 'ok') throw new Error();
          const data = result.output as Report;
          const summary = reportSummary(data);
          const view: AcmeView = { kind: 'report', data, sample: registry === demoRegistry, company: company.name };
          return text(CARD_NOTE + '\n' + (view.sample ? 'Sample data. ' : '') + summary, {
            structuredContent: { count: data.rows.length, summary, sample: view.sample },
            _meta: { [VIEW_META_KEY]: view },
          });
        } catch (err) {
          return fail(err);
        }
      },
    );
  }

  if (registry.get('orders.late')) {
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
              ? Object.fromEntries(
                  await Promise.all(
                    data.orders.map(async (o) => [
                      o.id,
                      await grants.mintCardToken({ sub: principal.id, action: 'orders.refund', target: o.id }),
                    ]),
                  ),
                )
              : {},
          };
          const top = data.byWarehouse
            .slice(0, 3)
            .map((w) => `${w.warehouse} ${w.count}`)
            .join(', ');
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
        const spent = await grants.spendCardToken(token, { sub: principal.id, action: 'orders.refund', target: orderId });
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
  }

  // ---- every capability, for agents ---------------------------------------------------------------------------------

  server.registerTool(
    'search_capabilities',
    {
      title: 'Search capabilities',
      description: 'Find a company operation for a request (by words), with its input schema.',
      inputSchema: z.object({ query: z.string().describe('Search terms, or the empty string to browse.') }),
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
      description: canChange
        ? 'Run a company operation by name. Changes return a preview to confirm.'
        : 'Read a company operation by name.',
      inputSchema: z.object({ name: z.string(), input: z.record(z.string(), z.unknown()).default({}) }),
      annotations: { readOnlyHint: !canChange, openWorldHint: false },
    },
    async ({ name, input }) => {
      try {
        const r = await registry.invoke(ctx('agent'), name, input);
        if (r.status === 'needs_confirmation') {
          const confirmationId = await grants.holdConfirmation({ principalId: principal.id, name, input: r.input, preview: r.preview });
          return text(
            `Needs the person's OK. Show them this and ask: "${r.preview}" If they agree, call confirm_capability with confirmationId ${confirmationId}.`,
            {
              structuredContent: { status: r.status, preview: r.preview, confirmationId },
            },
          );
        }
        if (registry.get(name)?.report) {
          // The generic tool must respect the same model/card boundary.
          const report = r.output as Report;
          const summary = reportSummary(report);
          return text((registry === demoRegistry ? 'Sample data. ' : '') + summary + ' Use ' + name.replace('.', '_') + ' for the card.', {
            structuredContent: { status: r.status, count: report.rows.length, summary },
          });
        }
        return text(r.text ?? JSON.stringify(r.output), {
          structuredContent: { status: r.status, output: r.output as Record<string, unknown> },
        });
      } catch (err) {
        return fail(err);
      }
    },
  );

  if (canChange)
    server.registerTool(
      'confirm_capability',
      {
        title: 'Confirm change',
        description: 'Carry out a change the person has just approved, by its confirmationId.',
        inputSchema: z.object({ confirmationId: z.string() }),
        annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: false },
      },
      async ({ confirmationId }) => {
        const p = await grants.takeConfirmation(confirmationId, principal.id);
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
