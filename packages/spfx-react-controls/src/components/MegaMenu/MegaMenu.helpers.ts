import * as React from "react";
import type {
  IMegaMenuItem,
  IMegaMenuLinkItem,
  IMegaMenuSection,
} from "./IMegaMenuProps";

export const hasMegaMenuPanel = (item: IMegaMenuItem): boolean =>
  Boolean(
    item.panel ||
      item.featuredContent ||
      item.panelFooter ||
      item.items?.length ||
      item.sections?.length,
  );

export const getNodeText = (node: React.ReactNode): string | undefined => {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }

  return undefined;
};

export const isMegaMenuLinkSelected = (
  link: IMegaMenuLinkItem,
  selectedKey: string,
): boolean => {
  if (link.key === selectedKey) {
    return true;
  }

  return (
    link.items?.some((child) => isMegaMenuLinkSelected(child, selectedKey)) ??
    false
  );
};

export const isMegaMenuItemSelected = (
  item: IMegaMenuItem,
  selectedKey?: string,
): boolean => {
  if (!selectedKey) {
    return false;
  }

  if (item.key === selectedKey) {
    return true;
  }

  if (item.items?.some((link) => isMegaMenuLinkSelected(link, selectedKey))) {
    return true;
  }

  return (
    item.sections?.some((section: IMegaMenuSection) =>
      section.items?.some((link) => isMegaMenuLinkSelected(link, selectedKey)),
    ) ?? false
  );
};

export const getExternalRel = (target?: string): string | undefined =>
  target === "_blank" ? "noreferrer" : undefined;
