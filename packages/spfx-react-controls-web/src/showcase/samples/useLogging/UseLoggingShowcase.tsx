import React, { useState } from 'react';
import { tokens, Button, Badge } from '@fluentui/react-components';
import {
  Info24Regular,
  Warning24Regular,
  ErrorCircle24Regular,
  Checkmark24Regular,
  Delete24Regular,
} from '@fluentui/react-icons';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { ControlProps } from '../../components/ControlProps';
import { Stack, TypographyControl, useLogging } from '@spteck/spfx-react-controls';
import { useLoggingCode } from '../../data/hooksShowcaseCodeSamples';
import { useLoggingReturn, logLevelValues, errorTypeValues } from '../../data/hooksApiData';

/* ─── Types ─── */
type Level = 'info' | 'warn' | 'error' | 'verbose';

interface LogEntry {
  level: Level;
  msg: string;
  extra?: string;
  color: string;
  icon: React.ReactNode;
}

/* ─── Demo ─── */
const LoggingDemo: React.FC = () => {
  const { warn, error, info, verbose } = useLogging();
  const [entries, setEntries] = useState<LogEntry[]>([]);

  const push = (entry: LogEntry, fn: () => void) => {
    fn();
    setEntries((prev) => [entry, ...prev].slice(0, 10));
  };

  const ACTIONS: Array<{ label: Level; color: string; icon: React.ReactNode; msg: string; extra?: string; fn: () => void }> = [
    {
      label: 'info',
      color: tokens.colorPaletteRoyalBlueForeground2,
      icon: <Info24Regular style={{ fontSize: 16 }} />,
      msg: 'User action triggered',
      extra: '{ ts: Date.now() }',
      fn: () =>
        push(
          { level: 'info', msg: 'User action triggered', extra: '{ ts: Date.now() }', color: tokens.colorPaletteRoyalBlueForeground2, icon: <Info24Regular style={{ fontSize: 14 }} /> },
          () => info('User action triggered', { ts: Date.now() }),
        ),
    },
    {
      label: 'warn',
      color: tokens.colorPaletteMarigoldForeground2,
      icon: <Warning24Regular style={{ fontSize: 16 }} />,
      msg: 'Response took 1.5s',
      extra: '{ ms: 1500 }',
      fn: () =>
        push(
          { level: 'warn', msg: 'Response took 1.5s', extra: '{ ms: 1500 }', color: tokens.colorPaletteMarigoldForeground2, icon: <Warning24Regular style={{ fontSize: 14 }} /> },
          () => warn('Response took 1.5s', { ms: 1500 }),
        ),
    },
    {
      label: 'error',
      color: tokens.colorPaletteRedForeground2,
      icon: <ErrorCircle24Regular style={{ fontSize: 16 }} />,
      msg: 'Request failed',
      extra: 'new Error("Network timeout")',
      fn: () =>
        push(
          { level: 'error', msg: 'Request failed', extra: 'Network timeout', color: tokens.colorPaletteRedForeground2, icon: <ErrorCircle24Regular style={{ fontSize: 14 }} /> },
          () => error('Request failed', new Error('Network timeout')),
        ),
    },
    {
      label: 'verbose',
      color: tokens.colorNeutralForeground3,
      icon: <Checkmark24Regular style={{ fontSize: 16 }} />,
      msg: 'Debug trace emitted',
      extra: '{ payload: 42 }',
      fn: () =>
        push(
          { level: 'verbose', msg: 'Debug trace emitted', extra: '{ payload: 42 }', color: tokens.colorNeutralForeground3, icon: <Checkmark24Regular style={{ fontSize: 14 }} /> },
          () => verbose('Debug trace', { payload: 42 }),
        ),
    },
  ];

  return (
    <Stack direction="vertical" gap="l">
      {/* Action buttons */}
      <Stack direction="vertical" gap="s">
        <TypographyControl fontSize="xs" fontWeight="semibold" color={tokens.colorNeutralForeground3}>
          EMIT LOG ENTRY
        </TypographyControl>
        <Stack direction="horizontal" gap="s" wrap>
          {ACTIONS.map((a) => (
            <Button
              key={a.label}
              size="medium"
              appearance="outline"
              onClick={a.fn}
              icon={<span style={{ color: a.color, display: 'flex' }}>{a.icon}</span>}
              style={{ borderColor: a.color, color: a.color }}
            >
              {a.label}()
            </Button>
          ))}
          <Button
            size="medium"
            appearance="subtle"
            icon={<Delete24Regular />}
            onClick={() => setEntries([])}
          >
            Clear
          </Button>
        </Stack>
      </Stack>

      {/* Log output */}
      <Stack direction="vertical" gap="s">
        <Stack direction="horizontal" gap="s" alignItems="center">
          <TypographyControl fontSize="xs" fontWeight="semibold" color={tokens.colorNeutralForeground3}>
            OUTPUT
          </TypographyControl>
          {entries.length > 0 && (
            <Badge appearance="filled" color="informative" size="small">{entries.length}</Badge>
          )}
        </Stack>
        <Stack
          direction="vertical"
          gap="xs"
          style={{
            minHeight: 140,
            padding: 14,
            borderRadius: tokens.borderRadiusMedium,
            background: tokens.colorNeutralBackground4,
            fontFamily: '"Cascadia Code", Consolas, monospace',
          }}
        >
          {entries.length === 0 ? (
            <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground4}>
              Click a button above to emit a log entry...
            </TypographyControl>
          ) : (
            entries.map((e, i) => (
              <Stack key={i} direction="horizontal" gap="xs" alignItems="flex-start" style={{ opacity: i === 0 ? 1 : 0.65 }}>
                <span style={{ color: e.color, flexShrink: 0, marginTop: 2 }}>{e.icon}</span>
                <Stack direction="horizontal" gap="xs" wrap>
                  <TypographyControl fontSize="xs" fontWeight="semibold" color={e.color}>
                    [{e.level}]
                  </TypographyControl>
                  <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground2}>
                    {e.msg}
                  </TypographyControl>
                  {e.extra && (
                    <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground4}>
                      {e.extra}
                    </TypographyControl>
                  )}
                </Stack>
              </Stack>
            ))
          )}
        </Stack>
        <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
          Each call is written through SPFx&apos;s native <code>Log</code> API and tagged with the component name.
        </TypographyControl>
      </Stack>

      {/* API quick ref */}
      <Stack direction="vertical" gap="s">
        <TypographyControl fontSize="xs" fontWeight="semibold" color={tokens.colorNeutralForeground3}>
          RETURNS
        </TypographyControl>
        <Stack direction="horizontal" gap="s" wrap>
          {(['log', 'info', 'warn', 'error', 'verbose'] as const).map((fn) => (
            <Badge key={fn} appearance="outline" color="brand" size="medium">
              {fn}(msg, data?)
            </Badge>
          ))}
        </Stack>
      </Stack>
    </Stack>
  );
};

/* ─── Page ─── */
export const UseLoggingShowcase: React.FC = () => (
  <Stack direction="vertical" gap="l">
    <PageHeader
      title="useLogging"
      description="Structured logging hook backed by SPFx's native Log API, with severity helpers and optional component-name tagging."
      badge="hook"
    />

    <ShowcaseSection
      title="Interactive Logger"
      description="Each method emits an SPFx log entry at the corresponding severity level."
      code={useLoggingCode}
    >
      <LoggingDemo />
    </ShowcaseSection>

    <ShowcaseSection
      title="API Reference — Return type"
      description="useLogging() takes no parameters and returns the following logging methods and enum references." code={''}       >
      <ControlProps properties={useLoggingReturn} />
    </ShowcaseSection>

    <ShowcaseSection
      title="API Reference — LogLevel enum"
      description="Numeric severity levels. Pass to log() for explicit control or read from the LogLevel re-export on the hook return." code={''}    >
      <ControlProps properties={logLevelValues} />
    </ShowcaseSection>

    <ShowcaseSection
      title="API Reference — ErrorType enum"
      description="String categorisation values for use with the error() method." code={''}    >    
      
      <ControlProps properties={errorTypeValues} />
    </ShowcaseSection>
  </Stack>
);
