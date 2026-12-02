import * as React from "react";
import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  Button,
  DrawerBody,
  DrawerHeader,
  DrawerHeaderTitle,
 
  OverlayDrawer,
  mergeClasses,
  tokens,
 
} from "@fluentui/react-components";
import {
  DismissRegular,
  NavigationRegular,
} from "@fluentui/react-icons";
import { Stack } from "../stack";
import { TypographyControl } from "../typographyControl";
import type {
  IMegaMenuItem,
  IMegaMenuProps,
} from "./IMegaMenuProps";
import type { IMegaMenuStyleClasses } from "./useMegaMenuStyles";
import {
  getExternalRel,
  getNodeText,
  hasMegaMenuPanel,
  isMegaMenuItemSelected,
} from "./MegaMenu.helpers";
import { MegaMenuPanel } from "./MegaMenuPanel";
import { useDismissOnWindowResize } from "./useDismissOnWindowResize";

export interface IMegaMenuMobileDrawerProps {
  items: IMegaMenuItem[];
  brand?: React.ReactNode;
  actions?: React.ReactNode;
  styles: IMegaMenuStyleClasses;
  selectedKey?: string;
  mobileMenuLabel: string;
  closeMobileMenuLabel: string;
  panelWidth: React.CSSProperties["width"];
  panelMaxHeight: React.CSSProperties["maxHeight"];
  panelStyles?: React.CSSProperties;
  mobileNavStyles?: React.CSSProperties;
  drawerStyles?: React.CSSProperties;
  onItemSelect: (
    item: IMegaMenuItem,
    event: React.MouseEvent<HTMLElement>,
  ) => void;
  onLinkSelect?: IMegaMenuProps["onLinkSelect"];
  renderPanel?: IMegaMenuProps["renderPanel"];
  renderSection?: IMegaMenuProps["renderSection"];
  renderLink?: IMegaMenuProps["renderLink"];
}

export const MegaMenuMobileDrawer: React.FC<IMegaMenuMobileDrawerProps> = ({
  items,
  brand,
  actions,
  styles,
  selectedKey,
  mobileMenuLabel,
  closeMobileMenuLabel,
  panelWidth,
  panelMaxHeight,
  panelStyles,
  mobileNavStyles,
  drawerStyles,
  onItemSelect,
  onLinkSelect,
  renderPanel,
  renderSection,
  renderLink,
}) => {
  const [open, setOpen] = React.useState(false);
  const close = React.useCallback((): void => setOpen(false), []);
  const openDrawer = React.useCallback((): void => setOpen(true), []);
  useDismissOnWindowResize(open, close);

  const handleOpenChange = React.useCallback(
    (_event: unknown, data: { open: boolean }): void => setOpen(data.open),
    [],
  );

  const handleLeafClick = React.useCallback(
    (item: IMegaMenuItem) =>
      (event: React.MouseEvent<HTMLElement>): void => {
        if (item.disabled) {
          event.preventDefault();
          return;
        }

        item.onClick?.(item, event);
        onItemSelect(item, event);
        close();
      },
    [close, onItemSelect],
  );

  const renderLeafItem = React.useCallback(
    (item: IMegaMenuItem): React.ReactNode => {
      const isSelected = isMegaMenuItemSelected(item, selectedKey);
      const label = item.text ?? getNodeText(item.text) ?? item.key;
      const content = (
        <Stack direction="horizontal" alignItems="center" gap="m">
          {item.icon}
          <TypographyControl
            fontSize="s"
            fontWeight={isSelected ? "semibold" : "regular"}
            numberOfLines={1}
          >
            {label}
          </TypographyControl>
          {item.badge}
        </Stack>
      );

      if (item.href && !item.disabled) {
        return (
          <Button
            key={item.key}
            href={item.href}
            target={item.target}
            rel={getExternalRel(item.target)}
            className={mergeClasses(styles.linkItem, styles.mobileLeaf)}
            aria-current={isSelected ? "page" : undefined}
            aria-label={item.ariaLabel}
            onClick={handleLeafClick(item)}
          >
            {content}
          </Button>
        );
      }

      return (
        <Button
          key={item.key}
          appearance="transparent"
          className={styles.mobileLeaf}
          disabled={item.disabled}
          aria-current={isSelected ? "page" : undefined}
          aria-label={item.ariaLabel}
          onClick={handleLeafClick(item)}
        >
          {content}
        </Button>
      );
    },
    [
      handleLeafClick,
      selectedKey,
      styles.linkItem,
      styles.mobileLeaf,
    ],
  );

  return (
    <>
      <Stack
        direction="horizontal"
        alignItems="center"
        justifyContent="space-between"
        gap="m"
        className={styles.mobileNav}
        style={mobileNavStyles}
      >
        <Stack className={styles.brand}>{brand}</Stack>
        <Stack direction="horizontal" alignItems="center" gap="s">
          {actions}
          <Button
            appearance="subtle"
            id="mega-menu-mobile-button"
            icon={<NavigationRegular color={tokens.colorNeutralForegroundOnBrand} />}
            className={styles.mobileMenuButton}
            
            aria-label={mobileMenuLabel}
            onClick={openDrawer}
          />
        </Stack>
      </Stack>

      <OverlayDrawer
        open={open}
        position="start"
        size="medium"
        className={styles.drawerSurface}
        style={drawerStyles}
        onOpenChange={handleOpenChange}
      >
        <DrawerHeader>
          <DrawerHeaderTitle
            action={
              <Button
                appearance="subtle"
                icon={<DismissRegular />}
                aria-label={closeMobileMenuLabel}
                onClick={close}
              />
            }
          >
            <TypographyControl fontSize="m" fontWeight="semibold">
              {mobileMenuLabel}
            </TypographyControl>
          </DrawerHeaderTitle>
        </DrawerHeader>
        <DrawerBody className={styles.drawerBody}>
          <Accordion collapsible multiple>
            {items.map((item) => {
              if (item.disabled || !hasMegaMenuPanel(item)) {
                return renderLeafItem(item);
              }

              const isSelected = isMegaMenuItemSelected(item, selectedKey);
              return (
                <AccordionItem key={item.key} value={item.key}>
                  <AccordionHeader
                    icon={item.icon}
                    expandIconPosition="end"
                  >
                    <TypographyControl
                      fontSize="s"
                      fontWeight={isSelected ? "semibold" : "regular"}
                    >
                      {item.text ?? item.key}
                    </TypographyControl>
                  </AccordionHeader>
                  <AccordionPanel className={styles.mobilePanel}>
                    <MegaMenuPanel
                      item={item}
                      styles={styles}
                      isMobile
                      isOverflowItem={false}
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
                  </AccordionPanel>
                </AccordionItem>
              );
            })}
          </Accordion>
        </DrawerBody>
      </OverlayDrawer>
    </>
  );
};
