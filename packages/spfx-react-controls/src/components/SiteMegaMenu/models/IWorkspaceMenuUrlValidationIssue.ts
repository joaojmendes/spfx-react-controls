import type { WorkspaceMenuUrlKind } from './WorkspaceMenuUrlKind';
import type { WorkspaceMenuUrlValidationCode } from './WorkspaceMenuUrlValidationCode';

export interface IWorkspaceMenuUrlValidationIssue {
  kind: WorkspaceMenuUrlKind;
  path: string;
  value: string;
  code: WorkspaceMenuUrlValidationCode;
}
