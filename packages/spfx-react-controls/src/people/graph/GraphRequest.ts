// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import type { BaseComponentContext } from '@microsoft/sp-component-base';

/**
 * Minimal request seam over the SPFx Graph client (Graph v1.0 via
 * `context.msGraphClientFactory.getClient('3')`).
 *
 * Tests swap in an in-memory stub; the production adapter below wraps the
 * real client. Keeping the seam narrow (GET only) bounds the surface the
 * A.3.1 provider needs and keeps later phases explicit.
 */
export interface IGraphGetRequest {
  /**
   * Executes a GET against Microsoft Graph v1.0.
   * @param path - Path relative to the v1.0 root, e.g. `users/{id}`,
   *   including any `$select`/`$expand` query.
   * @param headers - Optional request headers (e.g. `ConsistencyLevel`).
   */
  get(path: string, headers?: Record<string, string>): Promise<unknown>;
}

export interface IGraphRequestOptions {
  /** SPFx context supplying `msGraphClientFactory`. */
  context: BaseComponentContext;
  /** Optional seam override for tests/diagnostics; defaults to the real client. */
  graphRequest?: IGraphGetRequest;
}

/**
 * Production {@link IGraphGetRequest}: resolves a Graph client from the
 * SPFx context once and forwards path/header options.
 */
export class GraphHttpRequest implements IGraphGetRequest {
  private readonly context: BaseComponentContext;
  private clientPromise?: Promise<GraphClientLike>;

  constructor(options: IGraphRequestOptions) {
    this.context = options.context;
  }

  get(path: string, headers?: Record<string, string>): Promise<unknown> {
    return this.getClient().then((client) => {
      let request = client.api(path);
      if (headers) {
        for (const [name, value] of Object.entries(headers)) {
          request = request.header(name, value);
        }
      }
      return request.get();
    });
  }

  private getClient(): Promise<GraphClientLike> {
    if (!this.context?.msGraphClientFactory) {
      return Promise.reject(new Error('SPFx context without msGraphClientFactory is required.'));
    }
    if (!this.clientPromise) {
      this.clientPromise = this.context.msGraphClientFactory
        .getClient('3')
        .then((client) => client as unknown as GraphClientLike)
        .catch((cause: unknown) => {
          this.clientPromise = undefined; // allow a later retry after transient failures
          throw cause;
        });
    }
    return this.clientPromise;
  }
}

/** Structural subset of the Graph JS SDK client used by this layer. */
export interface GraphClientLike {
  api(path: string): GraphRequestBuilderLike;
}

export interface GraphRequestBuilderLike {
  select(fields: string): GraphRequestBuilderLike;
  expand(expansion: string): GraphRequestBuilderLike;
  header(name: string, value: string): GraphRequestBuilderLike;
  get(): Promise<unknown>;
}

/**
 * Resolves the active {@link IGraphGetRequest}: honors an explicit
 * `graphRequest` override, otherwise builds one from `context`.
 */
export function resolveGraphRequest(options: IGraphRequestOptions): IGraphGetRequest {
  return options.graphRequest ?? new GraphHttpRequest(options);
}