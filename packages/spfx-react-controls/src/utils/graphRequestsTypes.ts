// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

/**
 * Minimal request seam over the SPFx Graph client (Graph v1.0), shared by
 * the organization-chart and company-directory data hooks.
 *
 * Pure module: no React. The hooks under `src/hooks/` build the real
 * seam from `context.msGraphClientFactory`
 * (`useGraphClient`); tests supply a recording stub. Keeping the interface
 * here (next to the pure query utilities that consume paths) avoids a
 * hooks → utils → hooks import cycle while leaving every `client.api` /
 * `.get` call inside the React layer, per the library architecture rules.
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