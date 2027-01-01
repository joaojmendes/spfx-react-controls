// Copied from sharepoint-mega-menu@95de470e
// src/components/SharePointMegaMenu/PropertyFields/WorkspaceMenuItemsManager/WorkspaceMenuItemRow.tsx.
// Adaptations (imports only, behavior preserved):
// - Component renamed WorkspaceMenuItemRow -> SiteMegaMenuItemRow.
// - Private locale bundle replaced by the global useSiteMegaMenuStrings() hook.
import * as React from 'react';
import { Button, tokens, Tooltip } from '@fluentui/react-components';
import { Icon } from '@iconify/react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ButtonMenu } from '../../ButtonMenu';
import type { IButtonMenuOption } from '../../ButtonMenu';
import { StackV2 } from '../../Stack';
import { TypographyControl } from '../../TypographyControl';
import { useSiteMegaMenuStrings } from '../../../hooks/useLocalizationStrings';
import type { IWorkspaceMenuItemRowProps } from '../models/IWorkspaceMenuItemRowProps';
import { useWorkspaceMenuStyles } from '../hooks/useWorkspaceMenuStyles';
import { SiteMegaMenuItemDetail } from './SiteMegaMenuItemDetail';

export const SiteMegaMenuItemRow: React.FC<IWorkspaceMenuItemRowProps> = ({
  item,
  index,
  total,
  defaultOpen = false,
  spfxContext,
  locale,
  onDelete,
  onMoveUp,
  onMoveDown,
  onDetailChange,
}) => {
  const strings = useSiteMegaMenuStrings();
  const { styles } = useWorkspaceMenuStyles();
  const [isOpen, setIsOpen] = React.useState(defaultOpen);
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.key });

  const displayTitle = item.text || `${strings.WorkspaceMenuItemFallbackLabel} ${index + 1}`;
  const menuOptions = React.useMemo<IButtonMenuOption[]>(
    () => [
      {
        key: 'move-up',
        text: strings.WorkspaceMenuMoveUpLabel,
        icon: <Icon icon="fluent:arrow-up-16-regular" width={16} height={16} />,
        disabled: index === 0,
        itemType: 'item',
      },
      {
        key: 'move-down',
        text: strings.WorkspaceMenuMoveDownLabel,
        icon: <Icon icon="fluent:arrow-down-16-regular" width={16} height={16} />,
        disabled: index === total - 1,
        itemType: 'item',
      },
      { key: 'divider', text: '', itemType: 'divider' },
      {
        key: 'delete',
        text: strings.WorkspaceMenuDeleteLabel,
        icon: <Icon icon="fluent:delete-16-regular" width={16} height={16} />,
        color: tokens.colorPaletteRedForeground1,
        itemType: 'item',
      },
    ],
    [index, strings, total],
  );

  const handleMenuSelected = React.useCallback(
    (option: IButtonMenuOption): void => {
      if (option.key === 'move-up') onMoveUp(item.key);
      if (option.key === 'move-down') onMoveDown(item.key);
      if (option.key === 'delete') onDelete(item.key);
    },
    [item.key, onDelete, onMoveDown, onMoveUp],
  );

  const wrapperStyle: React.CSSProperties = {
    transform: CSS.Transform.toString(transform) || undefined,
    transition: transition || undefined,
  };

  const rowClass = [styles.propertyPaneRow, isOpen ? styles.propertyPaneRowExpanded : ''].filter(Boolean).join(' ');
  const handleClass = [styles.dragHandle, isDragging ? styles.dragHandleDragging : ''].filter(Boolean).join(' ');

  return (
    <StackV2
      ref={setNodeRef}
      direction="vertical"
      className={styles.propertyPaneRowWrapper}
      style={wrapperStyle}
    >
      <StackV2 direction="horizontal" alignItems="center" className={rowClass}>
        <Button
          ref={setActivatorNodeRef}
          appearance="subtle"
          size="small"
          className={handleClass}
          icon={<Icon icon="fluent:re-order-dots-vertical-16-regular" width={28} height={28} />}
          {...(attributes as React.ButtonHTMLAttributes<HTMLButtonElement>)}
          aria-label={strings.WorkspaceMenuDragToReorderLabel}
          {...(listeners as React.ButtonHTMLAttributes<HTMLButtonElement>)}
        />
        <StackV2 className={styles.rowTitle}>
          <Tooltip content={displayTitle} relationship={'label'}>
            <TypographyControl fontSize="s" fontWeight="semibold" truncate numberOfLines={1} block color={isOpen ? tokens.colorBrandForeground1 : undefined}>
              {displayTitle}
            </TypographyControl>
          </Tooltip>
          <Tooltip content={item.href || item.description || item.key} relationship={'label'}>
            <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3} truncate numberOfLines={1} block>
              {item.href || item.description || item.key}
            </TypographyControl>
          </Tooltip>
        </StackV2>
        <StackV2 direction="horizontal" alignItems="center" className={styles.rowActions}>
          <Tooltip content={strings.actionTooltipÇabel} relationship={'label'}>
            <span>
              <ButtonMenu
                apparence="subtle"
                size="small"
                shape="square"
                icon={<Icon icon="fluent:more-horizontal-16-regular" width={28} height={28} />}
                defaultItemType="item"
                options={menuOptions}
                onSelected={handleMenuSelected}
              />
            </span>
          </Tooltip>
          <Tooltip content={isOpen ? strings.WorkspaceMenuCollapseLabel : strings.WorkspaceMenuExpandLabel} relationship={'label'}>
            <Button
              appearance={isOpen ? 'outline' : 'subtle'}
              size="small"
              icon={<Icon icon={isOpen ? 'fluent:chevron-up-16-regular' : 'fluent:chevron-down-16-regular'} width={28} height={28} />}
              aria-label={isOpen ? strings.WorkspaceMenuCollapseLabel : strings.WorkspaceMenuExpandLabel}
              onClick={() => setIsOpen((value) => !value)}
            />
          </Tooltip>
        </StackV2>
      </StackV2>
      {isOpen && (
        <SiteMegaMenuItemDetail
          item={item}
          spfxContext={spfxContext}
          locale={locale}
          onChange={onDetailChange}
        />
      )}
    </StackV2>
  );
};

SiteMegaMenuItemRow.displayName = 'SiteMegaMenuItemRow';