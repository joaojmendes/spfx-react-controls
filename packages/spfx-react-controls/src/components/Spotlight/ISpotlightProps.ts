import * as React from 'react';
import { createStore } from 'jotai';

// ─── Action Data ────────────────────────────────────────────────────────

/** Data for a single spotlight action */
export interface ISpotlightActionData {
  /** Unique identifier for the action */
  id: string;
  /** Action label, used in default filter */
  label?: string;
  /** Action description, used in default filter */
  description?: string;
  /** Section displayed on the left side of the label (e.g. icon) */
  leftSection?: React.ReactNode;
  /** Section displayed on the right side of the label (e.g. hotkey badge) */
  rightSection?: React.ReactNode;
  /** Callback when the action is triggered */
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  /** Keywords for default filtering (not displayed) */
  keywords?: string | string[];
  /** Optional group this action belongs to */
  group?: string;
  /** Whether clicking this action closes the spotlight (overrides root prop) */
  closeSpotlightOnTrigger?: boolean;
}

/** Data for a group of spotlight actions */
export interface ISpotlightActionGroupData {
  /** Group label (displayed as section header) */
  group: string;
  /** Actions in this group */
  actions: ISpotlightActionData[];
}

/** Union type for flat or grouped actions */
export type SpotlightActions = ISpotlightActionData | ISpotlightActionGroupData;

// ─── Filter ─────────────────────────────────────────────────────────────

/** Custom filter function signature */
export type SpotlightFilterFunction = (
  query: string,
  actions: SpotlightActions[]
) => SpotlightActions[];

// ─── Component Props ────────────────────────────────────────────────────

/** Props for the SpotlightAction component */
export interface ISpotlightActionProps {
  /** Action label */
  label?: string;
  /** Action description */
  description?: string;
  /** Section displayed on the left side (e.g. icon) */
  leftSection?: React.ReactNode;
  /** Section displayed on the right side (e.g. hotkey) */
  rightSection?: React.ReactNode;
  /** Custom children override default layout */
  children?: React.ReactNode;
  /** Whether to highlight the search query in the label @default false */
  highlightQuery?: boolean;
  /** Highlight color (CSS color) @default tokens.colorPaletteYellowBackground2 */
  highlightColor?: string;
  /** Whether this action closes the spotlight when triggered */
  closeSpotlightOnTrigger?: boolean;
  /** Keywords for default filtering */
  keywords?: string | string[];
  /** Click handler */
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  /** Additional className */
  className?: string;
}

/** Props for the SpotlightActionsGroup component */
export interface ISpotlightActionsGroupProps {
  /** Group label displayed as a section header */
  label?: string;
  /** SpotlightAction components */
  children?: React.ReactNode;
  /** Additional className */
  className?: string;
}

/** Props for the SpotlightActionsList component */
export interface ISpotlightActionsListProps {
  /** SpotlightAction or SpotlightActionsGroup components */
  children?: React.ReactNode;
  /** Additional className */
  className?: string;
  /** Custom id for the actions list */
  id?: string;
}

/** Props for the SpotlightSearch component */
export interface ISpotlightSearchProps {
  /** Placeholder text for the search input */
  placeholder?: string;
  /** Size of the search input @default 'large' */
  size?: 'small' | 'medium' | 'large';
  /** Keyboard event handler */
  onKeyDown?: (event: React.KeyboardEvent<HTMLInputElement>) => void;
  /** Change event handler */
  onChange?: (value: string) => void;
  /** Additional className */
  className?: string;
}

/** Props for the SpotlightEmpty component */
export interface ISpotlightEmptyProps {
  /** Content to display when no results found */
  children?: React.ReactNode;
  /** Additional className */
  className?: string;
}

/** Props for the SpotlightFooter component */
export interface ISpotlightFooterProps {
  /** Footer content */
  children?: React.ReactNode;
  /** Additional className */
  className?: string;
}

/** Props for the SpotlightRoot component */
export interface ISpotlightRootProps {
  /** Spotlight store (for multiple instances) */
  store?: SpotlightStore;
  /** Controlled search query */
  query?: string;
  /** Called when query changes */
  onQueryChange?: (query: string) => void;
  /** Whether to clear search when spotlight closes @default true */
  clearQueryOnClose?: boolean;
  /** Keyboard shortcut(s) to open spotlight @default 'mod+K' */
  shortcut?: string | string[] | null;
  /** Tags to ignore when shortcut is triggered @default ['input', 'textarea', 'select'] */
  tagsToIgnore?: string[];
  /** Whether the spotlight is disabled (not rendered) */
  disabled?: boolean;
  /** Called when spotlight opens */
  onSpotlightOpen?: () => void;
  /** Called when spotlight closes */
  onSpotlightClose?: () => void;
  /** Forces opened state (useful for testing) */
  forceOpened?: boolean;
  /** Whether action triggers close the spotlight @default true */
  closeOnActionTrigger?: boolean;
  /** Max width of the spotlight dialog @default 600 */
  maxWidth?: number | string;
  /** Vertical offset from top of viewport @default 80 */
  yOffset?: number | string;
  /** Max height of the actions list @default 400 */
  maxHeight?: number | string;
  /** Whether the actions list should be scrollable @default true */
  scrollable?: boolean;
  /** Content (search, actions, footer, etc.) */
  children?: React.ReactNode;
  /** Additional className for the dialog surface */
  className?: string;
}

/** Props for the main composed Spotlight component */
export interface ISpotlightProps extends ISpotlightRootProps {
  /** Props passed to the SpotlightSearch component */
  searchProps?: ISpotlightSearchProps;
  /** Actions data */
  actions: SpotlightActions[];
  /** Custom filter function @default defaultSpotlightFilter */
  filter?: SpotlightFilterFunction;
  /** Content displayed when no actions match the filter */
  nothingFound?: React.ReactNode;
  /** Whether to highlight search query in action labels @default false */
  highlightQuery?: boolean;
  /** Maximum number of actions to display @default Infinity */
  limit?: number;
}

// ─── Store Types ────────────────────────────────────────────────────────

/** Internal spotlight state */
export interface ISpotlightState {
  /** Whether the spotlight is open */
  opened: boolean;
  /** Index of the currently selected action */
  selected: number;
  /** ID of the actions list element (for DOM queries) */
  listId: string;
  /** Current search query */
  query: string;
  /** Set of registered action IDs */
  registeredActions: Set<string>;
}

/** Jotai store instance for spotlight state management */
export type SpotlightStore = ReturnType<typeof createStore>;

/** Spotlight control actions (open, close, toggle) */
export interface SpotlightControlActions {
  /** Open the spotlight */
  open: () => void;
  /** Close the spotlight */
  close: () => void;
  /** Toggle the spotlight */
  toggle: () => void;
}
