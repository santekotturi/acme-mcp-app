// Read-only. This script calls only discovery, whoami and search_capabilities.
// Pass MCP_ACCESS_TOKEN through a secret manager, never through the command line.
import { readFileSync } from 'node:fs';
const { slug } = JSON.parse(readFileSync(new URL('../../core/src/company/settings.json', import.meta.url)));
const url = URL.parse(process.argv[2]);
const local = url && ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname);
if (
  !url ||
  !['/', '/mcp'].includes(url.pathname) ||
  url.search ||
  url.hash ||
  url.username ||
  url.password ||
  (url.protocol !== 'https:' && !(local && url.protocol === 'http:')) ||
  process.argv.length !== 3
) {
  console.error('Usage: pnpm smoke https://your-host/mcp (HTTP only on loopback)');
  process.exit(1);
}
const base = url.origin;
const token = process.env.MCP_ACCESS_TOKEN;
let id = 0;
function check(ok, label) {
  if (!ok) throw new Error(label);
  console.log('✓ ' + label);
}
const request = (path, options) => fetch(base + path, { ...options, redirect: 'error', signal: AbortSignal.timeout(10000) });
const rpc = (method, params, auth = true) =>
  request('/mcp', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json, text/event-stream',
      'mcp-protocol-version': '2025-06-18',
      ...(auth && token ? { authorization: 'Bearer ' + token } : {}),
    },
    body: JSON.stringify({ jsonrpc: '2.0', id: ++id, method, params }),
  });
async function call(method, params) {
  const res = await rpc(method, params);
  const result = res.ok && (await res.json()).result;
  check(result && !result.isError, params.name ?? method);
  return result;
}
try {
  check((await request('/health')).ok, 'Health endpoint');
  const unsigned = await rpc('tools/list', {}, false);
  if (!local || token || unsigned.status === 401) {
    check(unsigned.status === 401, 'Unsigned calls rejected');
    if (unsigned.headers.get('www-authenticate')?.includes('resource_metadata=')) {
      const metadata = await (await request('/.well-known/oauth-protected-resource')).json();
      check(metadata.resource === base + '/mcp' && metadata.authorization_servers?.length, 'OAuth resource and issuer advertised');
    } else if (!token) throw new Error('Expected OAuth discovery or MCP_ACCESS_TOKEN for token mode');
    if (!token) {
      console.log('Public checks only. Sign in and ask for whoami, or rerun with MCP_ACCESS_TOKEN injected.');
      process.exit(0);
    }
  }
  const init = await call('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'smoke', version: '1' } });
  check(init.serverInfo.name === slug, 'Expected company server');
  const { tools } = await call('tools/list', {});
  check(
    ['whoami', 'search_capabilities', 'run_capability'].every((n) => tools.some((t) => t.name === n)),
    'Core tools present',
  );
  const ui = await call('resources/read', { uri: 'ui://acme/app.html' });
  check(ui.contents?.[0]?.text?.length > 10000, 'Card HTML served');
  await call('tools/call', { name: 'whoami', arguments: {} });
  const search = await call('tools/call', { name: 'search_capabilities', arguments: { query: '' } });
  check(search.structuredContent?.capabilities?.length, 'This user can discover at least one capability');
} catch (err) {
  console.error('Smoke check failed: ' + (err instanceof TypeError ? 'Check host, TLS and reachability.' : err.message));
  process.exitCode = 1;
}
