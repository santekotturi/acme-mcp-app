import { CapabilityError, type AnyCapability } from '@acme/core';

// This starter's stateless JSON endpoint. Never send local CLI roles or a company service credential.
async function call(name: string, args: Record<string, unknown>) {
  const url = URL.parse(process.env.MCP_URL ?? '');
  const token = process.env.MCP_ACCESS_TOKEN;
  if (!url || url.href !== url.origin + '/mcp' || url.protocol !== 'https:' || !token) {
    throw new CapabilityError('unavailable', 'Set MCP_URL to https://your-host/mcp and inject your own MCP_ACCESS_TOKEN.');
  }
  const response = await fetch(url, {
    method: 'POST',
    redirect: 'error',
    signal: AbortSignal.timeout(15000),
    headers: {
      authorization: 'Bearer ' + token,
      'content-type': 'application/json',
      accept: 'application/json, text/event-stream',
      'mcp-protocol-version': '2025-06-18',
    },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }),
  });
  if (!response.ok)
    throw new CapabilityError('unavailable', 'Company server returned HTTP ' + response.status + '. Check sign-in and MCP_URL.');
  const body = (await response.json()) as {
    result?: {
      isError?: boolean;
      content?: { text?: string }[];
      structuredContent?: Record<string, unknown>;
      _meta?: Record<string, { data?: unknown }>;
    };
  };
  const r = body.result;
  if (!r || r.isError)
    throw new CapabilityError('unavailable', r?.content?.[0]?.text ?? 'Tool unavailable. Check your role and the deployed catalog.');
  return r;
}

export async function remoteIdentity() {
  return (await call('whoami', {})).content?.[0]?.text;
}

export async function remoteRead(cap: AnyCapability, input: Record<string, unknown>, json: boolean) {
  if (cap.effect !== 'read') throw new CapabilityError('forbidden', 'Use the signed-in MCP approval flow for changes.');
  const result = cap.report ? await call(cap.name.replace('.', '_'), input) : await call('run_capability', { name: cap.name, input });
  const output = cap.report ? result._meta?.['acme/view']?.data : result.structuredContent?.output;
  if (output === undefined) throw new CapabilityError('invalid_result', 'No data returned. Check the deployed version.');
  return !json && cap.format ? cap.format(output) : JSON.stringify(output, null, 2);
}
