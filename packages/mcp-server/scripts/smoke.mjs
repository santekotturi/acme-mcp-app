// Smoke test a running server, anywhere it's deployed:
//   node scripts/smoke.mjs https://mcp.acme.example <bearer-token>
//   node scripts/smoke.mjs http://127.0.0.1:3950            (AUTH_MODE=none)
// Checks health, sign-in, the tool list, the late_orders card, a Refund click, and a held change confirmed.
const [base, token] = process.argv.slice(2);
if (!base) throw new Error('Usage: node scripts/smoke.mjs <base-url> [bearer-token]');
let id = 0;
async function rpc(method, params, auth = true) {
  const res = await fetch(`${base}/mcp`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json, text/event-stream',
      'mcp-protocol-version': '2025-06-18',
      ...(auth && token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ jsonrpc: '2.0', id: ++id, method, params }),
  });
  return { status: res.status, body: res.headers.get('content-type')?.includes('json') ? await res.json() : await res.text() };
}
const check = (ok, label) => {
  console.log(`${ok ? '✓' : '✗'} ${label}`);
  if (!ok) process.exitCode = 1;
};

check((await fetch(`${base}/health`)).ok, 'GET /health');
if (token) check((await rpc('tools/list', {}, false)).status === 401, 'unsigned /mcp is refused');
const init = await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'smoke', version: '0' } });
check(init.body?.result?.serverInfo?.name === 'acme', 'initialize');
const tools = (await rpc('tools/list', {})).body?.result?.tools?.map((t) => t.name) ?? [];
check(['late_orders', 'order_refund', 'run_capability'].every((t) => tools.includes(t)), `tools/list (${tools.length} tools)`);
const ui = (await rpc('resources/read', { uri: 'ui://acme/app.html' })).body?.result?.contents?.[0];
check(ui?.text?.length > 10_000, `card HTML served (${Math.round((ui?.text?.length ?? 0) / 1024)} KB)`);
const late = (await rpc('tools/call', { name: 'late_orders', arguments: {} })).body?.result;
const view = late?._meta?.['acme/view'];
check(view?.data?.orders?.length > 0, `late_orders: "${late?.content?.[0]?.text?.split('\n')[1]}"`);
const target = view?.data?.orders?.find((o) => view.refundTokens[o.id]);
if (target) {
  const click = (await rpc('tools/call', { name: 'order_refund', arguments: { orderId: target.id, token: view.refundTokens[target.id] } })).body?.result;
  check(!click?.isError, `Refund click on ${target.id}`);
  const replay = (await rpc('tools/call', { name: 'order_refund', arguments: { orderId: target.id, token: view.refundTokens[target.id] } })).body?.result;
  check(replay?.isError === true, 'the same click again is refused');
  const next = view.data.orders.find((o) => o.id !== target.id);
  const held = (await rpc('tools/call', { name: 'run_capability', arguments: { name: 'orders.refund', input: { orderId: next.id } } })).body?.result;
  const cid = held?.structuredContent?.confirmationId;
  check(Boolean(cid), 'a change is held for confirmation');
  const done = (await rpc('tools/call', { name: 'confirm_capability', arguments: { confirmationId: cid } })).body?.result;
  check(!done?.isError, 'confirm_capability runs it');
} else {
  console.log('- no Refund buttons for this person (no support role): skipped the click checks');
}
