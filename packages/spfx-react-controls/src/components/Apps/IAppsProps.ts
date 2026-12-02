import * as React from 'react';

export enum AppsLayout {
  Tiles = 'tiles',
  List = 'list',
}

export type AppsDensity = 'compact' | 'comfortable';

export interface IAppItem {
  id: string;
  title: string;
  description?: string;
  linkUrl: string;
  /**
   * Falls back to the first letter of `title` when omitted.
   */
  icon?: React.ReactNode;
  /**
   * Iconify icon id (e.g. `"fluent:star-20-regular"`).
   * `imageUrl` takes precedence unless `preferIcon` is `true`.
   */
  iconifyIcon?: string;
  /**
   * Fluent UI token value or CSS colour string.
   * `imageUrl` takes precedence when both are set.
   */
  color?: string;
  /**
   * Takes precedence over `iconifyIcon` unless `preferIcon` is `true`.
   */
  imageUrl?: string;
  /**
   * When both `imageUrl` and `iconifyIcon` are defined:
   * `false` → show image (default), `true` → show icon.
   */
  preferIcon?: boolean;
  /** @default true */
  openInNewTab?: boolean;
}

export interface IAppsProps {
  /**
   * Consumers are responsible for persisting changes received via callbacks.
   */
  items: IAppItem[];
  /**
   * Always rendered first; cannot be removed or reordered by the user.
   */
  fixedItems?: IAppItem[];
  /** @default AppsLayout.Tiles */
  layout?: AppsLayout;
  /** Controls tile dimensions without affecting list rows. @default "comfortable" */
  density?: AppsDensity;
  /** @default true */
  showSettings?: boolean;
  /** @default true */
  showViewSelector?: boolean;
  onItemAdd?: (item: IAppItem) => void;
  onItemEdit?: (item: IAppItem) => void;
  /** Receives the item `id`. */
  onItemDelete?: (id: string) => void;
  /**
   * Receives the full reordered array; fixed items are never included.
   */
  onItemsReorder?: (items: IAppItem[]) => void;
  /**
   * Return `false` to suppress the default `window.open` navigation.
   */
  onAppClick?: (item: IAppItem) => void | boolean;
  // Additional class name(s) to apply to the root element.=> void | boolean;
  // Additional class name(s) to apply to the root element.
  className?: string;
}

/**
 * Imperative handle exposed via `ref` on the `Apps` component.
 * Allows programmatic activation of UI features even when their
 * corresponding props were set to `false`.
 */
export interface IAppsHandle {
  /** Open the settings dialog directly (also activates `showSettings` if it was `false`). */
  openSettings: () => void;
  /** Show the view-selector (overrides `showViewSelector={false}`). */
  activateViewSelector: () => void;
}
