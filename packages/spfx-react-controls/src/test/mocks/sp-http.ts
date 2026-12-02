/**
 * Test-only stub for `@microsoft/sp-http`.
 *
 * The real package pulls in `@msinternal/sp-secure-broker-lib`, an internal
 * Microsoft package that is not resolvable from a public npm install, so unit
 * tests alias this module via vitest's `test.alias` configuration.
 *
 * Only the surface used by the library is stubbed: `SPHttpClient` with its
 * `configurations` presets and the `ISPHttpClientOptions` shape.
 */

/** Minimal stand-in for the SPFx HTTP client configuration presets. */
export const SPHttpClient = {
  configurations: {
    v1: { headers: { Accept: 'application/json;odata=verbose' } },
    v2: { headers: { Accept: 'application/json;odata=minimalmetadata' } },
  },
} as const;

/** Minimal stand-in for an SPFx HTTP response. */
export interface ISPHttpClientResponse {
  ok: boolean;
  status: number;
  statusText: string;
  json: () => Promise<unknown>;
}

/** Minimal stand-in for the SPFx HTTP client type. */
export interface ISPHttpClient {
  get: (
    url: string,
    configuration: unknown,
    options?: unknown,
  ) => Promise<ISPHttpClientResponse>;
  post: (
    url: string,
    configuration: unknown,
    options?: unknown,
  ) => Promise<ISPHttpClientResponse>;
}
