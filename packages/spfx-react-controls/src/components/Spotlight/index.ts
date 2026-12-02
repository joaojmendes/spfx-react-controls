// Main component
export { Spotlight } from './Spotlight';

// Sub-components (for compound usage: Spotlight.Root, Spotlight.Search, etc.)
export { SpotlightRoot } from './SpotlightRoot';
export { SpotlightSearch } from './SpotlightSearch';
export { SpotlightAction } from './SpotlightAction';
export { SpotlightActionsGroup } from './SpotlightActionsGroup';
export { SpotlightActionsList } from './SpotlightActionsList';
export { SpotlightEmpty } from './SpotlightEmpty';
export { SpotlightFooter } from './SpotlightFooter';

// Store, hooks, utilities, and Jotai atoms
export {
  createSpotlightStore,
  createSpotlight,
  spotlightStore,
  spotlightActions,
  spotlight,
  openSpotlight,
  closeSpotlight,
  toggleSpotlight,
  useSpotlight,
  useSpotlightShortcut,
  openedAtom,
  selectedAtom,
  listIdAtom,
  queryAtom,
  registeredActionsAtom,
  closeOnActionTriggerAtom,
  onQueryChangeCallbackAtom,
} from './useSpotlight';

export { defaultSpotlightFilter, isActionsGroup, limitActions } from './defaultSpotlightFilter';

// Types
export type {
  ISpotlightProps,
  ISpotlightRootProps,
  ISpotlightSearchProps,
  ISpotlightActionProps,
  ISpotlightActionsGroupProps,
  ISpotlightActionsListProps,
  ISpotlightEmptyProps,
  ISpotlightFooterProps,
  ISpotlightActionData,
  ISpotlightActionGroupData,
  SpotlightActions,
  SpotlightFilterFunction,
  ISpotlightState,
  SpotlightStore,
  SpotlightControlActions,
} from './ISpotlightProps';
