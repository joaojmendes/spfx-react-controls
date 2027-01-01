// SM3 targeted parity tests for the privately ported Service Health pure
// modules (@spteck/m365-widgets src/widgets/M365ServiceHealthWidget/
// serviceHealthUtils.ts and settings.ts). They pin the endpoint resolution,
// issue filtering/ordering, status label mapping, error mapping and the
// settings resolve/clamp/serialize contract used by the migrated widget.

import { describe, expect, it } from 'vitest';
import { tokens } from '@fluentui/react-components';
import { en } from '../../../localization/defaults/en';
import {
  DEFAULT_M365_SERVICE_HEALTH_WIDGET_SETTINGS,
  type IM365ServiceHealthIssue,
} from './IM365ServiceHealthWidget';
import {
  formatServiceHealthDate,
  getFlattenedIssues,
  getIssueSummary,
  getSocketErrorMessage,
  getStatusColor,
  getStatusLabel,
  normalizeServiceHealthServerUrl,
  normalizeSocketPath,
  resolveServiceHealthSocketEndpoint,
} from './serviceHealthUtils';
import {
  isM365ServiceHealthWidgetConfigured,
  resolveM365ServiceHealthWidgetSettings,
  serializeM365ServiceHealthWidgetSettings,
} from './settings';

const strings = en.m365ServiceHealth;

const createIssue = (overrides: Partial<IM365ServiceHealthIssue>): IM365ServiceHealthIssue => ({
  id: 'issue',
  title: 'Issue',
  status: 'investigating',
  service: 'Microsoft Teams',
  classification: 'incident',
  isResolved: false,
  startDateTime: '2026-02-01T10:00:00Z',
  endDateTime: '',
  lastModifiedDateTime: '2026-02-01T10:00:00Z',
  impactDescription: '',
  origin: '',
  feature: '',
  featureGroup: '',
  details: [],
  posts: [],
  ...overrides,
});

describe('serviceHealthUtils endpoint resolution', () => {
  it('normalizes trailing slashes and socket path prefixes', () => {
    expect(normalizeServiceHealthServerUrl(' https://host/api/ ')).toBe('https://host/api');
    expect(normalizeSocketPath('socket')).toBe('/socket');
    expect(normalizeSocketPath('/socket')).toBe('/socket');
  });

  it('derives the socket path from the server URL pathname when present', () => {
    expect(resolveServiceHealthSocketEndpoint({
      ...DEFAULT_M365_SERVICE_HEALTH_WIDGET_SETTINGS,
      serverUrl: 'https://health.contoso.com/custompath/',
    })).toEqual({
      serverUrl: 'https://health.contoso.com',
      socketPath: '/custompath',
      endpointUrl: 'https://health.contoso.com/custompath',
    });
  });

  it('falls back to the configured socket path for origin-only URLs and invalid URLs', () => {
    expect(resolveServiceHealthSocketEndpoint({
      ...DEFAULT_M365_SERVICE_HEALTH_WIDGET_SETTINGS,
      serverUrl: 'https://health.contoso.com',
    }).socketPath).toBe('/api/servicehealthserver');

    expect(resolveServiceHealthSocketEndpoint({
      ...DEFAULT_M365_SERVICE_HEALTH_WIDGET_SETTINGS,
      serverUrl: 'not a url',
      socketPath: 'custom',
    })).toEqual({
      serverUrl: 'not a url',
      socketPath: '/custom',
      endpointUrl: 'not a url/custom',
    });
  });
});

