import React, { useCallback } from "react";
import {
  NavCategory,
  NavCategoryItem,
  NavDrawer,
  NavDrawerBody,
  NavDrawerHeader,
  NavDrawerFooter,
  NavItem,
  NavSectionHeader,
  NavSubItem,
  NavSubItemGroup,
  AppItem,
  AppItemStatic,
} from "@fluentui/react-components";
import type { OnNavItemSelectData } from "@fluentui/react-components";

import type { INavigationProps, INavItem } from "./INavigationProps";

/**
 * A generic, data-driven navigation component built on the native FluentUI 9
 * `NavDrawer` component family.
 *
 * Renders a full `NavDrawer` with `NavDrawerHeader`, `NavDrawerBody`,
 * `NavDrawerFooter`, `AppItem` / `AppItemStatic`, and built-in drawer
 * open / close support. This matches the native FluentUI 9 sidebar
 * navigation pattern.
 *
 * @example
 * ```tsx
 * <Navigation
 *   open={isOpen}
 *   items={items}
 *   selectedKey="dashboard"
 *   header={<Hamburger onClick={() => setIsOpen(!isOpen)} />}
 *   appItem={{ name: 'My App', icon: <AppIcon /> }}
 *   footer={<Badge>v1.0</Badge>}
 *   onNavigate={(key, href) => navigate(href)}
 * />
 * ```
 */
export const Navigation: React.FC<INavigationProps> = React.memo(
  ({
    items,
    open = true,
    defaultOpen,
    drawerType = "inline",
    size = "small",
    appItem,
    header,
    footer,
    selectedKey,
    defaultSelectedKey,
    selectedCategoryKey,
    onNavigate,
    multiple = true,
    density = "medium",
    defaultOpenCategories,
    openCategories,
    onCategoryToggle,
    className,
    style,
  }) => {
    /* ── Build a flat lookup: key → INavItem ── */
    const itemMap = React.useMemo(() => {
      const map = new Map<string, INavItem>();
      const walk = (list: INavItem[]) => {
        for (const item of list) {
          map.set(item.key, item);
          if (item.children) walk(item.children);
        }
      };
      walk(items);
      return map;
    }, [items]);

    /* ── Handle item selection (Nav-level event) ──
       Single handler for ALL navigation. We intentionally do NOT put an
       onClick on each NavItem, and we do NOT render a raw href: both
       cause double navigation / lost navigation (Fluent fires
       onNavItemSelect only on selection change) and let the host page
       router (e.g. SharePoint) hijack the anchor. Navigation is driven
       purely by onNavigate -> react-router's navigate(). */
    const handleNavItemSelect = useCallback(
      (_: unknown, data: OnNavItemSelectData) => {
        if (!onNavigate) return;
        const navItem = itemMap.get(data.value as string);
        if (navItem) {
          onNavigate(data.value as string, navItem.href);
        }
      },
      [onNavigate, itemMap],
    );

    /* ── Handle category toggle ── */
    const handleCategoryToggle = useCallback(
      (_: unknown, data: OnNavItemSelectData) => {
        onCategoryToggle?.(data.value as string);
      },
      [onCategoryToggle],
    );

    /* ── Render a leaf NavItem ── */
    const renderNavItem = (item: INavItem) => (
      <NavItem
        key={item.key}
        value={item.key}
        icon={item.icon}
      >
        {item.name}
      </NavItem>
    );

    /* ── Render a category with sub-items ── */
    const renderCategory = (item: INavItem) => (
      <NavCategory key={item.key} value={item.key}>
        <NavCategoryItem icon={item.icon}>{item.name}</NavCategoryItem>
        <NavSubItemGroup>
          {item.children!.map((child) =>
            child.icon ? (
              <NavItem
                key={child.key}
                value={child.key}
                icon={child.icon}
              >
                {child.name}
              </NavItem>
            ) : (
              <NavSubItem
                key={child.key}
                value={child.key}
              >
                {child.name}
              </NavSubItem>
            ),
          )}
        </NavSubItemGroup>
      </NavCategory>
    );

    /* ── Render a section header group ── */
    const renderSection = (item: INavItem) => (
      <React.Fragment key={item.key}>
        <NavSectionHeader>{item.name}</NavSectionHeader>
        {item.children!.map((child) =>
          child.children && child.children.length > 0
            ? renderCategory(child)
            : renderNavItem(child),
        )}
      </React.Fragment>
    );

    /* ── Render all nav items ── */
    const renderItems = () =>
      items.map((item) => {
        if (item.isSectionHeader && item.children && item.children.length > 0) {
          return renderSection(item);
        }
        if (item.children && item.children.length > 0) {
          return renderCategory(item);
        }
        return renderNavItem(item);
      });

    /* ── Merge flexShrink:0 into consumer style so inline drawer
         doesn't get squeezed inside a flex parent ── */
    const drawerStyle = React.useMemo(
      () => ({ flexShrink: 0, ...style }),
      [style],
    );

    return (
      <NavDrawer
        open={open}
        defaultOpen={defaultOpen}
        type={drawerType}
        size={size}
        className={className}
        style={drawerStyle}
        selectedValue={selectedKey}
        defaultSelectedValue={defaultSelectedKey}
        selectedCategoryValue={selectedCategoryKey}
        multiple={multiple}
        density={density}
        defaultOpenCategories={defaultOpenCategories}
        openCategories={openCategories}
        onNavItemSelect={handleNavItemSelect}
        onNavCategoryItemToggle={handleCategoryToggle}
      >
        {header !== undefined && <NavDrawerHeader>{header}</NavDrawerHeader>}
        <NavDrawerBody>
          {appItem &&
            (appItem.href ? (
              <AppItem icon={appItem.icon} href={appItem.href}>
                {appItem.name}
              </AppItem>
            ) : (
              <AppItemStatic icon={appItem.icon}>
                {appItem.name}
              </AppItemStatic>
            ))}
          {renderItems()}
        </NavDrawerBody>
        {footer !== undefined && <NavDrawerFooter>{footer}</NavDrawerFooter>}
      </NavDrawer>
    );
  },
);

Navigation.displayName = "Navigation";
