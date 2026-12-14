import { CapabilityError, type CapabilityContext, type Principal } from '@acme/core';

export interface CompanyApi {
  readonly origin: string;
  readonly token: string;
}

export function bindCompanyApi(api: CompanyApi, principal: Principal): NonNullable<CapabilityContext['readApi']> {
  return async (route, query) => {
    // Keep credentials on the single configured origin, including on redirects.
    if (!/^\/[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*$/.test(route)) {
      throw new CapabilityError('invalid_input', 'Use a fixed API route such as /v1/pipeline. Put filters in the query.');
    }
    const url = new URL(route, api.origin);
    url.search = new URLSearchParams(query).toString();
    try {
      const response = await fetch(url, {
        redirect: 'error',
        signal: AbortSignal.timeout(8000),
        headers: {
          authorization: 'Bearer ' + api.token,
          'x-mcp-subject': encodeURIComponent(principal.id),
          accept: 'application/json',
        },
      });
      if (response.status === 403) throw new CapabilityError('forbidden', 'The company service denied access to this report.');
      if (!response.ok || !response.body) throw new Error();
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let body = '',
        bytes = 0;
      for (;;) {
        const part = await reader.read();
        if (part.done) break;
        bytes += part.value.byteLength;
        if (bytes > 1_000_000) {
          await reader.cancel();
          throw new Error();
        }
        body += decoder.decode(part.value, { stream: true });
      }
      return JSON.parse(body + decoder.decode()) as unknown;
    } catch (err) {
      if (err instanceof CapabilityError) throw err;
      throw new CapabilityError('unavailable', 'Company API request failed. Check connectivity, authorization and the JSON response.');
    }
  };
}
