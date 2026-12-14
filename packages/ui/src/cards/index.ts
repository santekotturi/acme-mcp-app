import type { FunctionComponent } from 'preact';
import type { AcmeView } from '../view.ts';
import { ReportCard } from './Report.tsx';
import { LateOrdersCard } from './LateOrders.tsx';

/** What a card can do besides drawing: call a tool on this server, or put a message in the chat for the model. */
export interface CardHost {
  fullscreen?: boolean;
  setFullscreen?: (expanded: boolean) => Promise<void>;
  callTool(name: string, args: Record<string, unknown>): Promise<Record<string, unknown>>;
  ask(text: string): Promise<void>;
}

export interface CardProps<V extends AcmeView = AcmeView> {
  readonly view: V;
  readonly host: CardHost;
}

/** Every card, by the `kind` its view carries. Add a card: add its view to `AcmeView`, its component here. */
export const CARDS: { [K in AcmeView['kind']]: FunctionComponent<CardProps<Extract<AcmeView, { kind: K }>>> } = {
  late_orders: LateOrdersCard,
  report: ReportCard,
};
