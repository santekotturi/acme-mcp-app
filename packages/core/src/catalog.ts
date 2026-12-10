import type { AnyCapability } from './define.ts';
import { ordersLate, ordersList, ordersRefund } from './capabilities/orders.ts';
import { createRegistry } from './registry.ts';

/** Every capability the company has. Add yours here and it shows up in the CLI and the MCP server. */
export const CAPABILITIES: readonly AnyCapability[] = [ordersLate, ordersList, ordersRefund];

export const registry = createRegistry(CAPABILITIES);
