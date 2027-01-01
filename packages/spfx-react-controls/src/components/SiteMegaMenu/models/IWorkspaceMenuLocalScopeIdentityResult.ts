// SM5-R local-scope identity validation result (internal). `valid` carries
// the resolved component/configuration identities and the storage file name;
// `error` carries the reason the local identity could not be resolved into a
// safe storage file name (missing/invalid configurationId or an unavailable
// manifest component ID).
import type { WorkspaceMenuConfigurationScopeErrorCode } from './WorkspaceMenuConfigurationScopeErrorCode';

export type IWorkspaceMenuLocalScopeIdentityResult =
  | { valid: true; componentId: string; configurationId: string; fileName: string }
  | { valid: false; error: WorkspaceMenuConfigurationScopeErrorCode };