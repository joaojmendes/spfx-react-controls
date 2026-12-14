import * as React from "react";
import {
  Menu,
  MenuButton,
  MenuItem,
  MenuItemLink,
  MenuList,
  MenuPopover,
  MenuTrigger,
  Tooltip,
  mergeClasses,
  tokens,
  useIsOverflowItemVisible,
  useOverflowMenu,
} from "@fluentui/react-components";
import type { MenuProps } from "@fluentui/react-components";
import { MoreHorizontalRegular } from "@fluentui/react-icons";
import { TypographyControl } from "../TypographyControl";
import type { IMegaMenuItem, IMegaMenuProps } from "./IMegaMenuProps";
import type { IMegaMenuStyleClasses } from "./useMegaMenuStyles";
import {
  getExternalRel,
  getNodeText,
  hasMegaMenuPanel,
  isMegaMenuItemSelected,
} from "./MegaMenu.helpers";
import { MegaMenuPanel } from "./MegaMenuPanel";
import { useDismissOnWindowResize } from "./useDismissOnWindowResize";

export interface IMegaMenuOverflowMenuProps {
  items: IMegaMenuItem[];
  styles: IMegaMenuStyleClasses;
  selectedKey?: string;
  overflowMenuLabel: string;
  panelWidth: React.CSSProperties["width"];
  panelMaxHeight: React.CSSProperties["maxHeight"];
  panelStyles?: React.CSSProperties;
  onItemSelect: (
    item: IMegaMenuItem,
    event: React.MouseEvent<HTMLElement>,
  ) => void;
  onLinkSelect?: IMegaMenuProps["onLinkSelect"];
  renderPanel?: IMegaMenuProps["renderPanel"];
  renderSection?: IMegaMenuProps["renderSection"];
  renderLink?: IMegaMenuProps["renderLink"];
}

interface IMegaMenuOverflowItemProps extends IMegaMenuOverflowMenuProps {
  item: IMegaMenuItem;
}

const MegaMenuOverflowItem: React.FC<IMegaMenuOverflowItemProps> = ({
  item,
  styles,
  selectedKey,
  panelWidth,
  panelMaxHeight,
  panelStyles,
  onItemSelect,
  onLinkSelect,
  renderPanel,
  renderSection,
  renderLink,
}) => {
  const isVisible = useIsOverflowItemVisible(item.key);
  const hasPanel = hasMegaMenuPanel(item);
  const isSelected = isMegaMenuItemSelected(item, selectedKey);
  const [open, setOpen] = React.useState(false);
  const close = React.useCallback((): void => setOpen(false), []);
  useDismissOnWindowResize(open, close);

  const handleOpenChange = React.useCallback<
    NonNullable<MenuProps["onOpenChange"]>
  >((_event, data) => {
    setOpen(data.open);
  }, []);

  const handleClick = React.useCallback(
    (event: React.MouseEvent<HTMLElement>): void => {
      if (item.disabled) {
        event.preventDefault();
        return;
      }

      item.onClick?.(item, event);
      onItemSelect(item, event);
    },
    [item, onItemSelect],
  );

  if (isVisible) {
    return null;
  }

  const label = item.text ?? getNodeText(item.text) ?? item.key;

  if (!hasPanel) {
    if (item.href && !item.disabled) {
      return (
        <MenuItemLink
          key={item.key}
          href={item.href}
          target={item.target}
          rel={getExternalRel(item.target)}
          icon={item.icon}
          onClick={handleClick}
        >
          <TypographyControl
            fontSize="s"
            fontWeight={isSelected ? "semibold" : "regular"}
          >
            {label}
          </TypographyControl>
        </MenuItemLink>
      );
    }

    return (
      <MenuItem
        key={item.key}
        icon={item.icon}
        disabled={item.disabled}
        onClick={handleClick}
      >
        <TypographyControl
          fontSize="s"
          fontWeight={isSelected ? "semibold" : "regular"}
        >
          {label}
        </TypographyControl>
      </MenuItem>
    );
  }

  return (
    <Menu
      key={item.key}
      open={open}
      onOpenChange={handleOpenChange}
      positioning={{ position: "after", align: "start" }}
    >
      <MenuTrigger disableButtonEnhancement>
        <MenuItem icon={item.icon} disabled={item.disabled}>
          <TypographyControl
            fontSize="s"
            fontWeight={isSelected ? "semibold" : "regular"}
          >
            {label}
          </TypographyControl>
        </MenuItem>
      </MenuTrigger>
      <MenuPopover className={styles.overflowPanel}>
        <MegaMenuPanel
          item={item}
          styles={styles}
          isMobile={false}
          isOverflowItem
          selectedKey={selectedKey}
          panelWidth={panelWidth}
          panelMaxHeight={panelMaxHeight}
          panelStyles={panelStyles}
          close={close}
          onLinkSelect={onLinkSelect}
          renderPanel={renderPanel}
          renderSection={renderSection}
          renderLink={renderLink}
        />
      </MenuPopover>
    </Menu>
  );
};

export const MegaMenuOverflowMenu: React.FC<IMegaMenuOverflowMenuProps> = ({
  items,
  styles,
  selectedKey,
  overflowMenuLabel,
  panelWidth,
  panelMaxHeight,
  panelStyles,
  onItemSelect,
  onLinkSelect,
  renderPanel,
  renderSection,
  renderLink,
}) => {
  const { ref, overflowCount, isOverflowing } =
    useOverflowMenu<HTMLButtonElement>();
  const [open, setOpen] = React.useState(false);
  const close = React.useCallback((): void => setOpen(false), []);
  useDismissOnWindowResize(open, close);

  const handleOpenChange = React.useCallback<
    NonNullable<MenuProps["onOpenChange"]>
  >((_event, data) => {
    setOpen(data.open);
  }, []);

  const label = `${overflowCount} ${overflowMenuLabel}`;

  return (
    <Menu open={open} onOpenChange={handleOpenChange}>
      <MenuTrigger disableButtonEnhancement>
        <Tooltip content={label} relationship="label">
          <MenuButton
            ref={ref}
            appearance="transparent"
            className={mergeClasses(
              styles.overflowMenuButton,
              !isOverflowing && styles.overflowMenuButtonHidden,
            )}
            icon={
              <MoreHorizontalRegular
                color={tokens.colorNeutralForegroundOnBrand}
              />
            }
            aria-label={label}
            aria-hidden={!isOverflowing}
            tabIndex={isOverflowing ? undefined : -1}
          />
        </Tooltip>
      </MenuTrigger>
      <MenuPopover>
        <MenuList>
          {items.map((item) => (
            <MegaMenuOverflowItem
              key={item.key}
              item={item}
              items={items}
              styles={styles}
              selectedKey={selectedKey}
              overflowMenuLabel={overflowMenuLabel}
              panelWidth={panelWidth}
              panelMaxHeight={panelMaxHeight}
              panelStyles={panelStyles}
              onItemSelect={onItemSelect}
              onLinkSelect={onLinkSelect}
              renderPanel={renderPanel}
              renderSection={renderSection}
              renderLink={renderLink}
            />
          ))}
        </MenuList>
      </MenuPopover>
    </Menu>
  );
};
