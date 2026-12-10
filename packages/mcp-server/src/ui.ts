import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { registerAppResource, RESOURCE_MIME_TYPE } from '@modelcontextprotocol/ext-apps/server';
import type { McpServer } from '@modelcontextprotocol/server';
import type { Config } from './config.ts';

/** The one UI resource every card tool binds to. The HTML is built once (`pnpm build`) and served as-is: nothing is generated per request. */
export const APP_URI = 'ui://acme/app.html';

const MISSING = '<!doctype html><meta charset="utf-8"><p style="font-family:system-ui;padding:16px">The card UI is not built. Run <code>pnpm build</code>.</p>';

let html: Promise<string> | undefined;

/** Read once per process; a failed read is retried on the next request instead of pinning the fallback. */
export function appHtml(): Promise<string> {
  html ??= (async () => {
    try {
      const file = createRequire(import.meta.url).resolve('@acme/ui/app.html');
      return await readFile(file, 'utf8');
    } catch {
      html = undefined;
      return MISSING;
    }
  })();
  return html;
}

/**
 * Claude serves each remote connector's cards from its own sandbox origin, derived from the connector URL. Declaring it
 * lets the card keep a stable origin (needed for anything origin-bound, like OAuth popups or allow-listed APIs). Only a
 * public https URL gets one; it must match the exact URL people add as the connector.
 */
export function claudeUiDomain(connectorUrl: string): string {
  return `${createHash('sha256').update(connectorUrl).digest('hex').slice(0, 32)}.claudemcpcontent.com`;
}

export function registerAppUi(server: McpServer, config: Config, options: { html?: string } = {}): void {
  const connectorUrl = config.publicUrl ? `${config.publicUrl}/mcp` : undefined;
  const ui = {
    // Hosts sandbox the card with no network by default. List every origin it loads images or fonts from here.
    csp: { resourceDomains: [] as string[] },
    prefersBorder: false,
    ...(connectorUrl?.startsWith('https://') ? { domain: claudeUiDomain(connectorUrl) } : {}),
  };
  registerAppResource(server, 'Acme cards', APP_URI, { description: 'Acme card UI: late orders and more.', _meta: { ui } }, async (uri) => ({
    contents: [{ uri: uri.href, mimeType: RESOURCE_MIME_TYPE, text: options.html ?? (await appHtml()), _meta: { ui } }],
  }));
}
