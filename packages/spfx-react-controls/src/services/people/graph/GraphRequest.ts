// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import type { BaseComponentContext } from '@microsoft/sp-component-base';
import {
  PeopleServiceErrorCode,
  createPeopleServiceError,
} from '../../../people/PeopleServiceError';
import type { GraphCloudName } from './graphNextLink';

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
  /**
   * SPFx context supplying `msGraphClientFactory`. Required when no
   * `graphRequest` override is supplied (the real adapter needs it).
   */
  context?: BaseComponentContext;
  /**
   * Seam override for tests/diagnostics. Supplying this alone is enough —
   * no SPFx context required.
   */
  graphRequest?: IGraphGetRequest;
  /**
   * The Graph cloud the provider targets. Restricts continuation-token
   * origin validation to that cloud's host. Defaults to `public`;
   * sovereign clouds must be configured explicitly.
   */
  graphCloud?: GraphCloudName;
}

/**
 * Builds the production {@link IGraphGetRequest}: resolves a Graph client
 * from the SPFx context once (promise cached in the closure, cleared on
 * acquisition failure so a later call can retry) and forwards path/header
 * options.
 *
 * The real adapter always requires an SPFx context.
 */
export function createGraphHttpRequest(context: BaseComponentContext): IGraphGetRequest {
  let clientPromise: Promise<GraphClientLike> | undefined;

  const getClient = (): Promise<GraphClientLike> => {
    if (!context?.msGraphClientFactory) {
      return Promise.reject(new Error('SPFx context without msGraphClientFactory is required.'));
    }
    if (!clientPromise) {
      clientPromise = context.msGraphClientFactory
        .getClient('3')
        .then((client) => client as unknown as GraphClientLike)
        .catch((cause: unknown) => {
          clientPromise = undefined; // allow a later retry after transient failures
          throw cause;
        });
    }
    return clientPromise;
  };

  return {
    get(path: string, headers?: Record<string, string>): Promise<unknown> {
      return getClient().then((client) => {
        let request = client.api(path);
        if (headers) {
          for (const [name, value] of Object.entries(headers)) {
            request = request.header(name, value);
          }
        }
        return request.get();
      });
    },
  };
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
 * `graphRequest` override, otherwise builds the real client adapter from
 * `context`. Throws a typed `contextUnavailable` error when neither is set.
 */
export function resolveGraphRequest(options: IGraphRequestOptions): IGraphGetRequest {
  if (options?.graphRequest) {
    return options.graphRequest;
  }
  if (!options?.context) {
    throw createPeopleServiceError(
      PeopleServiceErrorCode.contextUnavailable,
      'resolveGraphRequest requires an SPFx context or a custom graphRequest.',
    );
  }
  return createGraphHttpRequest(options.context);
}