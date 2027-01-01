// Copied from sharepoint-mega-menu@95de470e src/components/SharePointMegaMenu/workspaceMenuDefaults.tsx
// (IWorkspaceMenuImageWithFallbackProps extracted to its own file per the
// one-interface-per-file convention).
export interface IWorkspaceMenuImageWithFallbackProps {
  alt: string;
  src: string;
  size: number;
  fallbackIcon?: string;
}