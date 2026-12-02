import React, { useState, useCallback } from 'react';
import { tokens, Badge, Button } from '@fluentui/react-components';
import {
  PlayCircle24Regular,
  PauseCircle24Regular,
  ArrowCounterclockwise24Regular,
  Clock24Regular,
  CheckmarkCircle24Regular,
} from '@fluentui/react-icons';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { ControlProps } from '../../components/ControlProps';
import { Stack, TypographyControl, usePolling } from '@spteck/spfx-react-controls';
import { usePollingCode } from '../../data/hooksShowcaseCodeSamples';
import { usePollingParams, usePollingReturn } from '../../data/hooksApiData';

/* ─── Demo ─── */
const PollingDemo: React.FC = () => {
  const [ticks, setTicks] = useState(0);
  const [log, setLog] = useState<string[]>([]);

  const tick = useCallback(() => {
    setTicks((n) => {
      const next = n + 1;
      setLog((prev) => [
        `[${new Date().toLocaleTimeString()}] Poll #${next}`,
        ...prev,
      ].slice(0, 8));
      return next;
    });
  }, []);

  const { startPolling, stopPolling, isPolling } = usePolling(tick, 2000, false);

  const reset = () => {
    stopPolling();
    setTicks(0);
    setLog([]);
  };

  return (
    <Stack direction="vertical" gap="l">
      {/* Status cards */}
      <Stack direction="horizontal" gap="m" wrap>
        <Stack
          direction="vertical"
          gap="xs"
          style={{
            padding: '16px 20px',
            borderRadius: tokens.borderRadiusMedium,
            background: tokens.colorNeutralBackground3,
            minWidth: 120,
            flex: 1,
          }}
        >
          <TypographyControl fontSize="xs" fontWeight="semibold" color={tokens.colorNeutralForeground3}>
            STATUS
          </TypographyControl>
          <Badge
            appearance="filled"
            color={isPolling ? 'success' : 'subtle'}
            size="large"
          >
            {isPolling ? '● Polling every 2s' : '○ Stopped'}
          </Badge>
        </Stack>

        <Stack
          direction="vertical"
          gap="xs"
          style={{
            padding: '16px 20px',
            borderRadius: tokens.borderRadiusMedium,
            background: tokens.colorNeutralBackground3,
            minWidth: 100,
            flex: 1,
          }}
        >
          <TypographyControl fontSize="xs" fontWeight="semibold" color={tokens.colorNeutralForeground3}>
            POLL COUNT
          </TypographyControl>
          <TypographyControl fontSize="xl" fontWeight="bold" color={tokens.colorBrandForeground1}>
            {ticks}
          </TypographyControl>
        </Stack>
      </Stack>

      {/* Controls */}
      <Stack direction="horizontal" gap="s" wrap>
        <Button
          icon={<PlayCircle24Regular />}
          appearance="primary"
          onClick={startPolling}
          disabled={isPolling}
        >
          Start Polling
        </Button>
        <Button
          icon={<PauseCircle24Regular />}
          appearance="outline"
          onClick={stopPolling}
          disabled={!isPolling}
        >
          Stop
        </Button>
        <Button
          icon={<ArrowCounterclockwise24Regular />}
          appearance="subtle"
          onClick={reset}
        >
          Reset
        </Button>
      </Stack>

      {/* Event log */}
      <Stack direction="vertical" gap="xs">
        <TypographyControl fontSize="xs" fontWeight="semibold" color={tokens.colorNeutralForeground3}>
          EVENT LOG
        </TypographyControl>
        <Stack
          direction="vertical"
          gap="xs"
          style={{
            padding: 14,
            borderRadius: tokens.borderRadiusMedium,
            background: tokens.colorNeutralBackground4,
            fontFamily: '"Cascadia Code", Consolas, monospace',
            minHeight: 100,
          }}
        >
          {log.length === 0 ? (
            <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground4}>
              Start polling to see events here...
            </TypographyControl>
          ) : (
            log.map((entry, i) => (
              <Stack key={i} direction="horizontal" gap="xs" alignItems="center">
                <CheckmarkCircle24Regular
                  style={{
                    fontSize: 14,
                    color: i === 0 ? tokens.colorBrandForeground1 : tokens.colorNeutralForeground4,
                    flexShrink: 0,
                  }}
                />
                <TypographyControl
                  fontSize="xs"
                  color={i === 0 ? tokens.colorBrandForeground1 : tokens.colorNeutralForeground3}
                >
                  {entry}
                </TypographyControl>
              </Stack>
            ))
          )}
        </Stack>
      </Stack>

      {/* API quick ref */}
      <Stack direction="vertical" gap="s">
        <TypographyControl fontSize="xs" fontWeight="semibold" color={tokens.colorNeutralForeground3}>
          SIGNATURE
        </TypographyControl>
        <Stack
          direction="vertical"
          gap="xs"
          style={{
            padding: '10px 14px',
            borderRadius: tokens.borderRadiusMedium,
            background: tokens.colorNeutralBackground3,
            fontFamily: '"Cascadia Code", Consolas, monospace',
          }}
        >
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground2}>
            {'usePolling(callback, intervalMs, immediate?)'}
          </TypographyControl>
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
            {'→ { startPolling, stopPolling, isPolling }'}
          </TypographyControl>
        </Stack>
        <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
          The interval is cleared automatically on unmount. Set <code>immediate=true</code> to fire the callback once right away before the first interval.
        </TypographyControl>
      </Stack>
    </Stack>
  );
};

/* ─── Page ─── */
export const UsePollingShowcase: React.FC = () => (
  <Stack direction="vertical" gap="l">
    <PageHeader
      title="usePolling"
      description="Runs a callback at a configurable interval with manual start/stop control. Fires immediately on mount when immediate=true. Cleans up the interval automatically on unmount."
      badge="hook"
    />

    <ShowcaseSection
      title="Live Polling Demo"
      description="Press Start to begin polling every 2 seconds. Events appear in the log below. The hook also exposes isPolling so you can reflect state in your UI."
      code={usePollingCode}
    >
      <PollingDemo />
    </ShowcaseSection>

    <ShowcaseSection
      title="API Reference — Parameters"
      description="Arguments passed to usePolling(callback, interval, immediate?)." code={''}      >
      <ControlProps properties={usePollingParams} />
    </ShowcaseSection>

    <ShowcaseSection
      title="API Reference — Return type"
      description="Properties returned by usePolling()." code={''}   >
      <ControlProps properties={usePollingReturn} />
    </ShowcaseSection>
  </Stack>
);
