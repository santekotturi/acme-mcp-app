import { company } from '@acme/core';
import { registerAppResource, RESOURCE_MIME_TYPE } from '@modelcontextprotocol/ext-apps/server';
import type { McpServer } from '@modelcontextprotocol/server';
import { hex, sha256 } from './crypto.ts';

/** The one UI resource every card tool binds to. The HTML is built once (`pnpm build`) and served as-is: nothing is generated per request. */
export const APP_URI = 'ui://acme/app.html';

/**
 * Claude serves each remote connector's cards from its own sandbox origin, derived from the connector URL. Declaring it
 * gives the card a stable origin (needed for anything origin-bound, like OAuth popups or allow-listed APIs). Only a public
 * https URL gets one, and it must match the exact URL people add as the connector.
 */
export async function claudeUiDomain(connectorUrl: string): Promise<string> {
  return `${hex(await sha256(connectorUrl)).slice(0, 32)}.claudemcpcontent.com`;
}

export interface AppUi {
  /** The built card HTML. Each runtime entry imports it from `@acme/ui/app-html`, so no platform needs a file system. */
  readonly html: string;
  readonly domain?: string;
}

export function registerAppUi(server: McpServer, appUi: AppUi): void {
  const ui = {
    // Hosts sandbox the card with no network by default. List every origin it loads images or fonts from here.
    csp: { resourceDomains: [] as string[] },
    prefersBorder: false,
    ...(appUi.domain ? { domain: appUi.domain } : {}),
  };
  registerAppResource(server, company.name + ' cards', APP_URI, { description: company.name + ' interactive reports and cards.', _meta: { ui } }, async (uri) => ({
    contents: [{ uri: uri.href, mimeType: RESOURCE_MIME_TYPE, text: appUi.html, _meta: { ui } }],
  }));
}
