import type { AnyCapability } from './define.ts';
import { ordersLate, ordersList, ordersRefund } from './capabilities/orders.ts';
import { salesList, salesRegions } from './capabilities/sales.ts';
import { createRegistry } from './registry.ts';
import { modules } from './company/modules.ts';
import settings from './company/settings.json' with { type: 'json' };

export const company = settings;
export interface CompanyTool {
  readonly capability: AnyCapability;
  /** Only explicitly enabled tools run on the company server. */
  readonly publish: boolean;
  /** Local preview and CLI only. Never invoke the live handler with a local principal. */
  readonly sample: AnyCapability;
  readonly needsApi?: boolean;
}

export const samples = [ordersLate, ordersList, ordersRefund, salesRegions, salesList];
export const CAPABILITIES: readonly AnyCapability[] = [...samples, ...modules.map((m) => m.sample)];
export const registry = createRegistry(CAPABILITIES);

const published = modules.filter((m) => m.publish);
for (const { capability, sample } of modules) {
  if (capability.report && capability.effect !== 'read') throw new Error('A report must be read-only.');
  if (['search.capabilities', 'run.capability', 'confirm.capability', 'order.refund', 'late.orders'].includes(capability.name)) {
    throw new Error('Reserved MCP name: ' + capability.name);
  }
  if (sample.name !== capability.name || sample.requiresRole !== capability.requiresRole || sample.effect !== capability.effect) {
    throw new Error('Check sample name, role and effect for ' + capability.name);
  }
  if (!capability.requiresRole?.trim()) throw new Error(capability.name + ' needs a role.');
  if (samples.some((s) => s.name === capability.name)) throw new Error('Reserved demo name: ' + capability.name);
}
export const companyRegistry = createRegistry(published.map((m) => m.capability));
export const needsApi = published.some((m) => m.needsApi);
