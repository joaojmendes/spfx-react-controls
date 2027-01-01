// Copied from sharepoint-mega-menu@95de470e
// src/components/SharePointMegaMenu/PropertyFields/WorkspaceMenuItemsManager/WorkspaceMenuActionsField.tsx.
// Adaptations (imports only, behavior preserved):
// - Component renamed WorkspaceMenuActionsField -> SiteMegaMenuActionsField.
// - Private locale bundle replaced by the global useSiteMegaMenuStrings() hook;
//   the source getLocalizedText(key, fallback) lookups now read the additive
//   global keys (English values preserve the exact source fallback literals).
// - defaultWorkspaceMenuActions/createAction receive the strings bundle as a
//   parameter (global localization architecture).
/* eslint-disable @typescript-eslint/no-unused-vars */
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
import type { ISiteMegaMenuStrings } from '../../../models/ISiteMegaMenuStrings';
import type { IWorkspaceMenuActionConfig } from '../models/IWorkspaceMenuActionConfig';
import type { IWorkspaceMenuActionsFieldProps } from '../models/IWorkspaceMenuActionsFieldProps';
import { defaultWorkspaceMenuActions } from '../workspaceMenuDefaults';
import { useWorkspaceMenuStyles } from '../hooks/useWorkspaceMenuStyles';
import { createAction } from '../utils/workspaceMenuManagerUtils';
import { SiteMegaMenuActionRow } from './SiteMegaMenuActionRow';
import { SiteMegaMenuEmptyPlaceholder } from './SiteMegaMenuEmptyPlaceholder';

const REQUIRED_ACTION_KEYS = ['tools', 'settings'];

const isRequiredAction = (action: IWorkspaceMenuActionConfig): boolean =>
  REQUIRED_ACTION_KEYS.indexOf(action.actionKey || action.key) !== -1;

const normalizeRequiredAction = (
  defaultAction: IWorkspaceMenuActionConfig,
  configuredAction?: IWorkspaceMenuActionConfig,
): IWorkspaceMenuActionConfig => {
  const { isAvailable: _ignoredIsAvailable, key: _ignoredKey, actionKey: _ignoredActionKey, ...configuredBuiltInFields } = configuredAction ?? {};
  return {
    ...defaultAction,
    ...configuredBuiltInFields,
    key: defaultAction.key,
    actionKey: defaultAction.actionKey,
    isAvailable: true,
  };
};

const normalizeActions = (
  actions: IWorkspaceMenuActionConfig[] | undefined,
  strings: ISiteMegaMenuStrings,
): IWorkspaceMenuActionConfig[] => {
  const configured = actions ?? [];
  const defaults = defaultWorkspaceMenuActions(strings);
  const defaultsByCommand = new Map(defaults.map((action) => [action.actionKey || action.key, action]));
  const normalizedKeys = new Set<string>();

  const normalizedConfigured = configured.map((action): IWorkspaceMenuActionConfig => {
    const commandKey = action.actionKey || action.key;
    const defaultAction = defaultsByCommand.get(commandKey);
    if (!defaultAction) return action;

    normalizedKeys.add(commandKey);

    if (isRequiredAction(action)) {
      return normalizeRequiredAction(defaultAction, action);
    }

    return {
      ...defaultAction,
      ...action,
      key: defaultAction.key,
      actionKey: defaultAction.actionKey,
      isAvailable: action.isAvailable !== false,
    };
  });

  const missingDefaultActions = defaults.filter((action) => (
    normalizedKeys.has(action.actionKey || action.key) === false
  ));

  return normalizedConfigured.concat(missingDefaultActions);
};

