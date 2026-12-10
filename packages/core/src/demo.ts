/** Browser-safe pieces for the card's local preview (`pnpm --filter @acme/ui dev`): no file system, no store. */
export { lateOrders } from './capabilities/orders.ts';
export { seedOrders } from './store/seed.ts';
