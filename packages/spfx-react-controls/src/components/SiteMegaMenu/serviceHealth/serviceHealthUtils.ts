import { tokens } from '@fluentui/react-components';
import type {
  IM365HealthService,
  IM365ServiceHealthIssue,
  IM365ServiceHealthIssuePost,
  IM365ServiceHealthWidgetSettings,
} from './IM365ServiceHealthWidget';
import type { IM365ServiceHealthStatusStrings } from '../../../models/IM365ServiceHealthStatusStrings';
import type { IM365ServiceHealthStrings } from '../../../models/IM365ServiceHealthStrings';

export interface IM365ServiceHealthIssueSummary {
  problem: string;
  currentStatus: string;
  workaround: string;
  latestUpdate: string;
  nextUpdate: string | undefined;
  rootCause: string | undefined;
}

export interface IM365ServiceHealthSocketEndpoint {
  serverUrl: string;
  socketPath: string;
  endpointUrl: string;
}

const SECTION_LABELS = {
  currentStatus: /Current status:\s*([\s\S]*?)(?=\n[A-Z][A-Za-z ]+:|$)/i,
  userImpact: /User impact:\s*([\s\S]*?)(?=\n[A-Z][A-Za-z ]+:|$)/i,
  rootCause: /Root cause:\s*([\s\S]*?)(?=\n[A-Z][A-Za-z ]+:|$)/i,
  nextUpdate: /Next update by:\s*([\s\S]*?)(?=\n[A-Z][A-Za-z ]+:|$)/i,
  workaround: /(?:Workaround|Recommended action|What you can do):\s*([\s\S]*?)(?=\n[A-Z][A-Za-z ]+:|$)/i,
};

export function normalizeServiceHealthServerUrl(serverUrl: string): string {
  return serverUrl.trim().replace(/\/+$/, '');
}

export function normalizeSocketPath(socketPath: string): string {
  const trimmedPath = socketPath.trim();
  return trimmedPath.startsWith('/') ? trimmedPath : `/${trimmedPath}`;
}

export function resolveServiceHealthSocketEndpoint(
  settings: IM365ServiceHealthWidgetSettings
): IM365ServiceHealthSocketEndpoint {
  const normalizedServerUrl = normalizeServiceHealthServerUrl(settings.serverUrl);
  const fallbackSocketPath = normalizeSocketPath(settings.socketPath);

  try {
    const parsedUrl = new URL(normalizedServerUrl);
    const socketPath = parsedUrl.pathname && parsedUrl.pathname !== '/' ? parsedUrl.pathname : fallbackSocketPath;

    return {
      serverUrl: parsedUrl.origin,
      socketPath,
      endpointUrl: `${parsedUrl.origin}${socketPath}`,
    };
  } catch {
    return {
      serverUrl: normalizedServerUrl,
      socketPath: fallbackSocketPath,
      endpointUrl: `${normalizedServerUrl}${fallbackSocketPath}`,
    };
  }
}

export function getIssueDateValue(issue: IM365ServiceHealthIssue): number {
  const value = issue.lastModifiedDateTime || issue.startDateTime;
  const time = Date.parse(value);
  return Number.isNaN(time) ? 0 : time;
}

export function getFlattenedIssues(
  services: IM365HealthService[],
  includeResolved: boolean
): IM365ServiceHealthIssue[] {
  return services
    .flatMap((service) => service.issues ?? [])
    .filter((issue) => includeResolved || (!issue.isResolved && issue.status !== 'serviceRestored' && !issue.endDateTime))
    .sort((left, right) => getIssueDateValue(right) - getIssueDateValue(left));
}

export function getLatestIssuePost(issue: IM365ServiceHealthIssue): IM365ServiceHealthIssuePost | undefined {
  return [...(issue.posts ?? [])].sort(
    (left, right) => Date.parse(right.createdDateTime) - Date.parse(left.createdDateTime)
  )[0];
}

export function formatServiceHealthDate(
  value: string | undefined,
  locale: string,
  notAvailable: string
): string {
  if (!value) {
    return notAvailable;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export function getStatusLabel(
  status: string,
  strings: IM365ServiceHealthStatusStrings
): string {
  const key = status.toLowerCase();
  const labels: Record<string, string> = {
    serviceoperational: strings.operational,
    investigating: strings.investigating,
    restoringservice: strings.restoringService,
    verifyingservice: strings.verifying,
    servicerestored: strings.restored,
    postincidentreviewpublished: strings.postIncidentReview,
    servicedegradation: strings.serviceDegradation,
    serviceinterruption: strings.serviceInterruption,
    extendedrecovery: strings.extendedRecovery,
    falsepositive: strings.falsePositive,
    investigationsuspended: strings.investigationSuspended,
  };

  return labels[key] ?? (status || strings.unknown);
}

export function getStatusColor(status: string): string {
  const key = status.toLowerCase();

  if (key.includes('interrupt')) {
    return tokens.colorPaletteRedForeground3;
  }

  if (key.includes('degradation')) {
    return tokens.colorPaletteMarigoldBackground3;
  }

  if (key.includes('investigating') || key.includes('restoring') || key.includes('extended')) {
    return tokens.colorPaletteYellowForeground2;
  }

  if (key.includes('restored') || key.includes('operational')) {
    return tokens.colorPaletteGreenBackground3;
  }

  return tokens.colorBrandBackground;
}

function stripMarkup(value: string): string {
  return value
    .replace(/<br\s*\/?\s*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\r/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

function matchSection(content: string, pattern: RegExp): string | undefined {
  const match = content.match(pattern)?.[1]?.trim();
  return match || undefined;
}

export function getIssueSummary(
  issue: IM365ServiceHealthIssue,
  strings: IM365ServiceHealthStrings
): IM365ServiceHealthIssueSummary {
  const latestPost = getLatestIssuePost(issue);
  const latestContent = stripMarkup(latestPost?.description.content ?? '');
  const userImpact = matchSection(latestContent, SECTION_LABELS.userImpact);
  const currentStatus = matchSection(latestContent, SECTION_LABELS.currentStatus);
  const workaround = matchSection(latestContent, SECTION_LABELS.workaround);
  const rootCause = matchSection(latestContent, SECTION_LABELS.rootCause);
  const nextUpdate = matchSection(latestContent, SECTION_LABELS.nextUpdate);

  return {
    problem: userImpact ?? issue.impactDescription ?? issue.title,
    currentStatus: currentStatus ?? getStatusLabel(issue.status, strings.statuses),
    workaround: workaround ?? rootCause ?? strings.workaroundUnavailable,
    latestUpdate: latestContent || issue.impactDescription || issue.title,
    nextUpdate,
    rootCause,
  };
}

export function getSocketErrorMessage(
  error: unknown,
  strings: IM365ServiceHealthStrings
): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === 'string') {
    return error;
  }

  if (error && typeof error === 'object' && 'message' in error) {
    return String((error as { message?: unknown }).message ?? strings.unknownServiceHealthError);
  }

  return strings.socketConnectionError;
}