export const SiteMegaMenuActionsField: React.FC<IWorkspaceMenuActionsFieldProps> = ({
  actions,
  spfxContext,
  locale,
  onChange,
}) => {
  const strings = useSiteMegaMenuStrings();
  const { styles } = useWorkspaceMenuStyles();
  const [managedActions, setManagedActions] = React.useState<IWorkspaceMenuActionConfig[]>(() => normalizeActions(actions, strings));
  const [autoExpandKeys, setAutoExpandKeys] = React.useState<string[]>([]);
  const actionsRef = React.useRef<IWorkspaceMenuActionConfig[]>(managedActions);
  actionsRef.current = managedActions;

  React.useEffect(() => {
    setManagedActions(normalizeActions(actions, strings));
  }, [actions, strings]);

  const commit = React.useCallback(
    (updated: IWorkspaceMenuActionConfig[]): void => {
      const normalized = normalizeActions(updated, strings);
      setManagedActions(normalized);
      onChange(normalized);
    },
    [onChange, strings],
  );

  const handleAdd = React.useCallback((): void => {
    const nextAction = createAction(strings);
    const updated = actionsRef.current.concat(nextAction);
    setAutoExpandKeys((previous) => previous.concat(nextAction.key));
    commit(updated);
  }, [commit, strings]);

  const handleDelete = React.useCallback(
    (key: string): void => {
      const action = actionsRef.current.find((current) => current.key === key);
      if (!action || isRequiredAction(action)) return;
      commit(actionsRef.current.filter((current) => current.key !== key));
    },
    [commit],
  );

  const handleMoveUp = React.useCallback(
    (key: string): void => {
      const index = actionsRef.current.findIndex((action) => action.key === key);
      if (index <= 0) return;
      commit(arrayMove(actionsRef.current, index, index - 1));
    },
    [commit],
  );

  const handleMoveDown = React.useCallback(
    (key: string): void => {
      const index = actionsRef.current.findIndex((action) => action.key === key);
      if (index < 0 || index >= actionsRef.current.length - 1) return;
      commit(arrayMove(actionsRef.current, index, index + 1));
    },
    [commit],
  );

  const handleChange = React.useCallback(
    (updatedAction: IWorkspaceMenuActionConfig): void => {
      commit(actionsRef.current.map((action) => (action.key === updatedAction.key ? updatedAction : action)));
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
      const oldIndex = actionsRef.current.findIndex((action) => action.key === active.id);
      const newIndex = actionsRef.current.findIndex((action) => action.key === over.id);
      if (oldIndex < 0 || newIndex < 0) return;
      commit(arrayMove(actionsRef.current, oldIndex, newIndex));
    },
    [commit],
  );

  return (
    <StackV2 gap="m" className={styles.propertyPaneCard}>
      <StackV2 direction="horizontal" alignItems="center"  justifyContent="space-between" gap="m" className={styles.actionsHeader}>
        <StackV2 gap="xs" className={styles.actionsHeaderText}>
          <TypographyControl fontWeight="semibold">{strings.WorkspaceMenuActionsTitle}</TypographyControl>
          <TypographyControl fontSize="xs" className={styles.actionsDescription}>{strings.WorkspaceMenuActionsDescription}</TypographyControl>
        </StackV2>
        <Button
          appearance="outline"
          size="small"
          className={styles.addActionButton}
          icon={<Icon icon="fluent:add-circle-16-regular" width={16} height={16} />}
          onClick={handleAdd}
        >
          {strings.WorkspaceMenuAddActionLabel}
        </Button>
      </StackV2>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={managedActions.map((action) => action.key)} strategy={verticalListSortingStrategy}>
          <StackV2 direction="vertical" className={managedActions.length > 0 ? styles.propertyPaneList : undefined}>
            {managedActions.map((action, index) => (
              <SiteMegaMenuActionRow
                key={action.key}
                action={action}
                index={index}
                total={managedActions.length}
                defaultOpen={autoExpandKeys.indexOf(action.key) !== -1}
                isRequiredAction={isRequiredAction(action)}
                spfxContext={spfxContext}
                locale={locale}
                onDelete={handleDelete}
                onMoveUp={handleMoveUp}
                onMoveDown={handleMoveDown}
                onChange={handleChange}
              />
            ))}
            {managedActions.length === 0 && (
              <SiteMegaMenuEmptyPlaceholder
                icon="fluent:apps-list-detail-24-regular"
                message={strings.WorkspaceMenuNoActionsDefinedText}
              />
            )}
          </StackV2>
        </SortableContext>
      </DndContext>
    </StackV2>
  );
};

SiteMegaMenuActionsField.displayName = 'SiteMegaMenuActionsField';