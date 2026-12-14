import type { CapabilityContext } from '../define.ts';
import { CapabilityError } from '../registry.ts';

/** The company API must check the subject's access to each requested resource. */
export function readCompanyApi(ctx: CapabilityContext, path: string, query: Record<string, string>): Promise<unknown> {
  if (!ctx.readApi) throw new CapabilityError('unavailable', 'This tool needs an authenticated company API connection.');
  return ctx.readApi(path, query);
}
