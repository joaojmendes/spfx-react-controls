// Copied from sharepoint-mega-menu@95de470e
// src/components/SharePointMegaMenu/PropertyFields/WorkspaceMenuItemsManager/WorkspaceMenuLinksField.tsx.
// Adaptations (imports only, behavior preserved):
// - Component renamed WorkspaceMenuLinksField -> SiteMegaMenuLinksField.
// - createAction receives the strings bundle (global localization architecture);
//   the source read the private locale bundle via import.
import * as React from 'react';
import { Button } from '@fluentui/react-components';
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
import { StackV2 } from '../../Stack';
import { TypographyControl } from '../../TypographyControl';
import { useSiteMegaMenuStrings } from '../../../hooks/useLocalizationStrings';
import type { IWorkspaceMenuLinkConfig } from '../models/IWorkspaceMenuLinkConfig';
import type { IWorkspaceMenuLinksFieldProps } from '../models/IWorkspaceMenuLinksFieldProps';
import { useWorkspaceMenuStyles } from '../hooks/useWorkspaceMenuStyles';
import { createLink } from '../utils/workspaceMenuManagerUtils';
import { SiteMegaMenuLinkRow } from './SiteMegaMenuLinkRow';

export const SiteMegaMenuLinksField: React.FC<IWorkspaceMenuLinksFieldProps> = ({
  title,
  links,
  emptyText,
  addText,
  spfxContext,
  locale,
  showPriority = false,
  allowImageMedia = false,
  onChange,
}) => {
  const strings = useSiteMegaMenuStrings();
  const { styles } = useWorkspaceMenuStyles();
  const safeLinks = links ?? [];
  const [autoExpandKeys, setAutoExpandKeys] = React.useState<string[]>([]);
  const linksRef = React.useRef<IWorkspaceMenuLinkConfig[]>(safeLinks);
  linksRef.current = safeLinks;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleAdd = React.useCallback((): void => {
    const nextLink = createLink('link', strings);
    setAutoExpandKeys((previous) => previous.concat(nextLink.key));
    onChange([...linksRef.current, nextLink]);
  }, [onChange, strings]);

  const handleDelete = React.useCallback(
    (key: string): void => onChange(linksRef.current.filter((link) => link.key !== key)),
    [onChange],
  );

  const handleMoveUp = React.useCallback(
    (key: string): void => {
      const index = linksRef.current.findIndex((link) => link.key === key);
      if (index <= 0) return;
      onChange(arrayMove(linksRef.current, index, index - 1));
    },
    [onChange],
  );

  const handleMoveDown = React.useCallback(
    (key: string): void => {
      const index = linksRef.current.findIndex((link) => link.key === key);
      if (index < 0 || index >= linksRef.current.length - 1) return;
      onChange(arrayMove(linksRef.current, index, index + 1));
    },
    [onChange],
  );

  const handleDragEnd = React.useCallback(
    (event: DragEndEvent): void => {
      const { active, over } = event;
      if (!over || active.id === over.id) return;
      const oldIndex = linksRef.current.findIndex((link) => link.key === active.id);
      const newIndex = linksRef.current.findIndex((link) => link.key === over.id);
      if (oldIndex < 0 || newIndex < 0) return;
      onChange(arrayMove(linksRef.current, oldIndex, newIndex));
    },
    [onChange],
  );

  return (
    <StackV2 gap="m" className={styles.propertyPaneCard}>
      <StackV2 direction="horizontal" alignItems="center" justifyContent="space-between" gap="m">
        <TypographyControl fontWeight="semibold">{title}</TypographyControl>
        <Button appearance="secondary" size="small" icon={<Icon icon="fluent-mdl2:add" width={16} height={16} />} onClick={handleAdd}>
          {addText}
        </Button>
      </StackV2>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={safeLinks.map((link) => link.key)} strategy={verticalListSortingStrategy}>
          <StackV2 direction="vertical" className={styles.propertyPaneList}>
            {safeLinks.map((link, index) => (
              <SiteMegaMenuLinkRow
                key={link.key}
                link={link}
                index={index}
                total={safeLinks.length}
                defaultOpen={autoExpandKeys.indexOf(link.key) !== -1}
                spfxContext={spfxContext}
                locale={locale}
                showPriority={showPriority}
                allowImageMedia={allowImageMedia}
                onDelete={handleDelete}
                onMoveUp={handleMoveUp}
                onMoveDown={handleMoveDown}
                onChange={(updatedLink) => onChange(linksRef.current.map((currentLink) => (currentLink.key === link.key ? updatedLink : currentLink)))}
              />
            ))}
          </StackV2>
        </SortableContext>
      </DndContext>
      {safeLinks.length === 0 && <TypographyControl className={styles.emptyText}>{emptyText}</TypographyControl>}
    </StackV2>
  );
};

SiteMegaMenuLinksField.displayName = 'SiteMegaMenuLinksField';