// Copied from sharepoint-mega-menu@95de470e
// src/components/SharePointMegaMenu/PropertyFields/WorkspaceMenuItemsManager/WorkspaceMenuItemsManagerHost.tsx
// (the source WorkspaceMenuManager.tsx re-exports this host under the
// WorkspaceMenuManager name).
// Adaptations (imports only, behavior preserved):
// - Components renamed WorkspaceMenuItemsManager* -> SiteMegaMenu*.
// - Private locale bundle replaced by the global useSiteMegaMenuStrings() hook;
//   the source getLocalizedText(key, fallback) lookups now read the additive
//   global keys (English values preserve the exact source fallback literals).
// - manager.createMenuItem receives the strings bundle (global localization
//   architecture).
import * as React from 'react';
import { Button } from '@fluentui/react-components';
import type { Theme } from '@fluentui/react-components';
import { Icon } from '@iconify/react';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';
import { FluentUIProvider } from '../../FluentUIProvider';
import { StackV2 } from '../../Stack';
import { TypographyControl } from '../../TypographyControl';
import { useSiteMegaMenuStrings } from '../../../hooks/useLocalizationStrings';
import type { IWorkspaceMenuItemConfig } from '../models/IWorkspaceMenuItemConfig';
import type { IWorkspaceMenuManagerProps } from '../models/IWorkspaceMenuManagerProps';
import { useWorkspaceMenuStyles } from '../hooks/useWorkspaceMenuStyles';
import { useUtils } from '../hooks/useUtils';
import { SiteMegaMenuActionsField } from './SiteMegaMenuActionsField';
import { SiteMegaMenuBrandField } from './SiteMegaMenuBrandField';
import { SiteMegaMenuEmptyPlaceholder } from './SiteMegaMenuEmptyPlaceholder';
import { SiteMegaMenuItemRow } from './SiteMegaMenuItemRow';
import { SiteMegaMenuOptionsField } from './SiteMegaMenuOptionsField';

