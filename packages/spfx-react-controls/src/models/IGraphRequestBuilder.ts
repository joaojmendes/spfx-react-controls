// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

/**
 * Fluent request-builder subset of the SPFx Graph client (the `api()`
 * result), declaring only the verbs the organization-chart data hook uses.
 * Structural on purpose so consumers never import the Graph client packages
 * directly and unit tests can stub requests without SPFx internals; the
 * SPFx v3 client satisfies this shape by construction.
 */
export interface IGraphRequestBuilder {
  /** `$select` clause (string or field array). */
  select(fields: string | string[]): IGraphRequestBuilder;
  /** `$top` query option. */
  top(count: number): IGraphRequestBuilder;
  /** `$count=true` query option (requires eventual consistency). */
  count(enabled: boolean): IGraphRequestBuilder;
  /** `$orderby` clause (the SPFx client maps this to the Graph query option). */
  orderby(clause: string): IGraphRequestBuilder;
  /** `$filter` clause (OData filter expression). */
  filter(clause: string): IGraphRequestBuilder;
  /** `$search` query (requires eventual consistency). */
  search(query: string): IGraphRequestBuilder;
  /** Adds a request header (e.g. `ConsistencyLevel: eventual`). */
  header(name: string, value: string): IGraphRequestBuilder;
  /** Executes the request and resolves the parsed Graph payload. */
  get(): Promise<unknown>;
}