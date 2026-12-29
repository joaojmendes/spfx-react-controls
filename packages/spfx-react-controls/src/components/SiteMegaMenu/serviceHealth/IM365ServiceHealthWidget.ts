import type { Theme } from '@fluentui/react-components';

// Private M365 Service Health widget models for the SiteMegaMenu workspace
// menu. Ported from @spteck/m365-widgets
// src/widgets/M365ServiceHealthWidget/IM365ServiceHealthWidget.ts.
// Migration adaptations (approved): the IWidgetBaseProps contract (with
// IApplicationContext) was removed together with the Application Customizer
// applicationContext. The widget locale is supplied through the optional
// `locale` prop and falls back to navigator.language, preserving the source
// resolution order (page culture -> browser language).

export interface IM365ServiceHealthWidgetSettings {
  title: string;
  serverUrl: string;
  socketPath: string;
  maxIssues: number;
  showResolvedIssues: boolean;
  serviceNames: string[];
}

export interface IM365ServiceHealthIssuePostDescription {
  contentType: string;
  content: string;
}

export interface IM365ServiceHealthIssuePost {
  createdDateTime: string;
  postType: string;
  description: IM365ServiceHealthIssuePostDescription;
}

export interface IM365ServiceHealthIssue {
  startDateTime: string;
  endDateTime: string;
  lastModifiedDateTime: string;
  title: string;
  id: string;
  impactDescription: string;
  classification: string;
  origin: string;
  status: string;
  service: string;
  feature: string;
  featureGroup: string;
  isResolved: boolean;
  details: unknown[];
  posts: IM365ServiceHealthIssuePost[];
}

export interface IM365HealthService {
  service: string;
  status: string;
  id: string;
  issues?: IM365ServiceHealthIssue[];
}

export interface IM365ServiceIssuesCount {
  serviceName: string;
  classification: string;
  issuesCount: number;
}

export interface IM365ServiceHealthSocketResult {
  data: IM365HealthService[];
  serviceIssuesCount: IM365ServiceIssuesCount[];
  error?: Error | string | { message?: string };
}

/** Action types the source widget could publish through onActionReady. */
export type M365ServiceHealthWidgetActionType = 'refresh' | 'properties';

export type M365ServiceHealthWidgetActionHandler = () => void;

export interface IM365ServiceHealthWidgetProps {
  settings?: Record<string, unknown>;
  onSettingsChange?: (settings: Record<string, unknown>) => void;
  onActionReady?: (
    type: M365ServiceHealthWidgetActionType,
    handler: M365ServiceHealthWidgetActionHandler,
  ) => void;
  theme: Theme;
  /** BCP-47 locale used to format dates; falls back to navigator.language. */
  locale?: string;
  showSummary?: boolean;
  height?: number;
}

export interface IM365ServiceHealthWidgetPropertiesPaneProps {
  isOpen: boolean;
  settings: IM365ServiceHealthWidgetSettings;
  onSave: (settings: IM365ServiceHealthWidgetSettings) => void;
  onClose: () => void;
  theme: Theme;
}

export const DEFAULT_M365_SERVICE_HEALTH_WIDGET_SETTINGS: IM365ServiceHealthWidgetSettings = {
  title: 'M365 Service Health',
  serverUrl: 'https://m365servicehealth.spteckapps.com/api/servicehealthserver',
  socketPath: '/api/servicehealthserver',
  maxIssues: 5,
  showResolvedIssues: false,
  serviceNames: [],
};