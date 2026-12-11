// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

/**
 * Structural subset of the Graph JS SDK client used by the people data
 * hooks. Declared with the contracts because it describes the transport
 * the pure path builders target; the hook that acquires the client is
 * typed with `MSGraphClientV3` and structurally satisfies this shape.
 */
export interface IGraphClientLike {
  api(path: string): {
    header(name: string, value: string): unknown;
    get(): Promise<unknown>;
  };
}
