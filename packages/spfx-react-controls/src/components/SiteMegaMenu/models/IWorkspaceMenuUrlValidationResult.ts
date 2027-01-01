import type { WorkspaceMenuUrlValidationCode } from './WorkspaceMenuUrlValidationCode';

export interface IWorkspaceMenuUrlValidationResult {
  isValid: boolean;
  normalizedValue?: string;
  code?: WorkspaceMenuUrlValidationCode;
}
