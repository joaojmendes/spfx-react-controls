// Service health status label strings for the private M365 Service Health
// widget used by the SiteMegaMenu workspace menu.
// Ported from @spteck/m365-widgets
// localization/ILibraryStrings.ts (IWidgetM365ServiceHealthStatusStrings).

export interface IM365ServiceHealthStatusStrings {
  operational: string;
  investigating: string;
  restoringService: string;
  verifying: string;
  restored: string;
  postIncidentReview: string;
  serviceDegradation: string;
  serviceInterruption: string;
  extendedRecovery: string;
  falsePositive: string;
  investigationSuspended: string;
  unknown: string;
}