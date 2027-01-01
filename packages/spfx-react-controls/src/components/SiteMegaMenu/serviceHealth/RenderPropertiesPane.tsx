import * as React from 'react';
import { Button, Slider, Switch, tokens } from '@fluentui/react-components';
import { Icon } from '@iconify/react';
import { FluentUIProvider } from '../../FluentUIProvider';
import { InputField } from '../../InputField';
import { ItemPicker, type IItemPickerOption } from '../../ItemPicker';
import { RenderDrawer } from '../../RenderDrawer';
import { RenderHeader } from '../../RenderHeader';
import { RenderLabel } from '../../RenderLabel';
import { StackV2 } from '../../Stack';
import { TypographyControl } from '../../TypographyControl';
import { css } from '@emotion/css';
import type {
  IM365ServiceHealthWidgetPropertiesPaneProps,
  IM365ServiceHealthWidgetSettings,
} from './IM365ServiceHealthWidget';
import { M365_SERVICE_HEALTH_SERVICES, ServiceIcon } from './components/ServiceIcon';
import { resolveM365ServiceHealthWidgetSettings } from './settings';
import { useCommonStrings, useM365ServiceHealthStrings } from '../../../hooks/useLocalizationStrings';

const PANE_WIDTH = '460px';
const MIN_VISIBLE_ISSUES = 1;
const MAX_VISIBLE_ISSUES = 20;

export const RenderPropertiesPane: React.FC<IM365ServiceHealthWidgetPropertiesPaneProps> = ({
  isOpen,
  settings,
  onSave,
  onClose,
  theme,
}) => {
  const commonStrings = useCommonStrings();
  const strings = useM365ServiceHealthStrings();
  const [draft, setDraft] = React.useState<IM365ServiceHealthWidgetSettings>(settings);
  const [serviceSearch, setServiceSearch] = React.useState('');

  React.useEffect(() => {
    if (isOpen) {
      setDraft(resolveM365ServiceHealthWidgetSettings(settings as unknown as Record<string, unknown>));
      setServiceSearch('');
    }
  }, [isOpen, settings]);

  const updateDraft = React.useCallback((patch: Partial<IM365ServiceHealthWidgetSettings>): void => {
    setDraft((current) => ({ ...current, ...patch }));
  }, []);

  const serviceOptions = React.useMemo<IItemPickerOption[]>(
    () => M365_SERVICE_HEALTH_SERVICES.map((serviceName) => ({
      value: serviceName,
      text: serviceName,
      media: <ServiceIcon service={serviceName} size={20} />,
      tagMedia: <ServiceIcon service={serviceName} size={16} />,
    })),
    []
  );

  const selectedServiceOptions = React.useMemo<IItemPickerOption[]>(
    () => draft.serviceNames.map((serviceName) => {
      const loadedOption = serviceOptions.find((option) => option.value === serviceName);

      return loadedOption ?? {
        value: serviceName,
        text: serviceName,
        media: <ServiceIcon service={serviceName} size={20} />,
        tagMedia: <ServiceIcon service={serviceName} size={16} />,
      };
    }),
    [draft.serviceNames, serviceOptions]
  );

  const filteredServiceOptions = React.useMemo<IItemPickerOption[]>(() => {
    const normalizedSearch = serviceSearch.trim().toLocaleLowerCase();

    if (!normalizedSearch) {
      return serviceOptions;
    }

    return serviceOptions.filter((option) => option.text.toLocaleLowerCase().includes(normalizedSearch));
  }, [serviceOptions, serviceSearch]);

  const handleServiceSelection = React.useCallback((selectedOptions: IItemPickerOption[]): void => {
    updateDraft({ serviceNames: selectedOptions.map((option) => option.value) });
  }, [updateDraft]);

  const footerActions = (
    <StackV2 direction="horizontal" gap={tokens.spacingHorizontalS}>
      <Button appearance="primary" onClick={() => onSave(draft)}>
        {commonStrings.save}
      </Button>
      <Button appearance="secondary" onClick={onClose}>
        {commonStrings.cancel}
      </Button>
    </StackV2>
  );

  return (
    <FluentUIProvider theme={theme} applicationName="m365-service-health-properties" applyStylesToPortals>
      <RenderDrawer
        isOpen={isOpen}
        onOpenChange={(open: boolean) => !open && onClose()}
        style={{ width: PANE_WIDTH }}
        position="end"
        footerActions={footerActions}
        classNameHeader={css({ padding: 0 })}
      >
        <RenderHeader
          icon={<Icon icon="fluent:service-bell-24-regular" width={52} height={52} color={tokens.colorBrandBackground} />}
          title={strings.propertyTitle}
          description={strings.propertyDescription}
          onDismiss={onClose}
          showCloseButton
        />

        <StackV2 direction="vertical" gap={tokens.spacingVerticalL} marginTop="l">
          <InputField
            label={<RenderLabel isRequired label={strings.widgetTitle} icon="fluent:text-header-1-20-regular" />}
            value={draft.title}
            onChange={(value) => updateDraft({ title: String(value) })}
          />

         {/*  <InputField
            label={<RenderLabel isRequired label={strings.socketServerEndpoint} icon="fluent:cloud-20-regular" />}
            value={draft.serverUrl}
            onChange={(value) => updateDraft({ serverUrl: String(value) })}
            placeholder={strings.socketServerEndpointPlaceholder}
          />

          <InputField
            label={<RenderLabel isRequired label={strings.socketPathFallback} icon="fluent:plug-connected-20-regular" />}
            value={draft.socketPath}
            onChange={(value) => updateDraft({ socketPath: String(value) })}
            placeholder={strings.socketPathFallbackPlaceholder}
          /> */}

          <StackV2 direction="vertical" gap={tokens.spacingVerticalXS}>
            <RenderLabel label={strings.monitoredServices} icon="fluent:apps-list-detail-20-regular" />
            <TypographyControl fontSize="s" style={{ color: tokens.colorNeutralForeground3 }}>
              {strings.monitoredServicesHint}
            </TypographyControl>
            <ItemPicker
              options={filteredServiceOptions}
              selectedOptions={selectedServiceOptions}
              onSelectionChange={handleServiceSelection}
              onSearchChange={setServiceSearch}
              placeholder={strings.servicesSearchPlaceholder}
              noResultsMessage={strings.noServicesFound}
              width="100%"
              tagMaxWidth={180}
            />
          </StackV2>

          <StackV2 direction="vertical" gap={tokens.spacingVerticalXS}>
            <StackV2 direction="horizontal" alignItems="center" justifyContent="space-between">
              <RenderLabel label={strings.visibleAlerts} icon="fluent:alert-20-regular" />
              <TypographyControl fontWeight="semibold">{draft.maxIssues}</TypographyControl>
            </StackV2>
            <Slider
              min={MIN_VISIBLE_ISSUES}
              max={MAX_VISIBLE_ISSUES}
              value={draft.maxIssues}
              onChange={(_event, data) => updateDraft({ maxIssues: data.value })}
            />
          </StackV2>

          <Switch
            label={strings.showResolvedIssues}
            checked={draft.showResolvedIssues}
            onChange={(_event, data) => updateDraft({ showResolvedIssues: data.checked })}
          />
        </StackV2>
      </RenderDrawer>
    </FluentUIProvider>
  );
};
