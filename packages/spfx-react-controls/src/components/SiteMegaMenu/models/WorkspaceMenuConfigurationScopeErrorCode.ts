// SM5-R scope validation error codes (internal). Produced when the local
// scope identity cannot be resolved into a safe storage file name; the
// control renders a localized message and never issues storage requests.
export type WorkspaceMenuConfigurationScopeErrorCode =
  | 'configuration-id-missing'
  | 'configuration-id-invalid'
  | 'component-id-unavailable';