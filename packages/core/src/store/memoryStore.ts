import type { AuditEntry, Order, Store } from './types.ts';

/** In-memory store: tests, and serverless demos where each instance starts from the seed. */
export function createMemoryStore(orders: Order[]): Store & { readonly audit: AuditEntry[] } {
  const rows = orders.map((o) => ({ ...o }));
  const audit: AuditEntry[] = [];
  return {
    audit,
    async listOrders() {
      return [...rows];
    },
    async getOrder(id) {
      return rows.find((o) => o.id === id) ?? null;
    },
    async updateOrder(id, patch) {
      const i = rows.findIndex((o) => o.id === id);
      if (i < 0) throw new Error(`No order ${id}.`);
      rows[i] = { ...rows[i]!, ...patch, id };
      return rows[i]!;
    },
    async appendAudit(entry) {
      audit.push(entry);
    },
  };
}
