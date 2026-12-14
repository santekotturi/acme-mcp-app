import { App, applyDocumentTheme, applyHostStyleVariables, type McpUiHostContext } from '@modelcontextprotocol/ext-apps';
import { render } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { CARDS, type CardHost } from './cards/index.ts';
import './styles.css';
import { VIEW_META_KEY, type AcmeView } from './view.ts';

/**
 * The card runtime. The host loads this page once in a sandboxed iframe, then hands it each tool result. The page never
 * fetches data itself: it draws what arrives in `_meta`, and its buttons call tools on the same server through the host.
 */
const app = new App({ name: 'acme-cards', version: '0.1.0' });

function applyHost(ctx: McpUiHostContext | undefined): void {
  if (!ctx) return;
  if (ctx.theme) applyDocumentTheme(ctx.theme);
  if (ctx.styles?.variables) applyHostStyleVariables(ctx.styles.variables);
  const inset = ctx.safeAreaInsets;
  if (inset) {
    const s = document.documentElement.style;
    s.setProperty('--safe-top', `${inset.top}px`);
    s.setProperty('--safe-bottom', `${inset.bottom}px`);
  }
}

const textOf = (content: unknown): string => (Array.isArray(content) ? content.map((c: { text?: string }) => c.text ?? '').join('\n') : '');

const host: CardHost = {
  async callTool(name, args) {
    const r = await app.callServerTool({ name, arguments: args });
    if (r.isError) throw new Error(textOf(r.content) || 'Something went wrong.');
    return (r.structuredContent ?? {}) as Record<string, unknown>;
  },
  async ask(text) {
    await app.sendMessage({ role: 'user', content: [{ type: 'text', text }] });
  },
};

function Root() {
  const [view, setView] = useState<AcmeView | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    app.ontoolresult = (result) => {
      const next = (result._meta as Record<string, unknown> | undefined)?.[VIEW_META_KEY] as AcmeView | undefined;
      if (next) {
        setView(next);
        setError(null);
      } else if (result.isError) {
        setError(textOf(result.content));
      }
    };
    app.onhostcontextchanged = (ctx) => applyHost(ctx);

    if (window.parent === window) {
      // Opened directly (vite dev): draw demo data so you can design without a host.
      if (import.meta.env.DEV) void import('./demo.ts').then((m) => setView(m.demoView()));
      return;
    }
    app
      .connect()
      .then(() => applyHost(app.getHostContext()))
      .catch((err: unknown) => setError(String(err)));
  }, []);

  if (error) return <div class="empty">{error}</div>;
  if (!view) return <div class="empty">Loading…</div>;
  switch (view.kind) {
    case 'report':
      return <CARDS.report view={view} host={host} />;
    case 'late_orders':
      return <CARDS.late_orders view={view} host={host} />;
  }
}

render(<Root />, document.getElementById('root')!);
