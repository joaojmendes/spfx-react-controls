// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

/**
 * Field projections used by directory-style queries.
 *
 * `base` keeps per-page payloads small; `extended` adds the fields required
 * to render a full person card.
 */
export type IPersonProjection = 'base' | 'extended';