describe('serviceHealthUtils issue handling', () => {
  it('filters resolved issues and sorts by most recent modification', () => {
    const older = createIssue({ id: 'old', lastModifiedDateTime: '2026-01-01T10:00:00Z' });
    const newer = createIssue({ id: 'new', lastModifiedDateTime: '2026-02-01T10:00:00Z' });
    const resolved = createIssue({ id: 'resolved', isResolved: true });
    const restored = createIssue({ id: 'restored', status: 'serviceRestored' });

    const active = getFlattenedIssues(
      [{ service: 'A', status: '', id: 'a', issues: [older, resolved] },
       { service: 'B', status: '', id: 'b', issues: [newer, restored] }],
      false,
    );
    expect(active.map((issue) => issue.id)).toEqual(['new', 'old']);

    // Resolved issue keeps its (newer) modification date, so it sorts first.
    const withResolved = getFlattenedIssues(
      [{ service: 'A', status: '', id: 'a', issues: [older, resolved] }],
      true,
    );
    expect(withResolved.map((issue) => issue.id)).toEqual(['resolved', 'old']);
  });

  it('maps the eleven source status keys and falls back for unknown statuses', () => {
    expect(getStatusLabel('serviceOperational', strings.statuses)).toBe('Operational');
    expect(getStatusLabel('investigating', strings.statuses)).toBe('Investigating');
    expect(getStatusLabel('restoringService', strings.statuses)).toBe('Restoring service');
    expect(getStatusLabel('verifyingService', strings.statuses)).toBe('Verifying');
    expect(getStatusLabel('serviceRestored', strings.statuses)).toBe('Restored');
    expect(getStatusLabel('postIncidentReviewPublished', strings.statuses)).toBe('Post-incident review');
    expect(getStatusLabel('serviceDegradation', strings.statuses)).toBe('Service degradation');
    expect(getStatusLabel('serviceInterruption', strings.statuses)).toBe('Service interruption');
    expect(getStatusLabel('extendedRecovery', strings.statuses)).toBe('Extended recovery');
    expect(getStatusLabel('falsePositive', strings.statuses)).toBe('False positive');
    expect(getStatusLabel('investigationSuspended', strings.statuses)).toBe('Investigation suspended');
    expect(getStatusLabel('brandNewStatus', strings.statuses)).toBe('brandNewStatus');
    expect(getStatusLabel('', strings.statuses)).toBe('Unknown');
  });

  it('colors statuses with the same Fluent tokens as the source mapping', () => {
    expect(getStatusColor('serviceInterruption')).toBe(tokens.colorPaletteRedForeground3);
    expect(getStatusColor('serviceDegradation')).toBe(tokens.colorPaletteMarigoldBackground3);
    expect(getStatusColor('investigating')).toBe(tokens.colorPaletteYellowForeground2);
    expect(getStatusColor('restoringService')).toBe(tokens.colorPaletteYellowForeground2);
    expect(getStatusColor('extendedRecovery')).toBe(tokens.colorPaletteYellowForeground2);
    expect(getStatusColor('serviceRestored')).toBe(tokens.colorPaletteGreenBackground3);
    expect(getStatusColor('serviceOperational')).toBe(tokens.colorPaletteGreenBackground3);
    expect(getStatusColor('mystery')).toBe(tokens.colorBrandBackground);
  });

  it('formats dates per locale and keeps invalid values verbatim', () => {
    expect(formatServiceHealthDate(undefined, 'en-US', 'n/a')).toBe('n/a');
    expect(formatServiceHealthDate('garbage', 'en-US', 'n/a')).toBe('garbage');
    expect(formatServiceHealthDate('2026-02-01T10:00:00Z', 'en-US', 'n/a')).toContain('2026');
  });

  it('extracts issue summary sections from the latest post markup', () => {
    const issue = createIssue({
      title: 'Teams delays',
      impactDescription: 'Fallback impact',
      posts: [
        {
          createdDateTime: '2026-02-01T09:00:00Z',
          postType: 'incident',
          description: {
            contentType: 'text',
            content: '<p>Current status: We are working on it.</p><p>User impact: Users may see delays.</p><p>Workaround: Retry later.</p>',
          },
        },
        {
          createdDateTime: '2026-02-02T09:00:00Z',
          postType: 'incident',
          description: {
            contentType: 'text',
            content: 'Current status: Mitigation deployed.<br/>User impact: Intermittent errors.<br/>Next update by: 16:00 UTC.<br/>Root cause: Capacity limits.',
          },
        },
      ],
    });

    const summary = getIssueSummary(issue, strings);
    expect(summary.problem).toBe('Intermittent errors.');
    expect(summary.currentStatus).toBe('Mitigation deployed.');
    expect(summary.workaround).toBe('Capacity limits.');
    expect(summary.nextUpdate).toBe('16:00 UTC.');
    expect(summary.latestUpdate).toContain('Mitigation deployed.');
  });

  it('falls back to status labels and the unavailable workaround notice', () => {
    const summary = getIssueSummary(
      createIssue({ status: 'investigating', impactDescription: 'Fallback impact' }),
      strings,
    );
    expect(summary.currentStatus).toBe('Investigating');
    expect(summary.workaround).toBe(strings.workaroundUnavailable);
    // The source uses ?? so a non-empty impactDescription wins over the title.
    expect(summary.problem).toBe('Fallback impact');
  });

  it('maps socket errors to localized messages', () => {
    expect(getSocketErrorMessage(new Error('boom'), strings)).toBe('boom');
    expect(getSocketErrorMessage('plain', strings)).toBe('plain');
    expect(getSocketErrorMessage({ message: 'object message' }, strings)).toBe('object message');
    // A present-but-empty message key falls back to the unknown-error string.
    expect(getSocketErrorMessage({ message: undefined }, strings)).toBe(strings.unknownServiceHealthError);
    // Objects without a message key fall through to the connection error.
    expect(getSocketErrorMessage({ other: 1 }, strings)).toBe(strings.socketConnectionError);
    expect(getSocketErrorMessage(undefined, strings)).toBe(strings.socketConnectionError);
  });
});

