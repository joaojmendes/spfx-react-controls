import * as React from "react";
import {
  Overflow,
  OverflowItem,
  mergeClasses,
} from "@fluentui/react-components";
import { Stack } from "../stack";
import { useMegaMenuStrings } from "../../hooks/useLocalizationStrings";
import {
  DEFAULT_MEGA_MENU_MOBILE_BREAKPOINT,
  DEFAULT_MEGA_MENU_PANEL_MAX_HEIGHT,
  DEFAULT_MEGA_MENU_PANEL_WIDTH,
} from "./MegaMenu.constants";
import type {
  IMegaMenuItem,
  IMegaMenuProps,
  IMegaMenuStyles,
} from "./IMegaMenuProps";
import { isMegaMenuItemSelected } from "./MegaMenu.helpers";
import { MegaMenuMobileDrawer } from "./MegaMenuMobileDrawer";
import { MegaMenuOverflowMenu } from "./MegaMenuOverflowMenu";
import { MegaMenuTrigger } from "./MegaMenuTrigger";
import { useMegaMenuStyles } from "./useMegaMenuStyles";

const hasSlotStyles = (
  styles?: React.CSSProperties | IMegaMenuStyles,
): styles is IMegaMenuStyles =>
  Boolean(
    styles &&
      typeof styles === "object" &&
      ("root" in styles ||
        "desktopNav" in styles ||
        "mobileNav" in styles ||
        "panel" in styles ||
        "drawer" in styles),
  );

export const MegaMenu: React.FC<IMegaMenuProps> = ({
  items,
  brand,
  actions,
  selectedKey,
  defaultSelectedKey,
  onItemSelect,
  onLinkSelect,
  className,
  styles: customStyles,
  ariaLabel,
  mobileMenuLabel,
  closeMobileMenuLabel,
  overflowMenuLabel,
  panelWidth = DEFAULT_MEGA_MENU_PANEL_WIDTH,
  panelMaxHeight = DEFAULT_MEGA_MENU_PANEL_MAX_HEIGHT,
  mobileBreakpoint = DEFAULT_MEGA_MENU_MOBILE_BREAKPOINT,
  triggerAppearance = "subtle",
  triggerShape = "rounded",
  triggerSize = "medium",
  popoverProps,
  renderTrigger,
  renderPanel,
  renderSection,
  renderLink,
}) => {
  const localizedStrings = useMegaMenuStrings();
  const classes = useMegaMenuStyles(mobileBreakpoint);
  const [internalSelectedKey, setInternalSelectedKey] =
    React.useState(defaultSelectedKey);

  const slotStyles = hasSlotStyles(customStyles) ? customStyles : undefined;
  const rootStyles = slotStyles
    ? slotStyles.root
    : (customStyles as React.CSSProperties | undefined);

  const visibleItems = React.useMemo(
    () => items.filter((item: IMegaMenuItem) => item.visible !== false),
    [items],
  );

  const resolvedSelectedKey = selectedKey ?? internalSelectedKey;
  const resolvedAriaLabel = ariaLabel ?? localizedStrings.ariaLabel;
  const resolvedMobileMenuLabel =
    mobileMenuLabel ?? localizedStrings.mobileMenuLabel;
  const resolvedCloseMobileMenuLabel =
    closeMobileMenuLabel ?? localizedStrings.closeMobileMenuLabel;
  const resolvedOverflowMenuLabel =
    overflowMenuLabel ?? localizedStrings.overflowMenuLabel;

  const updateSelectedKey = React.useCallback(
    (key: string): void => {
      if (selectedKey === undefined) {
        setInternalSelectedKey(key);
      }
    },
    [selectedKey],
  );

  const handleItemSelect = React.useCallback(
    (item: IMegaMenuItem, event: React.MouseEvent<HTMLElement>): void => {
      updateSelectedKey(item.key);
      onItemSelect?.(item, event);
    },
    [onItemSelect, updateSelectedKey],
  );

  const handleLinkSelect = React.useCallback<NonNullable<IMegaMenuProps["onLinkSelect"]>>(
    (item, parentItem, event) => {
      updateSelectedKey(item.key);
      onLinkSelect?.(item, parentItem, event);
    },
    [onLinkSelect, updateSelectedKey],
  );

  return (
    <Stack
      className={mergeClasses(classes.root, className)}
      style={rootStyles}
    >
      <Stack
        direction="horizontal"
        alignItems="center"
        gap="m"
        role="navigation"
        aria-label={resolvedAriaLabel}
        className={classes.desktopNav}
        style={slotStyles?.desktopNav}
      >
        {brand && <Stack className={classes.brand}>{brand}</Stack>}

        <Overflow padding={0}>
          <Stack
            direction="horizontal"
            alignItems="center"
            className={classes.desktopItems}
          >
            {visibleItems.map((item) => {
              const itemSelected = isMegaMenuItemSelected(
                item,
                resolvedSelectedKey,
              );
              const overflowPriority =
                item.overflowPriority ?? (itemSelected ? 2 : 1);

              return (
                <OverflowItem
                  key={item.key}
                  id={item.key}
                  priority={overflowPriority}
                >
                  <Stack
                    direction="horizontal"
                    alignItems="center"
                    className={classes.overflowItem}
                  >
                    <MegaMenuTrigger
                      item={item}
                      styles={classes}
                      selectedKey={resolvedSelectedKey}
                      isSelected={itemSelected}
                      triggerAppearance={triggerAppearance}
                      triggerShape={triggerShape}
                      triggerSize={triggerSize}
                      panelWidth={panelWidth}
                      panelMaxHeight={panelMaxHeight}
                      panelStyles={slotStyles?.panel}
                      popoverProps={popoverProps}
                      onItemSelect={handleItemSelect}
                      onLinkSelect={handleLinkSelect}
                      renderTrigger={renderTrigger}
                      renderPanel={renderPanel}
                      renderSection={renderSection}
                      renderLink={renderLink}
                    />
                  </Stack>
                </OverflowItem>
              );
            })}

            <MegaMenuOverflowMenu
              items={visibleItems}
              styles={classes}
              selectedKey={resolvedSelectedKey}
              overflowMenuLabel={resolvedOverflowMenuLabel}
              panelWidth={panelWidth}
              panelMaxHeight={panelMaxHeight}
              panelStyles={slotStyles?.panel}
              onItemSelect={handleItemSelect}
              onLinkSelect={handleLinkSelect}
              renderPanel={renderPanel}
              renderSection={renderSection}
              renderLink={renderLink}
            />
          </Stack>
        </Overflow>

        {actions && (
          <Stack
            direction="horizontal"
            alignItems="center"
            gap="s"
            className={classes.desktopActions}
          >
            {actions}
          </Stack>
        )}
      </Stack>

      <MegaMenuMobileDrawer
        items={visibleItems}
        brand={brand}
        actions={actions}
        styles={classes}
        selectedKey={resolvedSelectedKey}
        mobileMenuLabel={resolvedMobileMenuLabel}
        closeMobileMenuLabel={resolvedCloseMobileMenuLabel}
        panelWidth={panelWidth}
        panelMaxHeight={panelMaxHeight}
        panelStyles={slotStyles?.panel}
        mobileNavStyles={slotStyles?.mobileNav}
        drawerStyles={slotStyles?.drawer}
        onItemSelect={handleItemSelect}
        onLinkSelect={handleLinkSelect}
        renderPanel={renderPanel}
        renderSection={renderSection}
        renderLink={renderLink}
      />
    </Stack>
  );
};

MegaMenu.displayName = "MegaMenu";

export default MegaMenu;
