import { z } from 'zod';
import type { AnyCapability, CapabilityContext } from './define.ts';

export type CapabilityErrorCode = 'not_found' | 'forbidden' | 'invalid_input' | 'invalid_result' | 'unavailable' | 'not_found_target';

export class CapabilityError extends Error {
  constructor(
    readonly code: CapabilityErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'CapabilityError';
  }
}

export type InvokeResult =
  | { readonly status: 'ok'; readonly name: string; readonly output: unknown; readonly text: string | null }
  | { readonly status: 'needs_confirmation'; readonly name: string; readonly input: unknown; readonly preview: string };

export interface CapabilitySummary {
  readonly name: string;
  readonly description: string;
  readonly effect: AnyCapability['effect'];
  readonly requiresRole: string | null;
  readonly inputSchema: unknown;
}

export const hasRole = (roles: readonly string[], role: string | undefined): boolean =>
  role === undefined || roles.includes('admin') || roles.includes(role);

/**
 * One list of business operations, used by every front end. The CLI generates its commands from it and the MCP server
 * exposes it to agents (`search_capabilities`, `run_capability`, `confirm_capability`), so adding a capability once adds it
 * everywhere, with the same checks.
 */
export function createRegistry(capabilities: readonly AnyCapability[]) {
  const byName = new Map<string, AnyCapability>();
  for (const cap of capabilities) {
    if (byName.has(cap.name)) throw new Error(`Capability "${cap.name}" is registered twice.`);
    byName.set(cap.name, cap);
  }

  const summarize = (cap: AnyCapability): CapabilitySummary => ({
    name: cap.name,
    description: cap.description,
    effect: cap.effect,
    requiresRole: cap.requiresRole ?? null,
    inputSchema: z.toJSONSchema(cap.input, { io: 'input' }),
  });

  return {
    list: (): AnyCapability[] => [...byName.values()],
    get: (name: string): AnyCapability | undefined => byName.get(name),

    /** Word match over names and descriptions, for agents looking for the right operation. Only what the caller may run. */
    search(query: string, roles: readonly string[]): CapabilitySummary[] {
      const words = query.toLowerCase().split(/\W+/).filter(Boolean);
      return [...byName.values()]
        .filter((cap) => hasRole(roles, cap.requiresRole))
        .map((cap) => {
          const hay = `${cap.name} ${cap.description}`.toLowerCase();
          return { cap, score: words.length === 0 ? 1 : words.filter((w) => hay.includes(w)).length };
        })
        .filter((r) => r.score > 0)
        .sort((a, b) => b.score - a.score)
        .map((r) => summarize(r.cap));
    },

    /**
     * Runs a capability through the same gates for every caller, in this order: it exists, the caller holds its role,
     * the input parses, and a `change` is confirmed. An unconfirmed change returns its preview and writes nothing.
     */
    async invoke(ctx: CapabilityContext, name: string, rawInput: unknown, opts: { confirmed?: boolean } = {}): Promise<InvokeResult> {
      const cap = byName.get(name);
      if (!cap) throw new CapabilityError('not_found', `No capability named "${name}". Search for one first.`);
      if (!hasRole(ctx.principal.roles, cap.requiresRole)) {
        throw new CapabilityError('forbidden', `${name} needs the "${cap.requiresRole}" role, which ${ctx.principal.email} does not have.`);
      }
      const parsed = cap.input.safeParse(rawInput ?? {});
      if (!parsed.success) {
        throw new CapabilityError('invalid_input', `${name}: ${z.prettifyError(parsed.error)}`);
      }
      if (cap.effect === 'change' && !opts.confirmed) {
        const preview = await cap.preview!(ctx, parsed.data);
        return { status: 'needs_confirmation', name, input: parsed.data, preview };
      }
      const output = await cap.handler(ctx, parsed.data);
      return { status: 'ok', name, output, text: cap.format ? cap.format(output) : null };
    },
  };
}

export type Registry = ReturnType<typeof createRegistry>;
