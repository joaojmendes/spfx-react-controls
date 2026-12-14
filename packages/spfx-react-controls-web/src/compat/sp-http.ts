/**
 * Browser stand-in for `@microsoft/sp-http`.
 *
 * The real package statically imports `@msinternal/sp-secure-broker-lib`, an
 * internal Microsoft package that is not published to npm, so Vite cannot
 * resolve it outside a SharePoint page.
 *
 * The library only consumes the `SPHttpClient.configurations` presets — plain
 * header objects — so those are reproduced here. Any actual HTTP call still
 * goes through `context.spHttpClient`, which does not exist in the web app.
 */

export interface ISPHttpClientConfiguration {
  headers: Record<string, string>;
}

export const SPHttpClient = {
  configurations: {
    v1: {
      headers: {
        Accept: 'application/json;odata=verbose',
        'X-ClientService-ClientTag': 'SPFX',
      },
    },
    v2: {
      headers: {
        Accept: 'application/json;odata=minimalmetadata',
        'X-ClientService-ClientTag': 'SPFX',
      },
    },
    v3: {
      headers: {
        Accept: 'application/json;odata=nometadata',
        'X-ClientService-ClientTag': 'SPFX',
      },
    },
  },
} as const satisfies Record<string, Record<string, ISPHttpClientConfiguration>>;

export type SPHttpClientResponse = {
  ok: boolean;
  status: number;
  statusText: string;
  json: () => Promise<unknown>;
  text: () => Promise<string>;
};

export type ISPHttpClientOptions = {
  body?: string;
  headers?: Record<string, string>;
  webUrl?: string;
};

// The library barrel also pulls in Yammer/AAD token paths. The web app never
// exercises them (no SPFx context, no httpClient), so minimal stand-ins keep
// the browser bundle resolvable.
export interface IHttpClientConfiguration {
  headers: Record<string, string>;
}

export const HttpClient = {
  configurations: {
    v1: { headers: {} } satisfies IHttpClientConfiguration,
    v2: { headers: {} } satisfies IHttpClientConfiguration,
  },
};

export class DigestCache {
  public requestDigest = (): Promise<string> =>
    Promise.resolve('browser-shim-digest');

  public remove = (): void => {};
}
