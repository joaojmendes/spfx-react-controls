// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import type { IGraphRequestBuilder } from './IGraphRequestBuilder';

/**
 * Minimal structural seam for the SPFx Graph client obtained from
 * `context.msGraphClientFactory.getClient('3')`, declaring only what the
 * people data hooks need. Keeps the hooks independent of the concrete
 * client packages and lets tests stub Graph responses without SPFx
 * internals.
 */
export interface IGraphRequestClient {
  /** Starts a request for a Graph path or absolute continuation URL. */
  api(path: string): IGraphRequestBuilder;
}
