import type { LateOrders, Order, Report } from '@acme/core';

/**
 * The contract between the MCP server and the card UI. The server puts one of these in a tool result's `_meta` under
 * `VIEW_META_KEY`; the host hands the whole result to the card, but the model never reads `_meta`. So the card gets every
 * row while the model reads a two-line note.
 */
export const VIEW_META_KEY = 'acme/view';

export type AcmeView =
  | {
      readonly kind: 'report';
      readonly data: Report;
      readonly company: string;
      readonly sample: boolean;
    }
  | {
      readonly kind: 'late_orders';
      readonly data: LateOrders;
      /** One single-use token per order the signed-in person may refund. No token, no button. */
      readonly refundTokens: Readonly<Record<string, string>>;
    };

/** What `order_refund` (the card's Refund button) hands back. */
export interface RefundResult {
  readonly order: Order;
}
