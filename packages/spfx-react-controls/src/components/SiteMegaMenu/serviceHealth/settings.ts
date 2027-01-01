import {
  DEFAULT_M365_SERVICE_HEALTH_WIDGET_SETTINGS,
  type IM365ServiceHealthWidgetSettings,
} from './IM365ServiceHealthWidget';

const MIN_VISIBLE_ISSUES = 1;
const MAX_VISIBLE_ISSUES = 20;

function resolveServiceNames(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return DEFAULT_M365_SERVICE_HEALTH_WIDGET_SETTINGS.serviceNames;
  }

  return value
    .filter((serviceName): serviceName is string => typeof serviceName === 'string')
    .map((serviceName) => serviceName.trim())
    .filter(Boolean);
}

function clampIssueCount(value: unknown): number {
  const numericValue = Number(value);

  if (!Number.isFinite(numericValue)) {
    return DEFAULT_M365_SERVICE_HEALTH_WIDGET_SETTINGS.maxIssues;
  }

  return Math.min(MAX_VISIBLE_ISSUES, Math.max(MIN_VISIBLE_ISSUES, Math.round(numericValue)));
}

export function resolveM365ServiceHealthWidgetSettings(
  raw: Record<string, unknown> | undefined
): IM365ServiceHealthWidgetSettings {
  const settings = {
    ...DEFAULT_M365_SERVICE_HEALTH_WIDGET_SETTINGS,
    ...(raw as Partial<IM365ServiceHealthWidgetSettings> | undefined),
  };

  return {
    title: String(settings.title || DEFAULT_M365_SERVICE_HEALTH_WIDGET_SETTINGS.title),
    serverUrl: String(settings.serverUrl || DEFAULT_M365_SERVICE_HEALTH_WIDGET_SETTINGS.serverUrl),
    socketPath: String(settings.socketPath || DEFAULT_M365_SERVICE_HEALTH_WIDGET_SETTINGS.socketPath),
    maxIssues: clampIssueCount(settings.maxIssues),
    showResolvedIssues: Boolean(settings.showResolvedIssues),
    serviceNames: resolveServiceNames(settings.serviceNames),
  };
}

export function isM365ServiceHealthWidgetConfigured(settings: IM365ServiceHealthWidgetSettings): boolean {
  return Boolean(settings.serverUrl.trim() && settings.socketPath.trim());
}

export function serializeM365ServiceHealthWidgetSettings(
  settings: IM365ServiceHealthWidgetSettings
): Record<string, unknown> {
  return {
    title: settings.title,
    serverUrl: settings.serverUrl,
    socketPath: settings.socketPath,
    maxIssues: settings.maxIssues,
    showResolvedIssues: settings.showResolvedIssues,
    serviceNames: settings.serviceNames,
  };
}
