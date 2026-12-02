/* ─── Navigation Props ─── */

/**
 * A single navigation item.
 * Items with `children` render as collapsible categories;
 * leaf items render as clickable nav links.
 */
export interface INavItem {
  /** Unique key that identifies this item. Used as the `value` in FluentUI Nav. */
  key: string;
  /** Display label for the item. */
  name: string;
  /** Optional FluentUI icon rendered before the label. */
  icon?: React.ReactElement;
  /**
   * Navigation target.
   * When provided together with `onNavigate`, the callback receives this value
   * so the consumer can use any routing library (e.g. React Router `navigate`).
   */
  href?: string;
  /** When `true` the item is rendered in a disabled state. */
  disabled?: boolean;
  /**
   * When `true`, the item acts as a non-interactive section header.
   * Its `children` are rendered as top-level `NavItem` elements below the header
   * (matching the FluentUI 9 `NavSectionHeader` pattern).
   *
   * When `false` (default), items with `children` render as collapsible
   * `NavCategory` groups.
   */
  isSectionHeader?: boolean;
  /**
   * Nested items — they will render as `NavSubItem` elements inside
   * a collapsible `NavCategory`.
   * Only one level of nesting is supported (FluentUI Nav limitation).
   */
  children?: INavItem[];
}

/**
 * Configuration for the AppItem rendered at the top of the NavDrawer body.
 */
export interface INavAppItem {
  /** Display name for the app. */
  name: string;
  /** Optional icon rendered before the name. */
  icon?: React.ReactElement;
  /**
   * When provided, renders a clickable `AppItem` with `href`.
   * Otherwise renders a non-interactive `AppItemStatic`.
   */
  href?: string;
}

export interface INavigationProps {
  /** The data-driven list of navigation items. */
  items: INavItem[];

  /* ── NavDrawer props ── */

  /**
   * Controls whether the NavDrawer is open (visible).
   * @default true
   */
  open?: boolean;
  /**
   * Default open state for uncontrolled usage.
   */
  defaultOpen?: boolean;
  /**
   * Drawer type — `'inline'` renders side-by-side with content,
   * `'overlay'` renders on top.
   * @default 'inline'
   */
  drawerType?: 'inline' | 'overlay';
  /**
   * Drawer size.
   * @default 'small'
   */
  size?: 'small' | 'medium' | 'large' | 'full';
  /**
   * App identity shown at the top of the NavDrawer body (before nav items).
   * Renders an `AppItem` (clickable, with href) or `AppItemStatic`.
   */
  appItem?: INavAppItem;
  /**
   * Custom content rendered inside `NavDrawerHeader`.
   * Typically a `<Hamburger />` toggle button.
   */
  header?: React.ReactNode;
  /**
   * Custom content rendered inside `NavDrawerFooter`.
   */
  footer?: React.ReactNode;

  /* ── Common Nav props ── */

  /**
   * Controlled selected item key.
   * Mutually exclusive with `defaultSelectedKey`.
   */
  selectedKey?: string;
  /**
   * Default selected item key (uncontrolled).
   * Mutually exclusive with `selectedKey`.
   */
  defaultSelectedKey?: string;
  /**
   * Controlled selected category key.
   * When a category contains the selected sub-item, pass the category key here
   * so FluentUI highlights the closed category header too.
   */
  selectedCategoryKey?: string;
  /**
   * Callback invoked when a nav item (leaf) is selected.
   * Perfect for wiring up React Router's `useNavigate()`:
   *
   * ```tsx
   * const navigate = useNavigate();
   * <Navigation items={items} onNavigate={(key, href) => href && navigate(href)} />
   * ```
   */
  onNavigate?: (key: string, href?: string) => void;
  /**
   * Whether multiple category groups can be open at the same time.
   * @default true
   */
  multiple?: boolean;
  /**
   * Vertical density of the nav and its children.
   * @default 'medium'
   */
  density?: 'small' | 'medium';
  /**
   * Category keys that are open by default (uncontrolled).
   */
  defaultOpenCategories?: string[];
  /**
   * Controlled open categories.
   */
  openCategories?: string[];
  /**
   * Callback raised when a category is toggled open / closed.
   */
  onCategoryToggle?: (categoryKey: string) => void;
  /** Additional CSS class name applied to the root element. */
  className?: string;
  /** Inline styles applied to the root element. */
  style?: React.CSSProperties;
}
