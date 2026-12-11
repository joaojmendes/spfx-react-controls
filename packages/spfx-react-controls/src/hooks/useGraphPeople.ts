// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import { useCallback, useMemo, useRef } from 'react';
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import { useSPFxContext } from '../spfx/useSPFxContext';
import {
  PeopleServiceErrorCode,
  createPeopleServiceError,
} from '../people/PeopleServiceError';
import { createGraphPeopleSource } from '../utils/graph/graphPeople';
import type { IGraphGetRequest, IGraphPeopleSource } from '../utils/graph/graphPeople';
import type { GraphCloudName } from '../utils/graph/graphNextLink';

/**
 * Structural subset of the Graph JS SDK client used by the people data
 * layer. Kept in the hook because it describes the production transport
 * seam (`msGraphClientFactory`), which only exists in the React layer.
 */
interface GraphClientLike {
  api(path: string): GraphRequestBuilderLike;
}

interface GraphRequestBuilderLike {
  select(fields: string): GraphRequestBuilderLike;
  expand(expansion: string): GraphRequestBuilderLike;
  header(name: string, value: string): GraphRequestBuilderLike;
  get(): Promise<unknown>;
}

/** Options for {@link useGraphPeople}. Every field is optional. */
export interface IUseGraphPeopleOptions {
  /**
   * Seam override for tests/diagnostics. Supplying this alone is enough —
   * no SPFx context (and no `msGraphClientFactory`) is required.
   */
  graphRequest?: IGraphGetRequest;
  /**
   * The Graph cloud the source targets. Restricts continuation-token
   * origin validation to that cloud's host. Defaults to `public`;
   * sovereign clouds must be configured explicitly.
   */
  cloud?: GraphCloudName;
}

/**
 * Automatic (Graph-backed) people data source for the OrganizationChart
 * and CompanyDirectory controls.
 *
 * Follows the library's existing SPFx hook conventions (see `useGraphAPI`
 * and `usePeoplePickerData`): resolves the SPFx context via
 * `useSPFxContext()` (`SPFxControlsProvider` or a hosting control), and
 * builds the production Graph transport lazily from
 * `context.msGraphClientFactory.getClient('3')`. The Graph client
 * acquisition promise is cached across calls and cleared on failure, so a
 * transient client-acquisition failure is retried on the next call.
 *
 * The returned object implements every mandatory member of
 * `IOrganizationDataProvider` and `IPeopleDirectoryProvider` — pass it as
 * the control's `dataProvider` for automatic mode. The React-free Query
 * construction, filtering, sorting, pagination and continuation-token
 * security live in the pure utilities under `src/utils/graph/`
 * ({@link createGraphPeopleSource}); this hook only wires the transport.
 *
 * Error behavior: when the hook cannot resolve a transport (no context
 * and no `graphRequest` override), every operation rejects with a typed
 * `PeopleServiceError` of code `context-unavailable` — the hook itself
 * never throws during render.
 *
 * @example
 * ```tsx
 * const directory = useGraphPeople();
 * return <CompanyDirectory dataProvider={directory} />;
 * ```
 */
export function useGraphPeople(options: IUseGraphPeopleOptions = {}): IGraphPeopleSource {
  const context = useSPFxContext();
  const graphRequestOverride = options.graphRequest;
  const cloud = options.cloud;

  // Cached Graph client promise, keyed to the context that produced it;
  // cleared on acquisition failure so a later call can retry.
  const clientRef = useRef<{
    context: BaseComponentContext;
    promise: Promise<GraphClientLike>;
  } | undefined>(undefined);

  /**
   * Resolves the active {@link IGraphGetRequest} at call time: honors the
   * explicit `graphRequest` override, otherwise builds the real client
   * adapter from the current context. Throws a typed `contextUnavailable`
   * error when neither is available — callers invoke this inside the
   * request seam, so it surfaces as a rejected operation promise rather
   * than a render-time throw.
   */
  const resolveGraphRequest = useCallback((): IGraphGetRequest => {
    if (graphRequestOverride) {
      return graphRequestOverride;
    }
    if (!context) {
      throw createPeopleServiceError(
        PeopleServiceErrorCode.contextUnavailable,
        'useGraphPeople requires an SPFx context (SPFxControlsProvider) or a custom graphRequest.',
      );
    }

    // Recreate the cached promise when the context instance changes.
    if (!clientRef.current || clientRef.current.context !== context) {
      if (!context.msGraphClientFactory) {
        throw createPeopleServiceError(
          PeopleServiceErrorCode.contextUnavailable,
          'SPFx context without msGraphClientFactory is required for Graph people data.',
          { retryable: false },
        );
      }
      const promise = context.msGraphClientFactory
        .getClient('3')
        .then((client) => client as unknown as GraphClientLike)
        .catch((cause: unknown) => {
          clientRef.current = undefined; // allow a later retry after transient failures
          throw cause;
        });
      clientRef.current = { context, promise };
    }
    const clientPromise = clientRef.current.promise;

    return {
      get(path: string, headers?: Record<string, string>): Promise<unknown> {
        return clientPromise.then((client) => {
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
  }, [context, graphRequestOverride]);

  // The lazy seam defers transport resolution to the first operation.
  return useMemo(
    () =>
      createGraphPeopleSource({
        graphRequest: {
          get: async (path: string, headers?: Record<string, string>) =>
            resolveGraphRequest().get(path, headers),
        },
        cloud,
      }),
    [resolveGraphRequest, cloud],
  );
}