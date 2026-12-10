/**
 * The data the capabilities read and write. The starter ships a JSON-file store so it runs with no database; replace it with
 * your own (Postgres, Firestore, your existing API) by implementing this interface. Nothing else changes.
 */
export type OrderStatus = 'label_made' | 'in_transit' | 'held_at_hub' | 'exception' | 'delivered' | 'refunded';

export interface Order {
  readonly id: string;
  readonly customer: string;
  readonly warehouse: string;
  readonly carrier: string;
  /** ISO dates: this is data the store hands around, not a database column type. */
  readonly placedAt: string;
  readonly promisedAt: string;
  readonly total: number;
  readonly status: OrderStatus;
  readonly refundedAt?: string;
  readonly refundedBy?: string;
}

export interface AuditEntry {
  readonly at: string;
  readonly actor: string;
  readonly capability: string;
  readonly input: unknown;
  readonly via: 'cli' | 'agent' | 'card';
}

export interface Store {
  listOrders(): Promise<Order[]>;
  getOrder(id: string): Promise<Order | null>;
  updateOrder(id: string, patch: Partial<Order>): Promise<Order>;
  appendAudit(entry: AuditEntry): Promise<void>;
}
