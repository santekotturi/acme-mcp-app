import { AppBridge, PostMessageTransport } from '@modelcontextprotocol/ext-apps/app-bridge';

/**
 * A minimal MCP Apps host, for working on cards without Claude: it loads the built card in a sandboxed iframe (the same
 * sandbox flags real hosts use), sends it a real tool result from your local server, and runs its button clicks.
 * The panel on the right shows the split that makes cards cheap: what the model reads vs what the card gets.
 *
 *   ?tool=late_orders&args={"warehouse":"Reno"}&theme=dark&width=390
 */
const params = new URLSearchParams(location.search);
const theme: 'dark' | 'light' = params.get('theme') === 'dark' ? 'dark' : 'light';
const width = Number(params.get('width') ?? 720);
const catalog: { company: string; cards: { tool: string; title: string }[] } = await (await fetch('/api/cards')).json();
document.getElementById('company')!.textContent = catalog.company + ' · Local preview';
const tool =
  params.get('tool') ??
  (params.has('args') ? 'late_orders' : (catalog.cards.find((c) => c.tool === 'sales_regions')?.tool ?? 'late_orders'));
const picker = document.getElementById('cards') as HTMLSelectElement;
for (const card of catalog.cards) picker.add(new Option(card.title, card.tool, false, card.tool === tool));
picker.onchange = () => {
  params.delete('args');
  params.set('tool', picker.value);
  location.search = params.toString();
};
function cycle(id: string, label: string, key: string, value: string) {
  const button = document.getElementById(id)!;
  button.textContent = label;
  button.onclick = () => {
    params.set(key, value);
    location.search = params.toString();
  };
}
cycle('mode', theme === 'dark' ? 'Light' : 'Dark', 'theme', theme === 'dark' ? 'light' : 'dark');
cycle('width', width === 390 ? 'Desktop' : 'Phone', 'width', width === 390 ? '720' : '390');
const args = JSON.parse(params.get('args') ?? '{}') as Record<string, unknown>;
document.documentElement.dataset.theme = theme;
const examples = [
  ['CEO · Regions', 'Which region led Q3 sales?', 'regions'],
  ['CEO · Growth', 'How much did the West grow YoY?', 'growth'],
  ['Sales ops · Cities', 'Which cities drove growth in the West?', 'cities'],
  ['Mix views', 'Show West growth with the city table.', 'growth', 'table'],
] as const;
const options = document.getElementById('examples')!;
const current = examples.find(([, , focus, include]) => focus === (args.focus ?? 'regions') && include === args.include);
if (tool === 'sales_regions') {
  options.hidden = false;
  for (const example of examples) {
    const [name, , focus, include] = example;
    const button = document.createElement('button');
    button.textContent = name;
    button.setAttribute('aria-pressed', String(current === example));
    button.onclick = () => {
      params.set('tool', tool);
      params.set('args', JSON.stringify({focus, include}));
      location.search = params.toString();
    };
    options.append(button);
  }
}
document.getElementById('ask')!.textContent = tool === 'sales_regions' && current ? current[1] : `${tool} ${JSON.stringify(args)}`;

type Result = {
  content?: { type: string; text?: string }[];
  _meta?: Record<string, unknown>;
  structuredContent?: unknown;
  isError?: boolean;
};

async function call(name: string, a: Record<string, unknown>): Promise<Result> {
  const res = await fetch('/api/call', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name, arguments: a }),
  });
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
  const rawMeta = JSON.stringify(r._meta ?? {});
  const meta = JSON.stringify(r._meta ?? {}, (key, value) => (key === 'refundTokens' ? '[redacted]' : value));
  // Roughly 3.5 characters per token for English and JSON.
  const tokens = (s: string): number => Math.round(s.length / 3.5);
  document.getElementById('model')!.textContent = `≈ ${tokens(modelText + structured)} tokens\n\n${modelText}\n\n${structured}`;
  document.getElementById('card')!.textContent =
    `≈ ${tokens(rawMeta)} tokens the model never sees\n\n${meta.slice(0, 1200)}${meta.length > 1200 ? '…' : ''}`;
}

const frame = document.getElementById('view') as HTMLIFrameElement;
frame.style.width = `${width}px`;
frame.setAttribute('sandbox', 'allow-scripts allow-forms');

function hostContext(displayMode: 'inline' | 'fullscreen') {
  return {
    theme, displayMode,
    availableDisplayModes: ['inline', 'fullscreen'] as ('inline' | 'fullscreen')[],
    platform: 'web' as const,
    containerDimensions: { maxHeight: 4000, width },
  };
}
const bridge = new AppBridge(
  null,
  { name: 'Acme preview host', version: '0.1.0' },
  { openLinks: {}, serverTools: {}, message: { text: {} }, logging: {} },
  { hostContext: hostContext('inline') },
);
bridge.onrequestdisplaymode = async ({ mode }) => {
  const next = mode === 'fullscreen' ? 'fullscreen' : 'inline';
  document.body.classList.toggle('expanded', next === 'fullscreen');
  bridge.setHostContext(hostContext(next));
  return { mode: next };
};
bridge.oncalltool = async (p) => {
  log(`card called ${p.name}`);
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
  const summary = (r.structuredContent as { summary?: unknown } | undefined)?.summary;
  if (typeof summary === 'string') document.getElementById('answer')!.textContent = summary;
  await bridge.sendToolResult(r as never);
};

frame.srcdoc = await (await fetch('/api/app.html')).text();
await bridge.connect(new PostMessageTransport(frame.contentWindow!, frame.contentWindow!));
