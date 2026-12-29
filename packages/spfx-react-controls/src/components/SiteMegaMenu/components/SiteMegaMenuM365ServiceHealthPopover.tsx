// SM3 runtime port: copy-first port of the source
// WorkspaceMenuM365ServiceHealthPopover.tsx (sharepoint-mega-menu@95de470e
// src/components/SharePointMegaMenu/WorkspaceMenuM365ServiceHealthPopover.tsx).
// Adaptations: component renamed
// WorkspaceMenuM365ServiceHealthPopover ->
// SiteMegaMenuM365ServiceHealthPopover; @spteck/react-controls-v2 imports
// retargeted to this library's own RenderHeader/StackV2; the resx `strings.*`
// module replaced by the global useSiteMegaMenuStrings() hook with the same
// keys; the widget and its WidgetContainer come from the private
// ../serviceHealth module (ported from @spteck/m365-widgets); the source
// context prop was removed with the Application Customizer applicationContext
// (the widget resolves its locale from navigator.language).
import * as React from 'react';
import {
  Popover,
  PopoverSurface,
  PopoverTrigger,
  tokens,
  Tooltip,
  type OnOpenChangeData,
  type OpenPopoverEvents,
} from '@fluentui/react-components';
import { Icon } from '@iconify/react';
import { RenderHeader } from '../../RenderHeader';
import { StackV2 } from '../../Stack';
import { useSiteMegaMenuStrings } from '../../../hooks/useLocalizationStrings';
import { M365ServiceHealthWidget } from '../serviceHealth/M365ServiceHealthWidget';
import { DEFAULT_M365_SERVICE_HEALTH_WIDGET_SETTINGS } from '../serviceHealth/IM365ServiceHealthWidget';
import { WidgetContainer } from '../serviceHealth/WidgetContainer';
import type { ISiteMegaMenuM365ServiceHealthPopoverProps } from '../models/ISiteMegaMenuM365ServiceHealthPopoverProps';
import { useWorkspaceMenuStyles } from '../hooks/useWorkspaceMenuStyles';

export const SiteMegaMenuM365ServiceHealthPopover: React.FC<
  ISiteMegaMenuM365ServiceHealthPopoverProps
> = ({ trigger, tooltipContent, theme, initiallyOpen = false }) => {
  const strings = useSiteMegaMenuStrings();
  const { styles } = useWorkspaceMenuStyles();
  const [open, setOpen] = React.useState(initiallyOpen);

  const popoverTitle =
    strings.WorkspaceMenuM365ServiceHealthPopoverTitle?.trim() ||
    tooltipContent.trim() ||
    strings.WorkspaceMenuM365ServiceHealthActionLabel;

  const handleOpenChange = React.useCallback(
    (_event: OpenPopoverEvents, data: OnOpenChangeData): void => {
      setOpen(data.open);
    },
    [],
  );

  const stopMenuPropagation = React.useCallback(
    (event: React.SyntheticEvent<HTMLElement>): void => {
      event.stopPropagation();
    },
    [],
  );

  return (
    <Popover
      open={open}
      positioning="below-end"
      withArrow
      trapFocus={false}
      onOpenChange={handleOpenChange}
    >
      <Tooltip content={tooltipContent} relationship="label">
        <PopoverTrigger disableButtonEnhancement>{trigger}</PopoverTrigger>
      </Tooltip>

      <PopoverSurface
        aria-label={popoverTitle}
        className={styles.m365ServiceHealthPopover}
        style={{ zIndex: 1000000 }}
        onClick={stopMenuPropagation}
        onMouseDown={stopMenuPropagation}
        onPointerDown={stopMenuPropagation}
      >
        <StackV2 direction="horizontal" alignItems="center" gap="m">
          <RenderHeader
            onDismiss={() => setOpen(false)}
            title={popoverTitle}
            icon={
              <Icon
                icon="fluent:building-cloud-24-regular"
                width={26}
                height={26}
                color={tokens.colorBrandBackground}
              />
            }
          ></RenderHeader>
        </StackV2>

        <WidgetContainer>
          <M365ServiceHealthWidget
            settings={
              DEFAULT_M365_SERVICE_HEALTH_WIDGET_SETTINGS as unknown as Record<
                string,
                unknown
              >
            }
            theme={theme}
            showSummary={false}
          />
        </WidgetContainer>
      </PopoverSurface>
    </Popover>
  );
};

SiteMegaMenuM365ServiceHealthPopover.displayName =
  'SiteMegaMenuM365ServiceHealthPopover';