// SM3 runtime port: copy-first port of the source
// WorkspaceMenuVivaDashboardPopover.tsx (sharepoint-mega-menu@95de470e
// src/components/SharePointMegaMenu/WorkspaceMenuVivaDashboardPopover.tsx).
// Adaptations: component renamed WorkspaceMenuVivaDashboardPopover ->
// SiteMegaMenuVivaDashboardPopover; @spteck/react-controls-v2 imports
// retargeted to this library's own RenderHeader/StackV2; the resx `strings.*`
// module replaced by the global useSiteMegaMenuStrings() hook with the same
// keys; the unused source context/theme props dropped (see
// ISiteMegaMenuVivaDashboardPopoverProps).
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
import type { ISiteMegaMenuVivaDashboardPopoverProps } from '../models/ISiteMegaMenuVivaDashboardPopoverProps';
import { useWorkspaceMenuStyles } from '../hooks/useWorkspaceMenuStyles';

const VIVA_DASHBOARD_PAGE_URL = '/SitePages/Dashboard.aspx?env=WebView';

export const SiteMegaMenuVivaDashboardPopover: React.FC<
  ISiteMegaMenuVivaDashboardPopoverProps
> = ({ trigger, tooltipContent, initiallyOpen = false }) => {
  const strings = useSiteMegaMenuStrings();
  const { styles } = useWorkspaceMenuStyles();
  const [open, setOpen] = React.useState(initiallyOpen);

  const popoverTitle =
    strings.WorkspaceMenuVivaDashboardPopoverTitle?.trim() ||
    tooltipContent.trim() ||
    strings.WorkspaceMenuVivaDashboardActionLabel;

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
        className={styles.vivaDashboardPopover}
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
                icon="fluent:board-24-regular"
                width={26}
                height={26}
                color={tokens.colorBrandBackground}
              />
            }
          ></RenderHeader>
        </StackV2>

        <div className={styles.vivaDashboardPopoverContent}>
          <iframe
            src={VIVA_DASHBOARD_PAGE_URL}
            title={popoverTitle}
            loading="eager"
            style={{
              display: 'block',
              width: '100%',
              height: 620,
              border: 0,
              backgroundColor: tokens.colorNeutralBackground3,
            }}
          />
        </div>
      </PopoverSurface>
    </Popover>
  );
};

SiteMegaMenuVivaDashboardPopover.displayName = 'SiteMegaMenuVivaDashboardPopover';