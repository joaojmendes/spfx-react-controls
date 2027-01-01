// Copied from sharepoint-mega-menu@95de470e
// src/components/SharePointMegaMenu/PropertyFields/WorkspaceMenuItemsManager/WorkspaceMenuSectionsField.tsx.
// Adaptations (imports only, behavior preserved):
// - Component renamed WorkspaceMenuSectionsField -> SiteMegaMenuSectionsField.
// - Private locale bundle replaced by the global useSiteMegaMenuStrings() hook;
//   createSection receives the strings bundle (global localization
//   architecture).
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
import type { IWorkspaceMenuSectionConfig } from '../models/IWorkspaceMenuSectionConfig';
import type { IWorkspaceMenuSectionsFieldProps } from '../models/IWorkspaceMenuSectionsFieldProps';
import { useWorkspaceMenuStyles } from '../hooks/useWorkspaceMenuStyles';
import { createSection } from '../utils/workspaceMenuManagerUtils';
import { SiteMegaMenuSectionRow } from './SiteMegaMenuSectionRow';

export const SiteMegaMenuSectionsField: React.FC<IWorkspaceMenuSectionsFieldProps> = ({
  sections,
  spfxContext,
  locale,
  onChange,
}) => {
  const strings = useSiteMegaMenuStrings();
  const { styles } = useWorkspaceMenuStyles();
  const safeSections = sections ?? [];
  const [autoExpandKeys, setAutoExpandKeys] = React.useState<string[]>([]);
  const sectionsRef = React.useRef<IWorkspaceMenuSectionConfig[]>(safeSections);
  sectionsRef.current = safeSections;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleAdd = React.useCallback((): void => {
    const nextSection = createSection(strings);
    setAutoExpandKeys((previous) => previous.concat(nextSection.key));
    onChange([...sectionsRef.current, nextSection]);
  }, [onChange, strings]);

  const handleDelete = React.useCallback(
    (key: string): void => onChange(sectionsRef.current.filter((section) => section.key !== key)),
    [onChange],
  );

  const handleMoveUp = React.useCallback(
    (key: string): void => {
      const index = sectionsRef.current.findIndex((section) => section.key === key);
      if (index <= 0) return;
      onChange(arrayMove(sectionsRef.current, index, index - 1));
    },
    [onChange],
  );

  const handleMoveDown = React.useCallback(
    (key: string): void => {
      const index = sectionsRef.current.findIndex((section) => section.key === key);
      if (index < 0 || index >= sectionsRef.current.length - 1) return;
      onChange(arrayMove(sectionsRef.current, index, index + 1));
    },
    [onChange],
  );

  const handleDragEnd = React.useCallback(
    (event: DragEndEvent): void => {
      const { active, over } = event;
      if (!over || active.id === over.id) return;
      const oldIndex = sectionsRef.current.findIndex((section) => section.key === active.id);
      const newIndex = sectionsRef.current.findIndex((section) => section.key === over.id);
      if (oldIndex < 0 || newIndex < 0) return;
      onChange(arrayMove(sectionsRef.current, oldIndex, newIndex));
    },
    [onChange],
  );

  return (
    <StackV2 gap="m" className={styles.propertyPaneCard}>
      <StackV2 direction="horizontal" alignItems="center" justifyContent="space-between" gap="m">
        <TypographyControl fontWeight="semibold">{strings.WorkspaceMenuSectionsTitle}</TypographyControl>
        <Button appearance="secondary" size="small" icon={<Icon icon="fluent-mdl2:add" width={16} height={16} />} onClick={handleAdd}>
          {strings.WorkspaceMenuAddSectionLabel}
        </Button>
      </StackV2>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={safeSections.map((section) => section.key)} strategy={verticalListSortingStrategy}>
          <StackV2 direction="vertical" className={styles.propertyPaneList}>
            {safeSections.map((section, index) => (
              <SiteMegaMenuSectionRow
                key={section.key}
                section={section}
                index={index}
                total={safeSections.length}
                defaultOpen={autoExpandKeys.indexOf(section.key) !== -1}
                spfxContext={spfxContext}
                locale={locale}
                onDelete={handleDelete}
                onMoveUp={handleMoveUp}
                onMoveDown={handleMoveDown}
                onChange={(updatedSection) => onChange(sectionsRef.current.map((currentSection) => (currentSection.key === section.key ? updatedSection : currentSection)))}
              />
            ))}
          </StackV2>
        </SortableContext>
      </DndContext>
      {safeSections.length === 0 && <TypographyControl className={styles.emptyText}>{strings.WorkspaceMenuNoSectionsText}</TypographyControl>}
    </StackV2>
  );
};

SiteMegaMenuSectionsField.displayName = 'SiteMegaMenuSectionsField';