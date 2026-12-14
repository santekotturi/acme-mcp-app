import type { z } from 'zod';
import type { Store } from './store/types.ts';

/**
 * Who is asking. Every front end (the CLI, the MCP server, a card's button) resolves the person first and passes
 * them in, so a capability never trusts a name or a role that arrived in its input.
 */
export interface Principal {
  readonly id: string;
  readonly email: string;
  readonly roles: readonly string[];
}

export interface CapabilityContext {
  readonly principal: Principal;
  readonly store: Store;
  /** Authenticated company HTTP only. The route is a code constant, never supplied by a caller. */
  readonly readApi?: (route: string, query: Record<string, string>) => Promise<unknown>;
  readonly now: () => Date;
  /** Which front end is calling: recorded in the audit log next to every write. */
  readonly via: 'cli' | 'agent' | 'card';
}

/**
 * - `read` runs straight away.
 * - `change` writes. It must have a `preview`: an agent gets the preview back and a person confirms it before it runs
 *   (the MCP server's `confirm_capability`, the CLI's `--yes` prompt, a card's button).
 */
export type Effect = 'read' | 'change';

export interface CapabilityDef<I extends z.ZodObject = z.ZodObject, O = unknown> {
  /** `group.verb`. Becomes the CLI command `acme group verb` and the name agents call it by. */
  readonly name: string;
  /** First sentence is what an agent sees in a tool list: say what it answers, not how it works. */
  readonly description: string;
  readonly report?: { readonly title: string };
  readonly input: I;
  readonly effect: Effect;
  /** A role the caller must hold (`admin` holds every role). Checked before the input is even parsed. */
  readonly requiresRole?: string;
  /** For `change`: one plain sentence saying exactly what will happen, shown before anything is written. */
  readonly preview?: (ctx: CapabilityContext, input: z.output<I>) => Promise<string>;
  readonly handler: (ctx: CapabilityContext, input: z.output<I>) => Promise<O>;
  /** Optional plain-text rendering for the CLI and for agents that cannot draw a card. */
  readonly format?: (output: O) => string;
  /** CLI shape: take one string field as the command's argument (`acme orders refund ORD-10412`). */
  readonly cli?: { readonly positional?: keyof z.output<I> & string };
}

// Heterogeneous catalog entries. The registry validates input against each entry's own schema
// and passes only that entry's result to its formatter. Definitions retain their precise types.
export interface AnyCapability extends Omit<CapabilityDef, 'handler' | 'preview' | 'format'> {
  handler(ctx: CapabilityContext, input: Record<string, unknown>): Promise<unknown>;
  preview?(ctx: CapabilityContext, input: Record<string, unknown>): Promise<string>;
  format?(output: unknown): string;
}

const NAME = /^[a-z][a-zA-Z0-9]*\.[a-z][a-zA-Z0-9]*$/;

/** Checks a definition when the module loads, so a malformed capability never reaches a front end. */
export function defineCapability<I extends z.ZodObject, O>(def: CapabilityDef<I, O>): CapabilityDef<I, O> {
  if (!NAME.test(def.name)) {
    throw new Error(`Capability "${def.name}": the name must be group.verb, e.g. orders.refund.`);
  }
  if (def.effect === 'change' && !def.preview) {
    throw new Error(`Capability "${def.name}": a change needs a preview, so a person sees it before it runs.`);
  }
  if (def.cli?.positional && !(def.cli.positional in def.input.shape)) {
    throw new Error(`Capability "${def.name}": cli.positional "${def.cli.positional}" is not an input field.`);
  }
  return def;
}
