import type {
  CSSProperties,
  MouseEvent,
  ReactElement,
  ReactNode,
} from "react";
import type { PopoverProps } from "@fluentui/react-components";

export type MegaMenuTriggerAppearance =
  | "primary"
  | "secondary"
  | "subtle"
  | "transparent"
  | "outline";

export type MegaMenuTriggerShape = "rounded" | "circular" | "square";
export type MegaMenuTriggerSize = "small" | "medium" | "large";

export interface IMegaMenuLinkItem {
  key: string;
  text?: ReactNode;
  description?: ReactNode;
  icon?: ReactElement;
  badge?: ReactNode;
  href?: string;
  target?: string;
  disabled?: boolean;
  ariaLabel?: string;
  content?: ReactNode;
  items?: IMegaMenuLinkItem[];
  data?: unknown;
  onClick?: (
    item: IMegaMenuLinkItem,
    event: MouseEvent<HTMLElement>,
  ) => void;
}

export interface IMegaMenuSection {
  key: string;
  title?: ReactNode;
  description?: ReactNode;
  content?: ReactNode;
  footer?: ReactNode;
  items?: IMegaMenuLinkItem[];
}

export interface IMegaMenuItem {
  key: string;
  text?: ReactNode;
  description?: ReactNode;
  icon?: ReactElement;
  badge?: ReactNode;
  href?: string;
  target?: string;
  disabled?: boolean;
  visible?: boolean;
  ariaLabel?: string;
  panel?: ReactNode;
  panelFooter?: ReactNode;
  featuredContent?: ReactNode;
  items?: IMegaMenuLinkItem[];
  sections?: IMegaMenuSection[];
  overflowPriority?: number;
  data?: unknown;
  onClick?: (
    item: IMegaMenuItem,
    event: MouseEvent<HTMLElement>,
  ) => void;
}

export interface IMegaMenuRenderContext {
  isMobile: boolean;
  isOverflowItem: boolean;
  isSelected: boolean;
  hasPanel: boolean;
  close: () => void;
}

export interface IMegaMenuLinkRenderContext extends IMegaMenuRenderContext {
  parentItem: IMegaMenuItem;
  section?: IMegaMenuSection;
  depth: number;
}

export interface IMegaMenuSectionRenderContext extends IMegaMenuRenderContext {
  parentItem: IMegaMenuItem;
}

export interface IMegaMenuStyles {
  root?: CSSProperties;
  desktopNav?: CSSProperties;
  mobileNav?: CSSProperties;
  panel?: CSSProperties;
  drawer?: CSSProperties;
}

export interface IMegaMenuProps {
  items: IMegaMenuItem[];
  brand?: ReactNode;
  actions?: ReactNode;
  selectedKey?: string;
  defaultSelectedKey?: string;
  onItemSelect?: (
    item: IMegaMenuItem,
    event: MouseEvent<HTMLElement>,
  ) => void;
  onLinkSelect?: (
    item: IMegaMenuLinkItem,
    parentItem: IMegaMenuItem,
    event: MouseEvent<HTMLElement>,
  ) => void;
  className?: string;
  styles?: CSSProperties | IMegaMenuStyles;
  ariaLabel?: string;
  mobileMenuLabel?: string;
  closeMobileMenuLabel?: string;
  overflowMenuLabel?: string;
  panelWidth?: CSSProperties["width"];
  panelMaxHeight?: CSSProperties["maxHeight"];
  mobileBreakpoint?: number;
  triggerAppearance?: MegaMenuTriggerAppearance;
  triggerShape?: MegaMenuTriggerShape;
  triggerSize?: MegaMenuTriggerSize;
  popoverProps?: Partial<Omit<PopoverProps, "children">>;
  renderTrigger?: (
    item: IMegaMenuItem,
    defaultRender: () => ReactElement,
    context: IMegaMenuRenderContext,
  ) => ReactElement;
  renderPanel?: (
    item: IMegaMenuItem,
    defaultRender: () => ReactNode,
    context: IMegaMenuRenderContext,
  ) => ReactNode;
  renderSection?: (
    section: IMegaMenuSection,
    defaultRender: () => ReactNode,
    context: IMegaMenuSectionRenderContext,
  ) => ReactNode;
  renderLink?: (
    item: IMegaMenuLinkItem,
    defaultRender: () => ReactNode,
    context: IMegaMenuLinkRenderContext,
  ) => ReactNode;
}
