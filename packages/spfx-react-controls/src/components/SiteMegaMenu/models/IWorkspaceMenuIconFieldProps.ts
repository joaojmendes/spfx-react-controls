// Copied from sharepoint-mega-menu@95de470e src/models/IWorkspaceMenuFieldModels.ts
// (IWorkspaceMenuIconFieldProps only; the other interfaces in that file
// describe components deferred to later SM1B phases).
export interface IWorkspaceMenuIconFieldProps {
  value?: string;
  onChange: (icon: string) => void;
}