// Copied from sharepoint-mega-menu@95de470e
// src/components/SharePointMegaMenu/PropertyFields/WorkspaceMenuItemsManager/WorkspaceMenuActionRow.tsx.
// Adaptations (imports only, behavior preserved):
// - Component renamed WorkspaceMenuActionRow -> SiteMegaMenuActionRow.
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
import { useWorkspaceMenuStyles } from '../hooks/useWorkspaceMenuStyles';
import type { IWorkspaceMenuActionRowProps } from '../models/IWorkspaceMenuActionRowProps';
import { SiteMegaMenuActionDetail } from './SiteMegaMenuActionDetail';

export const SiteMegaMenuActionRow: React.FC<IWorkspaceMenuActionRowProps> = ({
  action,
  index,
  total,
  defaultOpen = false,
  isRequiredAction = false,
  spfxContext,
  locale,
  onDelete,
  onMoveUp,
  onMoveDown,
  onChange,
}) => {
  const strings = useSiteMegaMenuStrings();
  const { styles } = useWorkspaceMenuStyles();
  const [isOpen, setIsOpen] = React.useState(defaultOpen);
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: action.key });

  React.useEffect(() => {
    if (defaultOpen) setIsOpen(true);
  }, [defaultOpen]);

  const displayTitle = action.text || `${strings.WorkspaceMenuActionFallbackLabel} ${index + 1}`;
  const subtitle = action.actionKey
    ? strings.WorkspaceMenuRequiredActionLabel
    : action.href || action.description || action.key;

  const menuOptions = React.useMemo<IButtonMenuOption[]>(() => [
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
      disabled: isRequiredAction,
      itemType: 'item',
    },
  ], [index, isRequiredAction, strings, total]);

  const handleMenuSelected = React.useCallback((option: IButtonMenuOption): void => {
    if (option.key === 'move-up') onMoveUp(action.key);
    else if (option.key === 'move-down') onMoveDown(action.key);
    else if (option.key === 'delete' && !isRequiredAction) onDelete(action.key);
  }, [action.key, isRequiredAction, onDelete, onMoveDown, onMoveUp]);

  const wrapperStyle: React.CSSProperties = {
    transform: CSS.Transform.toString(transform) || undefined,
    transition: transition || undefined,
    opacity: isDragging ? 0.4 : 1,
    position: isDragging ? 'relative' : undefined,
    zIndex: isDragging ? 9999 : undefined,
  };

  const rowClass = [styles.propertyPaneRow, isOpen ? styles.propertyPaneRowExpanded : ''].filter(Boolean).join(' ');
  const handleClass = [styles.dragHandle, isOpen ? styles.dragHandleExpanded : '', isDragging ? styles.dragHandleDragging : ''].filter(Boolean).join(' ');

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
          icon={<Icon icon="fluent:re-order-dots-vertical-16-regular" width={32} height={32} />}
          {...(attributes as React.ButtonHTMLAttributes<HTMLButtonElement>)}
          aria-label={strings.WorkspaceMenuDragToReorderLabel}
          {...(listeners as React.ButtonHTMLAttributes<HTMLButtonElement>)}
        />
        {action.icon && <Icon icon={action.icon} width={18} height={18} className={styles.rowIcon} />}
        <StackV2 className={styles.rowTitle}>
          <TypographyControl fontSize="s" fontWeight="semibold" truncate color={isOpen ? tokens.colorBrandForeground1 : undefined}>
            {displayTitle}
          </TypographyControl>
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3} truncate>
            {action.isAvailable === false ? strings.WorkspaceMenuActionHiddenLabel : subtitle}
          </TypographyControl>
        </StackV2>
        <StackV2 direction="horizontal" alignItems="center" className={styles.rowActions}>
          <Tooltip content={strings.actionTooltipÇabel} relationship={'label'}>
            <span>
              <ButtonMenu
                apparence="subtle"
                size="small"
                shape="square"
                icon={<Icon icon="fluent:more-horizontal-16-regular" width={32} height={32} />}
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
              icon={<Icon icon={isOpen ? 'fluent:chevron-up-16-regular' : 'fluent:chevron-down-16-regular'} width={32} height={32} />}
              aria-label={isOpen ? strings.WorkspaceMenuCollapseLabel : strings.WorkspaceMenuExpandLabel}
              onClick={() => setIsOpen((value) => !value)}
            />
          </Tooltip>
        </StackV2>
      </StackV2>
      {isOpen && (
        <SiteMegaMenuActionDetail
          action={action}
          isRequiredAction={isRequiredAction}
          spfxContext={spfxContext}
          locale={locale}
          onChange={onChange}
        />
      )}
    </StackV2>
  );
};

SiteMegaMenuActionRow.displayName = 'SiteMegaMenuActionRow';