const SiteMegaMenuManagerContent: React.FC<IWorkspaceMenuManagerProps> = ({
  config,
  defaultBrandTitle,
  spfxContext,
  locale,
  theme,
  onChange,
}) => {
  const strings = useSiteMegaMenuStrings();
  const { styles } = useWorkspaceMenuStyles();
  const { manager } = useUtils();
  const [items, setItems] = React.useState<IWorkspaceMenuItemConfig[]>(config.items ?? []);
  const configRef = React.useRef(config);
  configRef.current = config;
  const [autoExpandKeys, setAutoExpandKeys] = React.useState<string[]>([]);
  const itemsRef = React.useRef<IWorkspaceMenuItemConfig[]>(items);
  itemsRef.current = items;

  React.useEffect(() => {
    setItems(config.items ?? []);
  }, [config.items]);

  const commit = React.useCallback(
    (updated: IWorkspaceMenuItemConfig[]): void => {
      itemsRef.current = updated;
      setItems(updated);
      const nextConfig = { ...configRef.current, items: updated };
      configRef.current = nextConfig;
      onChange(nextConfig);
    },
    [onChange],
  );

  const handleAdd = React.useCallback((): void => {
    const nextItem = manager.createMenuItem(strings);
    const updated = [...itemsRef.current, nextItem];
    setAutoExpandKeys((previous) => previous.concat(nextItem.key));
    commit(updated);
  }, [commit, manager, strings]);

  const handleDelete = React.useCallback(
    (key: string): void => {
      const updated = itemsRef.current.filter((item) => item.key !== key);
      commit(updated);
    },
    [commit],
  );

  const handleMoveUp = React.useCallback(
    (key: string): void => {
      const index = itemsRef.current.findIndex((item) => item.key === key);
      if (index <= 0) return;
      commit(arrayMove(itemsRef.current, index, index - 1));
    },
    [commit],
  );

  const handleMoveDown = React.useCallback(
    (key: string): void => {
      const index = itemsRef.current.findIndex((item) => item.key === key);
      if (index < 0 || index >= itemsRef.current.length - 1) return;
      commit(arrayMove(itemsRef.current, index, index + 1));
    },
    [commit],
  );

  const handleDetailChange = React.useCallback(
    (updatedItem: IWorkspaceMenuItemConfig): void => {
      commit(itemsRef.current.map((item) => (item.key === updatedItem.key ? updatedItem : item)));
    },
    [commit],
  );

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = React.useCallback(
    (event: DragEndEvent): void => {
      const { active, over } = event;
      if (!over || active.id === over.id) return;
      const oldIndex = itemsRef.current.findIndex((item) => item.key === active.id);
      const newIndex = itemsRef.current.findIndex((item) => item.key === over.id);
      if (oldIndex < 0 || newIndex < 0) return;
      commit(arrayMove(itemsRef.current, oldIndex, newIndex));
    },
    [commit],
  );

  return (
    <StackV2 direction="vertical" gap="m" className={styles.propertyPaneRoot}>
      <SiteMegaMenuBrandField
        brand={config.brand}
        defaultTitle={defaultBrandTitle}
        defaultImageUrl={spfxContext?.pageContext.web.logoUrl}
        theme={theme}
        spfxContext={spfxContext}
        locale={locale}
        onChange={(brand) => { const next = { ...configRef.current, brand }; configRef.current = next; onChange(next); }}
      />
      <SiteMegaMenuOptionsField options={config.options} onChange={(options) => { const next = { ...configRef.current, options }; configRef.current = next; onChange(next); }} />
      <SiteMegaMenuActionsField
        actions={config.actions}
        spfxContext={spfxContext}
        locale={locale}
        onChange={(actions) => { const next = { ...configRef.current, actions }; configRef.current = next; onChange(next); }}
      />
      <StackV2 gap="m" className={styles.propertyPaneCard}>
        <StackV2 direction="horizontal" alignItems="center" justifyContent="space-between" gap="m">
          <StackV2 gap="xs">
            <TypographyControl fontWeight="semibold">{strings.WorkspaceMenuItemsTitle}</TypographyControl>
            <TypographyControl fontSize="xs" className={styles.emptyText}>{strings.WorkspaceMenuItemsDescription}</TypographyControl>
          </StackV2>
          <Button appearance="outline" size="small" icon={<Icon icon="fluent:add-circle-16-regular" width={16} height={16} />} onClick={handleAdd}>
            {strings.WorkspaceMenuAddMenuLabel}
          </Button>
        </StackV2>
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={items.map((item) => item.key)} strategy={verticalListSortingStrategy}>
            <StackV2 direction="vertical" className={items.length > 0 ? styles.propertyPaneList : undefined}>
              {items.map((item, index) => (
                <SiteMegaMenuItemRow
                  key={item.key}
                  item={item}
                  index={index}
                  total={items.length}
                  defaultOpen={autoExpandKeys.indexOf(item.key) !== -1}
                  spfxContext={spfxContext}
                  locale={locale}
                  onDelete={handleDelete}
                  onMoveUp={handleMoveUp}
                  onMoveDown={handleMoveDown}
                  onDetailChange={handleDetailChange}
                />
              ))}
              {items.length === 0 && (
                <SiteMegaMenuEmptyPlaceholder
                  icon="fluent:panel-left-text-24-regular"
                  message={strings.WorkspaceMenuNoMenuItemsDefinedText}
                />
              )}
            </StackV2>
          </SortableContext>
        </DndContext>
      </StackV2>
    </StackV2>
  );
};

export const SiteMegaMenuManager: React.FC<IWorkspaceMenuManagerProps> = (props) => (
  <FluentUIProvider
    theme={props.theme as Theme}
    applicationName="workspace-menu-items-manager"
    targetDocument={document}
    applyStylesToPortals
    styles={{ backgroundColor: 'transparent' }}
  >
    <SiteMegaMenuManagerContent {...props} />
  </FluentUIProvider>
);

SiteMegaMenuManager.displayName = 'SiteMegaMenuManager';