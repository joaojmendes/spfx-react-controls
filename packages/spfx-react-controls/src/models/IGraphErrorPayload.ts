// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

/**
 * Structural subset of the Graph JS SDK error payload — parsed defensively
 * because the exact shape varies across client versions and proxies.
 */
export interface IGraphErrorPayload {
  readonly status?: number;
  readonly statusCode?: number;
  readonly code?: string;
  readonly message?: string;
  readonly body?: { readonly error?: { readonly code?: string; readonly message?: string } };
}