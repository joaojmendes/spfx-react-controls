import type React from 'react';

/** Visual treatment of the accordion. */
export type AccordionAppearance = 'card' | 'subtle';

/** Density of the accordion headers and panels. */
export type AccordionSize = 'small' | 'medium' | 'large';

/** Identifier of an accordion item. */
export type AccordionUuid = string | number;

export interface IAccordionProps {
  /** `AccordionItem` elements. */
  children?: React.ReactNode;
  /**
   * Keep other items expanded when a new one is expanded.
   * @default false
   */
  allowMultipleExpanded?: boolean;
  /**
   * Allow collapsing the last remaining expanded item.
   * @default false
   */
  allowZeroExpanded?: boolean;
  /**
   * Uuids of the items expanded on mount.
   * @default []
   */
  preExpanded?: AccordionUuid[];
  /** Called with the uuids of the currently expanded items. */
  onChange?: (expandedUuids: string[]) => void;
  /**
   * Visual treatment.
   * @default 'card'
   */
  appearance?: AccordionAppearance;
  /**
   * Density of headers and panels.
   * @default 'medium'
   */
  size?: AccordionSize;
  /** Disables every item in the accordion. */
  disabled?: boolean;
  /** Additional CSS class applied to the root element. */
  className?: string;
  /** Inline style overrides applied to the root element. */
  style?: React.CSSProperties;
}

export interface IAccordionItemProps {
  /** Heading and panel of the item. */
  children?: React.ReactNode;
  /**
   * Stable identifier reported through `onChange`. Generated when omitted.
   */
  uuid?: AccordionUuid;
  /**
   * Forces the expanded state from the outside. Overrides the accordion state.
   * Warning: this can negatively impact accessibility — prefer `preExpanded`.
   */
  dangerouslySetExpanded?: boolean;
  /** Disables this item only. */
  disabled?: boolean;
  /** Additional CSS class applied to the item element. */
  className?: string;
  /** Inline style overrides applied to the item element. */
  style?: React.CSSProperties;
}

export interface IAccordionItemHeadingProps {
  /** Usually an `AccordionItemButton`. */
  children?: React.ReactNode;
  /**
   * Heading level used for the accessible heading element.
   * @default 3
   */
  'aria-level'?: number;
  /** Additional CSS class applied to the heading element. */
  className?: string;
  /** Inline style overrides applied to the heading element. */
  style?: React.CSSProperties;
}

export interface IAccordionItemButtonProps {
  /** Button content, typically the item title. */
  children?: React.ReactNode;
  /** Additional CSS class applied to the button element. */
  className?: string;
  /** Inline style overrides applied to the button element. */
  style?: React.CSSProperties;
}

export interface IAccordionItemPanelProps {
  /** Panel content. */
  children?: React.ReactNode;
  /** Additional CSS class applied to the panel element. */
  className?: string;
  /** Inline style overrides applied to the panel element. */
  style?: React.CSSProperties;
}

/** State passed to the `AccordionItemState` render prop. */
export interface IAccordionItemState {
  expanded: boolean;
  disabled: boolean;
}

export interface IAccordionItemStateProps {
  /** Render prop receiving the current item state. */
  children: (state: IAccordionItemState) => React.ReactNode;
}
