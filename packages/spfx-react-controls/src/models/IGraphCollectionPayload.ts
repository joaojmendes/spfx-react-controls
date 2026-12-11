// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

/** Shape of a Graph paged collection response (validated before mapping). */
export interface IGraphCollectionPayload {
  value?: unknown[];
  '@odata.nextLink'?: string;
  '@odata.count'?: number;
}