describe('Service Health settings contract', () => {
  it('applies defaults, clamps the visible issue count and filters service names', () => {
    const resolved = resolveM365ServiceHealthWidgetSettings({
      title: '',
      serverUrl: 42,
      maxIssues: '99',
      showResolvedIssues: 'yes',
      serviceNames: [' Microsoft Teams ', 7, ''],
    });

    expect(resolved.title).toBe(DEFAULT_M365_SERVICE_HEALTH_WIDGET_SETTINGS.title);
    expect(resolved.serverUrl).toBe('42');
    expect(resolved.maxIssues).toBe(20);
    expect(resolved.showResolvedIssues).toBe(true);
    expect(resolved.serviceNames).toEqual(['Microsoft Teams']);
  });

  it('clamps low and invalid counts to the source bounds', () => {
    expect(resolveM365ServiceHealthWidgetSettings({ maxIssues: 0 }).maxIssues).toBe(1);
    expect(resolveM365ServiceHealthWidgetSettings({ maxIssues: 'abc' }).maxIssues).toBe(
      DEFAULT_M365_SERVICE_HEALTH_WIDGET_SETTINGS.maxIssues,
    );
    expect(resolveM365ServiceHealthWidgetSettings(undefined).maxIssues).toBe(5);
  });

  it('detects configured state and serializes the full settings shape', () => {
    expect(isM365ServiceHealthWidgetConfigured(DEFAULT_M365_SERVICE_HEALTH_WIDGET_SETTINGS)).toBe(true);
    expect(isM365ServiceHealthWidgetConfigured({
      ...DEFAULT_M365_SERVICE_HEALTH_WIDGET_SETTINGS,
      serverUrl: '  ',
    })).toBe(false);

    expect(serializeM365ServiceHealthWidgetSettings(DEFAULT_M365_SERVICE_HEALTH_WIDGET_SETTINGS)).toEqual({
      title: 'M365 Service Health',
      serverUrl: 'https://m365servicehealth.spteckapps.com/api/servicehealthserver',
      socketPath: '/api/servicehealthserver',
      maxIssues: 5,
      showResolvedIssues: false,
      serviceNames: [],
    });
  });
});