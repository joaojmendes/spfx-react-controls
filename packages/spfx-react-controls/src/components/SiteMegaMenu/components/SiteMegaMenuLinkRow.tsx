// Copied from sharepoint-mega-menu@95de470e
// src/components/SharePointMegaMenu/PropertyFields/WorkspaceMenuItemsManager/WorkspaceMenuLinkRow.tsx.
// Adaptations (imports only, behavior preserved):
// - Component renamed WorkspaceMenuLinkRow -> SiteMegaMenuLinkRow.
// - Private locale bundle replaced by the global useSiteMegaMenuStrings() hook;
//   the source hardcoded the row-actions tooltip as 'Actions', now served by
//   the additive WorkspaceMenuRowActionsTooltipLabel key (English "Actions").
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
import type { IWorkspaceMenuLinkRowProps } from '../models/IWorkspaceMenuLinkRowProps';
import { useWorkspaceMenuStyles } from '../hooks/useWorkspaceMenuStyles';
import { resolveSafeWorkspaceMenuImageSource } from '../utils/workspaceMenuUrlValidation';
import { SiteMegaMenuLinkDetail } from './SiteMegaMenuLinkDetail';

export const SiteMegaMenuLinkRow: React.FC<IWorkspaceMenuLinkRowProps> = ({
  link,
  index,
  total,
  defaultOpen = false,
  spfxContext,
  locale,
  showPriority = false,
  allowImageMedia = false,
  onDelete,
  onMoveUp,
  onMoveDown,
  onChange,
}) => {
  const strings = useSiteMegaMenuStrings();
  const { styles } = useWorkspaceMenuStyles();
  const [isOpen, setIsOpen] = React.useState(defaultOpen);
  const imageUrl = resolveSafeWorkspaceMenuImageSource(link.image?.url);
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: link.key });

  React.useEffect(() => {
    if (defaultOpen) setIsOpen(true);
  }, [defaultOpen]);

  const displayTitle = link.text || `${strings.WorkspaceMenuLinkFallbackLabel} ${index + 1}`;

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
      itemType: 'item',
    },
  ], [index, strings, total]);

  const handleMenuSelected = React.useCallback((option: IButtonMenuOption): void => {
    if (option.key === 'move-up') onMoveUp(link.key);
    else if (option.key === 'move-down') onMoveDown(link.key);
    else if (option.key === 'delete') onDelete(link.key);
  }, [link.key, onDelete, onMoveDown, onMoveUp]);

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
        {allowImageMedia && imageUrl ? (
          <img alt="" className={styles.rowImage} loading="lazy" src={imageUrl} />
        ) : (
          link.icon && <Icon icon={link.icon} width={18} height={18} className={styles.rowIcon} />
        )}
        <StackV2 className={styles.rowTitle}>
          <TypographyControl fontSize="s" fontWeight="semibold" numberOfLines={1} truncate color={isOpen ? tokens.colorBrandForeground1 : undefined}>
            {displayTitle}
          </TypographyControl>
          <Tooltip content={link.href || link.description || link.key} relationship={'label'}>
            <div>
              <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3} numberOfLines={1} block truncate>
                {link.href || link.description || link.key}
              </TypographyControl>
            </div>
          </Tooltip>
        </StackV2>
        <StackV2 direction="horizontal" alignItems="center" className={styles.rowActions}>
          <Tooltip content={strings.WorkspaceMenuRowActionsTooltipLabel} relationship={'label'}>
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
        <SiteMegaMenuLinkDetail
          link={link}
          spfxContext={spfxContext}
          locale={locale}
          showPriority={showPriority}
          allowImageMedia={allowImageMedia}
          onChange={onChange}
        />
      )}
    </StackV2>
  );
};

SiteMegaMenuLinkRow.displayName = 'SiteMegaMenuLinkRow';