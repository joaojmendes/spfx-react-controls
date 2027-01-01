// Extracted from the inline interfaces of the narrow useEntraGroups port
// (legacy @spteck/m365-hooks src/hooks/useEntraGroups.ts) so every interface
// lives in its own file, per the library convention. Shape unchanged.
import type { IGraphGroup } from './IGraphGroup';

export interface IGraphGroupsResponse {
  value?: IGraphGroup[];
}