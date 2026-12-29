import type { IM365ServiceHealthStatusStrings } from './IM365ServiceHealthStatusStrings';

// String contract for the private M365 Service Health widget used by the
// SiteMegaMenu workspace menu.
// Ported from @spteck/m365-widgets
// localization/ILibraryStrings.ts (IWidgetM365ServiceHealthStrings).
// Key names and meanings are preserved exactly; translations for all 46
// locales were copied from the m365-widgets locale bundles.

export interface IM365ServiceHealthStrings {
  propertyTitle: string;
  propertyDescription: string;
  widgetTitle: string;
  socketServerEndpoint: string;
  socketServerEndpointPlaceholder: string;
  socketPathFallback: string;
  socketPathFallbackPlaceholder: string;
  monitoredServices: string;
  monitoredServicesHint: string;
  servicesSearchPlaceholder: string;
  noServicesFound: string;
  visibleAlerts: string;
  showResolvedIssues: string;
  configureMessage: string;
  connectingToServiceHealth: string;
  tryAgain: string;
  configureServerUrl: string;
  waitingForLiveData: string;
  liveMonitoring: string;
  connecting: string;
  services: string;
  incidents: string;
  advisories: string;
  noActiveIssuesTitle: string;
  noActiveIssuesDescription: string;
  currentAlerts: string;
  issueFallback: string;
  showDetails: string;
  hideDetails: string;
  showDetailsFor: string;
  hideDetailsFor: string;
  realProblem: string;
  solutionOrWorkaround: string;
  problemStatus: string;
  lastMicrosoftUpdate: string;
  lastModified: string;
  nextUpdate: string;
  notAvailable: string;
  workaroundUnavailable: string;
  unknownServiceHealthError: string;
  socketConnectionError: string;
  /**
   * Additive key: the source read this from the shared widgets common
   * namespace (widgets.common.configure), which has no target equivalent.
   * Translations were copied from the m365-widgets common bundles.
   */
  configure: string;
  statuses: IM365ServiceHealthStatusStrings;
}