// Extracted from the inline interfaces of the narrow useEntraGroups port
// (legacy @spteck/m365-hooks src/hooks/useEntraGroups.ts) so every interface
// lives in its own file, per the library convention. Shape unchanged.
import type { IGraphRequest } from './IGraphRequest';

export interface IGraphClient {
  api: (path: string) => IGraphRequest;
}