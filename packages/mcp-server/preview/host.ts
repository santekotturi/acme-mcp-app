import { AppBridge, PostMessageTransport } from '@modelcontextprotocol/ext-apps/app-bridge';

/**
 * A minimal MCP Apps host, for working on cards without Claude: it loads the built card in a sandboxed iframe (the same
 * sandbox flags real hosts use), sends it a real tool result from your local server, and runs its button clicks.
 * The panel on the right shows the split that makes cards cheap: what the model reads vs what the card gets.
 *
 *   ?tool=late_orders&args={"warehouse":"Reno"}&theme=dark&width=390
 */
const params = new URLSearchParams(location.search);
const theme = params.get('theme') === 'dark' ? 'dark' : 'light';
const width = Number(params.get('width') ?? 720);
const tool = params.get('tool') ?? 'late_orders';
const args = JSON.parse(params.get('args') ?? '{}') as Record<string, unknown>;
document.documentElement.dataset.theme = theme;
document.getElementById('ask')!.textContent = `${tool} ${JSON.stringify(args)}`;

type Result = { content?: { type: string; text?: string }[]; _meta?: Record<string, unknown>; structuredContent?: unknown; isError?: boolean };

async function call(name: string, a: Record<string, unknown>): Promise<Result> {
  const res = await fetch('/api/call', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name, arguments: a }) });
  return (await res.json()) as Result;
}

const log = (text: string): void => {
  const pre = document.createElement('pre');
  pre.textContent = text;
  document.getElementById('log')!.prepend(pre);
};

function showSplit(r: Result): void {
  const modelText = (r.content ?? []).map((c) => c.text ?? '').join('\n');
  const structured = r.structuredContent ? JSON.stringify(r.structuredContent) : '';
  const meta = JSON.stringify(r._meta ?? {});
  // Roughly 3.5 characters per token for English and JSON.
  const tokens = (s: string): number => Math.round(s.length / 3.5);
  document.getElementById('model')!.textContent = `≈ ${tokens(modelText + structured)} tokens\n\n${modelText}\n\n${structured}`;
  document.getElementById('card')!.textContent = `≈ ${tokens(meta)} tokens the model never sees\n\n${meta.slice(0, 1200)}${meta.length > 1200 ? '…' : ''}`;
}

const frame = document.getElementById('view') as HTMLIFrameElement;
frame.style.width = `${width}px`;
frame.setAttribute('sandbox', 'allow-scripts allow-forms');

const bridge = new AppBridge(
  null,
  { name: 'Acme preview host', version: '0.1.0' },
  { openLinks: {}, serverTools: {}, message: { text: {} }, logging: {} },
  { hostContext: { theme, displayMode: 'inline', availableDisplayModes: ['inline'], platform: 'web', containerDimensions: { maxHeight: 4000, width } } },
);
bridge.oncalltool = async (p) => {
  log(`card called ${p.name} ${JSON.stringify(p.arguments ?? {}).slice(0, 80)}`);
  const r = await call(p.name, p.arguments ?? {});
  log(`→ ${(r.content ?? []).map((c) => c.text).join(' ')}`);
  return r as never;
};
bridge.onmessage = async (p) => {
  log(`card asked the model: "${(p.content ?? []).map((c) => ('text' in c ? c.text : '')).join(' ')}"`);
  return {};
};
bridge.onsizechange = ({ height }) => {
  if (typeof height === 'number') frame.style.height = `${height}px`;
};
bridge.oninitialized = async () => {
  await bridge.sendToolInput({ arguments: args });
  const r = await call(tool, args);
  showSplit(r);
  await bridge.sendToolResult(r as never);
};

frame.srcdoc = await (await fetch('/api/app.html')).text();
await bridge.connect(new PostMessageTransport(frame.contentWindow!, frame.contentWindow!));
