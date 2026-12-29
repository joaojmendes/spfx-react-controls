import * as React from 'react';
import {
  Button,
  Spinner,
  tokens,
  webLightTheme,
  type Theme,
} from '@fluentui/react-components';
import { EMessageType } from '../../../constants/EMessageTypes';
import { FluentUIProvider } from '../../FluentUIProvider';
import { ShowMessage } from '../../ShowMessage';
import { StackV2 } from '../../Stack';
import { useM365ServiceHealthStrings } from '../../../hooks/useLocalizationStrings';
import { useWidgetSize } from './WidgetSizeContext';
import type {
  IM365ServiceHealthWidgetProps,
  IM365ServiceHealthWidgetSettings,
} from './IM365ServiceHealthWidget';
import { IssueList } from './components/IssueList';
import { ServiceHealthSummary } from './components/ServiceHealthSummary';
import { RenderPropertiesPane } from './RenderPropertiesPane';
import {
  isM365ServiceHealthWidgetConfigured,
  resolveM365ServiceHealthWidgetSettings,
  serializeM365ServiceHealthWidgetSettings,
} from './settings';
import { getFlattenedIssues } from './serviceHealthUtils';
import { useM365ServiceHealthSocket } from './useM365ServiceHealthSocket';
import { useM365ServiceHealthWidgetStyles } from './useM365ServiceHealthWidgetStyles';

export const M365ServiceHealthWidget: React.FC<
  IM365ServiceHealthWidgetProps
> = ({
  settings: rawSettings,
  onSettingsChange,
  onActionReady,
  theme,
  locale: localeProp,
  showSummary = true,
  height,
}) => {
  const strings = useM365ServiceHealthStrings();
  const effectiveTheme = (theme ?? webLightTheme) as Theme;
  const styles = useM365ServiceHealthWidgetStyles();
  const widgetSize = useWidgetSize();
  const locale = localeProp ?? navigator.language;
  const rawSettingsSignature = React.useMemo(
    () => JSON.stringify(rawSettings ?? {}),
    [rawSettings]
  );
  const resolvedSettings = React.useMemo(
    () => resolveM365ServiceHealthWidgetSettings(rawSettings),
    [rawSettingsSignature]
  );
  const resolvedSettingsSignature = React.useMemo(
    () => JSON.stringify(resolvedSettings),
    [resolvedSettings]
  );
  const [settings, setSettings] =
    React.useState<IM365ServiceHealthWidgetSettings>(resolvedSettings);
  const previousResolvedSettingsSignatureRef = React.useRef(
    resolvedSettingsSignature
  );
  const [isPaneOpen, setIsPaneOpen] = React.useState(false);
  const { services, error, isConnected, isLoading, lastUpdated, refresh } =
    useM365ServiceHealthSocket(settings);

  React.useEffect(() => {
    if (
      previousResolvedSettingsSignatureRef.current === resolvedSettingsSignature
    ) {
      return;
    }

    previousResolvedSettingsSignatureRef.current = resolvedSettingsSignature;
    setSettings(resolvedSettings);
  }, [resolvedSettings, resolvedSettingsSignature]);

  const monitoredServices = React.useMemo(
    () =>
      settings.serviceNames.length
        ? services.filter((service) =>
            settings.serviceNames.includes(service.service)
          )
        : services,
    [services, settings.serviceNames]
  );

  const visibleIssues = React.useMemo(
    () =>
      getFlattenedIssues(monitoredServices, settings.showResolvedIssues).slice(
        0,
        settings.maxIssues
      ),
    [monitoredServices, settings.maxIssues, settings.showResolvedIssues]
  );

  React.useEffect(() => {
    onActionReady?.('refresh', refresh);
    onActionReady?.('properties', () => setIsPaneOpen(true));
  }, [onActionReady, refresh]);

  const handleSave = React.useCallback(
    (nextSettings: IM365ServiceHealthWidgetSettings): void => {
      const next = resolveM365ServiceHealthWidgetSettings(
        nextSettings as unknown as Record<string, unknown>
      );
      previousResolvedSettingsSignatureRef.current = JSON.stringify(next);
      setSettings(next);
      onSettingsChange?.(serializeM365ServiceHealthWidgetSettings(next));
      setIsPaneOpen(false);
    },
    [onSettingsChange]
  );

  const openProperties = React.useCallback((): void => setIsPaneOpen(true), []);

  return (
    <FluentUIProvider
      theme={effectiveTheme}
      applicationName="M365ServiceHealthWidget"
      applyStylesToPortals
    >
      {!isM365ServiceHealthWidgetConfigured(settings) ? (
        <StackV2
          direction="vertical"
          justifyContent="center"
          alignItems="center"
          gap={tokens.spacingVerticalM}
          padding="m"
          height="100%"
        >
          <ShowMessage
            messageType={EMessageType.INFO}
            message={strings.configureMessage}
          />
          <Button appearance="primary" onClick={openProperties}>
            {strings.configure}
          </Button>
        </StackV2>
      ) : (
        <StackV2
          direction="vertical"
          gap={tokens.spacingVerticalM}
          padding="m"
          height={
            height ??
            (widgetSize.height ? `${widgetSize.height - 85}px` : '100%')
          }
          className={styles.root}
        >
          {showSummary && (
            <ServiceHealthSummary
              services={monitoredServices}
              issues={visibleIssues}
              isConnected={isConnected}
              lastUpdated={lastUpdated}
              locale={locale}
            />
          )}

          {isLoading && !services.length ? (
            <StackV2
              style={{ minHeight: '300px' }}
              direction="vertical"
              alignItems="center"
              justifyContent="center"
              gap={tokens.spacingVerticalM}
            >
              <Spinner
                size="large"
                label={strings.connectingToServiceHealth}
                labelPosition="below"
              />
            </StackV2>
          ) : null}

          {error ? (
            <StackV2 direction="vertical" gap={tokens.spacingVerticalS}>
              <ShowMessage messageType={EMessageType.ERROR} message={error} />
              <Button appearance="secondary" onClick={refresh}>
                {strings.tryAgain}
              </Button>
            </StackV2>
          ) : null}

          {!isLoading || services.length ? (
            <StackV2
              direction="vertical"
              gap={tokens.spacingVerticalM}
              className={styles.contentArea}
            >
              <IssueList issues={visibleIssues} locale={locale} />
            </StackV2>
          ) : null}
        </StackV2>
      )}

      <RenderPropertiesPane
        isOpen={isPaneOpen}
        settings={settings}
        onSave={handleSave}
        onClose={() => setIsPaneOpen(false)}
        theme={effectiveTheme}
      />
    </FluentUIProvider>
  );
};
