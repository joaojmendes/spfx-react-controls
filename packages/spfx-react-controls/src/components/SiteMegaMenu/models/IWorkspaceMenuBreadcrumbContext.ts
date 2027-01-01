import type { IWorkspaceMenuBreadcrumbEntry } from './IWorkspaceMenuBreadcrumbEntry';

export interface IWorkspaceMenuBreadcrumbContext {
  homeUrl: string;
  homeLabel: string;
  currentHref: string;
  entries: readonly IWorkspaceMenuBreadcrumbEntry[];
}
