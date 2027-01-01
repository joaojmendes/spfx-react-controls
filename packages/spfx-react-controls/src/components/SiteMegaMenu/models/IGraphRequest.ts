// Extracted from the inline interfaces of the narrow useEntraGroups port
// (legacy @spteck/m365-hooks src/hooks/useEntraGroups.ts) so every interface
// lives in its own file, per the library convention. Shape unchanged.
export interface IGraphRequest {
  filter: (filter: string) => IGraphRequest;
  select: (properties: string) => IGraphRequest;
  top: (maxResults: number) => IGraphRequest;
  get: () => Promise<unknown>;
  post: (body: object) => Promise<unknown>;
}