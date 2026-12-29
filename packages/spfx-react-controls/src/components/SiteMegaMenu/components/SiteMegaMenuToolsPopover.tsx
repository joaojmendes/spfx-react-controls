// SM3 runtime port: copy-first port of the source
// WorkspaceMenuToolsPopover.tsx (sharepoint-mega-menu@95de470e
// src/components/SharePointMegaMenu/WorkspaceMenuToolsPopover.tsx).
// Adaptations: component renamed WorkspaceMenuToolsPopover ->
// SiteMegaMenuToolsPopover; @spteck/react-controls-v2 imports retargeted to
// this library's own Apps/RenderHeader/StackV2; the resx `strings.*` module
// replaced by the global useSiteMegaMenuStrings() hook with the same keys.
import * as React from 'react';
import {
  Popover,
  PopoverSurface,
  PopoverTrigger,
  tokens,
  Tooltip,
} from '@fluentui/react-components';
import { Icon } from '@iconify/react';
import { Apps, AppsLayout, type IAppItem } from '../../Apps';
import { RenderHeader } from '../../RenderHeader';
import { StackV2 } from '../../Stack';
import { useSiteMegaMenuStrings } from '../../../hooks/useLocalizationStrings';
import type { IWorkspaceMenuToolConfig } from '../models/IWorkspaceMenuToolConfig';
import type { ISiteMegaMenuToolsPopoverProps } from '../models/ISiteMegaMenuToolsPopoverProps';
import {
  resolveSafeWorkspaceMenuImageSource,
  resolveSafeWorkspaceMenuNavigationTarget,
} from '../utils/workspaceMenuUrlValidation';
import { useWorkspaceMenuStyles } from '../hooks/useWorkspaceMenuStyles';

export const SiteMegaMenuToolsPopover: React.FC<
  ISiteMegaMenuToolsPopoverProps
> = ({
  trigger,
  tooltipContent,
  tools,
  canManageTools,
  onItemAdd,
  onItemEdit,
  onItemDelete,
  onItemsReorder,
  initiallyOpen = false,
}) => {
  const strings = useSiteMegaMenuStrings();
  const { styles } = useWorkspaceMenuStyles();
  const [open, setOpen] = React.useState(initiallyOpen);
  const popoverTitle =
    strings.WorkspaceMenuToolsPopoverTitle?.trim() ||
    tooltipContent.trim() ||
    strings.WorkspaceMenuToolsActionLabel;
  const safeTools = React.useMemo<IWorkspaceMenuToolConfig[]>(
    () =>
      tools.map((tool) => ({
        ...tool,
        imageUrl: resolveSafeWorkspaceMenuImageSource(tool.imageUrl),
      })),
    [tools],
  );

  const handleToolClick = React.useCallback(
    (item: IAppItem): boolean | void =>
      resolveSafeWorkspaceMenuNavigationTarget(item.linkUrl)
        ? undefined
        : false,
    [],
  );

  return (
    <Popover
      positioning="below-end"
      trapFocus
      withArrow
      open={open}
      onOpenChange={(_event, data) => setOpen(data.open)}
    >
      <Tooltip content={tooltipContent} relationship="label">
        <PopoverTrigger disableButtonEnhancement>{trigger}</PopoverTrigger>
      </Tooltip>
      <PopoverSurface aria-label={popoverTitle} className={styles.toolsPopover}>
        <StackV2
          direction="horizontal"
          alignItems="center"
          gap="m"
        >
          <RenderHeader
            onDismiss={() => setOpen(false)}
            title={popoverTitle}
            icon={
              <Icon icon="fluent:toolbox-24-regular" width="26" height="26" color={tokens.colorBrandBackground} />
            }
          ></RenderHeader>
        </StackV2>

        <Apps
          items={safeTools}
          layout={AppsLayout.Tiles}
          density="compact"
          showSettings={canManageTools}
          onItemAdd={onItemAdd}
          onItemEdit={onItemEdit}
          onItemDelete={onItemDelete}
          onItemsReorder={onItemsReorder}
          onAppClick={handleToolClick}
        />
      </PopoverSurface>
    </Popover>
  );
};

SiteMegaMenuToolsPopover.displayName = 'SiteMegaMenuToolsPopover';