import React from 'react';
import { tokens, Badge, Button } from '@fluentui/react-components';
import {
  Emoji24Regular,
  ArrowSync24Regular,
  Bug24Regular,
  Database24Regular,
  Megaphone24Regular,
  GlobeClock24Regular,
  ArrowDownload24Regular,
  ChevronRight24Regular,
} from '@fluentui/react-icons';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { Stack, TypographyControl } from '@spteck/spfx-react-controls';

/* ─── Hook card data ─── */
const HOOK_CARDS = [
  {
    title: 'useFluentEmoji',
    path: '/hooks/use-fluent-emoji',
    icon: <Emoji24Regular style={{ fontSize: 28 }} />,
    color: tokens.colorPaletteGoldBorderActive,
    description:
      'Resolves a Teams/Graph reaction type to a Fluent emoji image URL. Supports Color, 3D, Flat, and HighContrast styles plus skin-tone variants.',
    badges: ['No provider required', 'getEmoji', 'hasEmoji'],
  },
  {
    title: 'usePolling',
    path: '/hooks/use-polling',
    icon: <ArrowSync24Regular style={{ fontSize: 28 }} />,
    color: tokens.colorPaletteRoyalBlueBorderActive,
    description:
      'Runs a callback at a configurable interval with manual start/stop control. Auto-cleans the interval on unmount.',
    badges: ['startPolling', 'stopPolling', 'isPolling'],
  },
  {
    title: 'useLogging',
    path: '/hooks/use-logging',
    icon: <Bug24Regular style={{ fontSize: 28 }} />,
    color: tokens.colorPaletteDarkOrangeBorderActive,
    description:
      'Structured logging hook backed by SPFx\'s native Log API, with severity helpers and component-name tagging.',
    badges: ['info', 'warn', 'error', 'verbose'],
  },
  {
    title: 'useIndexedDBCache',
    path: '/hooks/use-indexeddb',
    icon: <Database24Regular style={{ fontSize: 28 }} />,
    color: tokens.colorPaletteSteelBorderActive,
    description:
      'Browser-storage-backed caching hook for offline-first patterns. Async get, set with TTL, remove, and clear.',
    badges: ['getCachedData', 'setCachedData', 'clearCache'],
  },
  {
    title: 'useAppToast',
    path: '/hooks/use-app-toast',
    icon: <Megaphone24Regular style={{ fontSize: 28 }} />,
    color: tokens.colorPalettePurpleBorderActive,
    description:
      'Consolidated toast hook with success, error, warning and info variants. Supports action buttons, programmatic dismiss, and rich content in titles and bodies.',
    badges: ['showSuccessToast', 'showErrorToast', 'dismissToast', 'ToasterProvider'],
  },
  {
    title: 'useTimeZoneHelper',
    path: '/hooks/use-timezone-helper',
    icon: <GlobeClock24Regular style={{ fontSize: 28 }} />,
    color: tokens.colorPaletteTealBorderActive,
    description:
      'Unified timezone conversion and locale-aware date formatting. DST-safe conversions via date-fns-tz, relative/absolute formatting in 80+ locales via date-fns.',
    badges: ['formatInTimeZone', 'convertToUserTimeZone', 'getFormatRelative', 'formatDate'],
  },
  {
    title: 'useExportData',
    path: '/hooks/use-export-data',
    icon: <ArrowDownload24Regular style={{ fontSize: 28 }} />,
    color: tokens.colorPaletteGreenBorderActive,
    description:
      'Export datasets to Excel (.xlsx), CSV, or JSON with a built-in Fluent progress dialog. Supports static arrays and async paginated fetchers for large API-backed datasets.',
    badges: ['exportToExcel', 'exportToCSV', 'exportToJSON', 'ProgressDialog', 'async fetcher'],
  },
];

/* ─── Page ─── */
export const HooksShowcase: React.FC = () => {
  const navigate = useNavigate();

  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="Hooks"
        description="Custom React hooks for emoji resolution, IndexedDB caching, interval polling, and structured logging. Each hook has a dedicated page with a live demo and full code sample."
        badge="7 hooks"
      />

      <Stack direction="vertical" gap="m">
        {HOOK_CARDS.map((hook) => (
          <div
            key={hook.title}
            role="button"
            tabIndex={0}
            onClick={() => navigate(hook.path)}
            onKeyDown={(e) => e.key === 'Enter' && navigate(hook.path)}
            style={{ cursor: 'pointer' }}
          >
          <Stack
            direction="horizontal"
            gap="l"
            alignItems="center"
            style={{
              padding: '20px 24px',
              borderRadius: tokens.borderRadiusMedium,
              background: tokens.colorNeutralBackground2,
              border: `1px solid ${tokens.colorNeutralStroke2}`,
            }}
          >
            {/* Icon */}
            <Stack
              alignItems="center"
              style={{
                width: 56,
                height: 56,
                borderRadius: tokens.borderRadiusMedium,
                background: tokens.colorNeutralBackground4,
                flexShrink: 0,
                color: hook.color,
                display: 'flex',
                justifyContent: 'center',
              }}
            >
              {hook.icon}
            </Stack>

            {/* Text */}
            <Stack direction="vertical" gap="xs" style={{ flex: 1, minWidth: 0 }}>
              <TypographyControl fontSize="l" fontWeight="semibold">
                {hook.title}
              </TypographyControl>
              <TypographyControl fontSize="s" color={tokens.colorNeutralForeground3}>
                {hook.description}
              </TypographyControl>
              <Stack direction="horizontal" gap="xs" wrap style={{ marginTop: 4 }}>
                {hook.badges.map((b) => (
                  <Badge key={b} appearance="outline" color="brand" size="small">
                    {b}
                  </Badge>
                ))}
              </Stack>
            </Stack>

            {/* CTA */}
            <Button
              appearance="subtle"
              icon={<ChevronRight24Regular />}
              iconPosition="after"
              style={{ flexShrink: 0 }}
              onClick={(e) => {
                e.stopPropagation();
                navigate(hook.path);
              }}
            >
              View
            </Button>
          </Stack>
          </div>
        ))}
      </Stack>
    </Stack>
  );
};
