import { useState } from 'preact/hooks';
import type { AcmeView } from '../view.ts';
import type { CardProps } from './index.ts';

type View = Extract<AcmeView, { kind: 'late_orders' }>;
type RowState = { readonly kind: 'busy' } | { readonly kind: 'done' } | { readonly kind: 'error'; readonly message: string };

const money = (n: number): string => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
const STATUS: Record<string, string> = {
  label_made: 'Label made',
  in_transit: 'In transit',
  held_at_hub: 'Held at hub',
  exception: 'Exception',
};
const FIRST_PAGE = 8;

function StatusIcon({ done }: { done: boolean }) {
  return done ? (
    <svg class="status done" viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="8" r="7" />
      <path d="M5 8.2 7.2 10.2 11 6" />
    </svg>
  ) : (
    <svg class="status late" viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="8" r="6.5" />
      <path d="M8 4a4 4 0 0 1 0 8z" />
    </svg>
  );
}

/**
 * Late orders, with a Refund button per row. A click is one server call (`order_refund`), carrying the token the server
 * minted for this person and this order when it drew the card. Email hands the job back to the model as a chat message.
 */
export function LateOrdersCard({ view, host }: CardProps<View>) {
  const { data, refundTokens } = view;
  const [rows, setRows] = useState<Record<string, RowState>>({});
  const [all, setAll] = useState(false);
  const shown = all ? data.orders : data.orders.slice(0, FIRST_PAGE);

  async function refund(orderId: string): Promise<void> {
    setRows((r) => ({ ...r, [orderId]: { kind: 'busy' } }));
    try {
      await host.callTool('order_refund', { orderId, token: refundTokens[orderId]! });
      setRows((r) => ({ ...r, [orderId]: { kind: 'done' } }));
    } catch (err) {
      setRows((r) => ({ ...r, [orderId]: { kind: 'error', message: (err as Error).message } }));
    }
  }

  return (
    <section class="card">
      <header class="card-head">
        <div class="logo">A</div>
        <h1>Late orders{data.warehouse ? ` · ${data.warehouse}` : ''}</h1>
        <span class="live">
          Sample data
        </span>
      </header>

      <div class="summary">
        <div>
          <div class="big">{data.count}</div>
          <div class="label">late</div>
        </div>
        <div>
          <div class="big muted">{money(data.atRisk)}</div>
          <div class="label">at risk</div>
        </div>
        <div class="chips">
          {data.byWarehouse.map((w) => (
            <span class="chip" key={w.warehouse}>
              {w.warehouse} <b>{w.count}</b>
            </span>
          ))}
        </div>
      </div>

      {data.count === 0 ? (
        <div class="empty">Nothing is late. 🎉</div>
      ) : (
        <ul class="rows">
          {shown.map((o) => {
            const state = rows[o.id];
            const done = state?.kind === 'done';
            return (
              <li class={`row${done ? ' is-done' : ''}`} key={o.id}>
                <StatusIcon done={done} />
                <span class="id">{o.id}</span>
                <span class="who">{o.customer}</span>
                <span class="meta">
                  {o.warehouse} · {STATUS[o.status] ?? o.status}
                </span>
                <span class="late-by">{o.daysLate}d</span>
                <span class="actions">
                  {done ? (
                    <span class="ok">Refunded</span>
                  ) : (
                    <>
                      <button class="ghost" onClick={() => void host.ask(`Draft a short apology email to ${o.customer} about late order ${o.id}.`)}>
                        Email
                      </button>
                      {refundTokens[o.id] ? (
                        <button class="primary" disabled={state?.kind === 'busy'} onClick={() => void refund(o.id)}>
                          {state?.kind === 'busy' ? 'Refunding…' : `Refund ${money(o.total)}`}
                        </button>
                      ) : null}
                    </>
                  )}
                </span>
                {state?.kind === 'error' ? <span class="error">{state.message}</span> : null}
              </li>
            );
          })}
        </ul>
      )}

      {data.orders.length > FIRST_PAGE ? (
        <button class="more" onClick={() => setAll(!all)}>
          {all ? 'Show fewer' : `Show all ${data.orders.length}`}
        </button>
      ) : null}
    </section>
  );
}
