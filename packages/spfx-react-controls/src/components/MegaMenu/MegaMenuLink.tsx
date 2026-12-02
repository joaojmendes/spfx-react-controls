import * as React from "react";
import {
  Button,
 
  mergeClasses,
} from "@fluentui/react-components";
import { Stack } from "../stack";
import { TypographyControl } from "../typographyControl";
import type {
  IMegaMenuItem,
  IMegaMenuLinkItem,
  IMegaMenuLinkRenderContext,
  IMegaMenuSection,
} from "./IMegaMenuProps";
import type { IMegaMenuStyleClasses } from "./useMegaMenuStyles";
import { getExternalRel, hasMegaMenuPanel } from "./MegaMenu.helpers";

export interface IMegaMenuLinkProps {
  item: IMegaMenuLinkItem;
  parentItem: IMegaMenuItem;
  section?: IMegaMenuSection;
  styles: IMegaMenuStyleClasses;
  isMobile: boolean;
  isOverflowItem: boolean;
  isSelected: boolean;
  depth?: number;
  close: () => void;
  onLinkSelect?: (
    item: IMegaMenuLinkItem,
    parentItem: IMegaMenuItem,
    event: React.MouseEvent<HTMLElement>,
  ) => void;
  renderLink?: (
    item: IMegaMenuLinkItem,
    defaultRender: () => React.ReactNode,
    context: IMegaMenuLinkRenderContext,
  ) => React.ReactNode;
}

export const MegaMenuLink: React.FC<IMegaMenuLinkProps> = ({
  item,
  parentItem,
  section,
  styles,
  isMobile,
  isOverflowItem,
  isSelected,
  depth = 0,
  close,
  onLinkSelect,
  renderLink,
}) => {
  const handleClick = React.useCallback(
    (event: React.MouseEvent<HTMLElement>): void => {
      if (item.disabled) {
        event.preventDefault();
        return;
      }

      item.onClick?.(item, event);
      onLinkSelect?.(item, parentItem, event);
      close();
    },
    [close, item, onLinkSelect, parentItem],
  );

  const context = React.useMemo<IMegaMenuLinkRenderContext>(
    () => ({
      isMobile,
      isOverflowItem,
      isSelected,
      hasPanel: hasMegaMenuPanel(parentItem),
      parentItem,
      section,
      depth,
      close,
    }),
    [
      close,
      depth,
      isMobile,
      isOverflowItem,
      isSelected,
      parentItem,
      section,
    ],
  );

  const defaultRender = React.useCallback((): React.ReactNode => {
    const linkBody =
      item.content ?? (
        <Stack
          direction="horizontal"
          alignItems="flex-start"
          gap="m"
          className={styles.linkContent}
        >
          {item.icon && (
            <Stack
              alignItems="center"
              justifyContent="center"
              className={styles.linkIcon}
              aria-hidden="true"
            >
              {item.icon}
            </Stack>
          )}

          <Stack gap="xs" className={styles.linkText}>
            {item.text && (
              <TypographyControl
                fontSize="s"
                fontWeight="semibold"
                numberOfLines={1}
              >
                {item.text}
              </TypographyControl>
            )}
            {item.description && (
              <TypographyControl
                className={styles.linkDescription}
                fontSize="xs"
                numberOfLines={2}
              >
                {item.description}
              </TypographyControl>
            )}
          </Stack>

          {item.badge && (
            <Stack className={styles.linkBadge}>{item.badge}</Stack>
          )}
        </Stack>
      );

    const className = mergeClasses(
      styles.linkItem,
      depth > 0 && styles.linkItemNested,
    );

    if (item.href && !item.disabled) {
      return (
        <Button     
          appearance="transparent"
          href={item.href}
          target={item.target}
          rel={getExternalRel(item.target)}
          className={className}
          aria-label={item.ariaLabel}
          onClick={handleClick}
        >
          {linkBody}
        </Button>
      );
    }

    return (
      <Button
        appearance="transparent"
        className={className}
        disabled={item.disabled}
        aria-label={item.ariaLabel}
        onClick={handleClick}
      >
        {linkBody}
      </Button>
    );
  }, [
    depth,
    handleClick,
    item,
    styles.linkBadge,
    styles.linkContent,
    styles.linkDescription,
    styles.linkIcon,
    styles.linkItem,
    styles.linkItemNested,
    styles.linkText,
  ]);

  const rendered = renderLink
    ? renderLink(item, defaultRender, context)
    : defaultRender();

  return (
    <Stack gap="xs">
      {rendered}
      {item.items?.map((child) => (
        <MegaMenuLink
          key={child.key}
          item={child}
          parentItem={parentItem}
          section={section}
          styles={styles}
          isMobile={isMobile}
          isOverflowItem={isOverflowItem}
          isSelected={isSelected}
          depth={depth + 1}
          close={close}
          onLinkSelect={onLinkSelect}
          renderLink={renderLink}
        />
      ))}
    </Stack>
  );
};
