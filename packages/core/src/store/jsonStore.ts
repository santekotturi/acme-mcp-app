import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { seedOrders } from './seed.ts';
import type { AuditEntry, Order, Store } from './types.ts';

interface Data {
  orders: Order[];
  audit: AuditEntry[];
}

/**
 * Demo store: one JSON file, created with seed data on first use. The CLI and the local MCP server share it, so a refund
 * made from a card shows up in `acme orders late`. One process at a time; use a real database before you deploy more
 * than one instance.
 */
export function createJsonStore(file: string, now: () => Date = () => new Date()): Store {
  let cache: Data | null = null;

  async function load(): Promise<Data> {
    if (cache) return cache;
    try {
      cache = JSON.parse(await readFile(file, 'utf8')) as Data;
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code !== 'ENOENT') throw err;
      cache = { orders: seedOrders(now()), audit: [] };
      await save(cache);
    }
    return cache;
  }

  async function save(data: Data): Promise<void> {
    await mkdir(path.dirname(file), { recursive: true });
    const tmp = `${file}.${process.pid}.tmp`;
    await writeFile(tmp, JSON.stringify(data, null, 2));
    await rename(tmp, file);
  }

  return {
    async listOrders() {
      return [...(await load()).orders];
    },
    async getOrder(id) {
      return (await load()).orders.find((o) => o.id === id) ?? null;
    },
    async updateOrder(id, patch) {
      const data = await load();
      const i = data.orders.findIndex((o) => o.id === id);
      if (i < 0) throw new Error(`No order ${id}.`);
      const next = { ...data.orders[i]!, ...patch, id };
      data.orders[i] = next;
      await save(data);
      return next;
    },
    async appendAudit(entry) {
      const data = await load();
      data.audit.push(entry);
      await save(data);
    },
  };
}

/** In-memory store for tests. */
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
