import * as React from 'react';

export interface IChoiceGroupOption {
  /** Unique key for the option. */
  key: string;
  /** Label displayed below the tile. */
  text: string;
  /**
   * Iconify icon id (e.g. `"fluent:grid-20-regular"`) **or** a React element.
   * Takes precedence over `imageUrl` unless `preferImage` is `true`.
   */
  icon?: string | React.ReactNode;
  /** URL of an image to display inside the tile. */
  imageUrl?: string;
  /** When both `icon` and `imageUrl` are set, `true` forces the image. */
  preferImage?: boolean;
  /** Disables this individual option. */
  disabled?: boolean;
}

export interface IChoiceGroupProps {
  /** The list of options to render. */
  options: IChoiceGroupOption[];
  /** The key of the currently selected option. */
  selectedKey?: string;
  /** Fires when the user selects a different option. */
  onChange?: (key: string, option: IChoiceGroupOption) => void;
  /** Label rendered above the grid. */
  label?: string;
  /**
   * Fixed width for each tile (px or CSS string).
   * @default 140
   */
  tileWidth?: number | string;
  /**
   * Fixed height for each tile (px or CSS string).
   * @default 120
   */
  tileHeight?: number | string;
  /** Disables all options. */
  disabled?: boolean;
  /** Additional class name(s) on the root element. */
  className?: string;
  style?: React.CSSProperties;
}
