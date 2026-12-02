import * as React from "react";
import { tokens } from "@fluentui/react-components";
import { Stack } from "../stack";
import { TypographyControl } from "../typographyControl";
import type {
  IMegaMenuItem,
  IMegaMenuLinkItem,
  IMegaMenuProps,
  IMegaMenuRenderContext,
  IMegaMenuSection,
  IMegaMenuSectionRenderContext,
} from "./IMegaMenuProps";
import type { IMegaMenuStyleClasses } from "./useMegaMenuStyles";
import {
  hasMegaMenuPanel,
  isMegaMenuLinkSelected,
} from "./MegaMenu.helpers";
import { MegaMenuLink } from "./MegaMenuLink";

export interface IMegaMenuPanelProps {
  item: IMegaMenuItem;
  styles: IMegaMenuStyleClasses;
  isMobile: boolean;
  isOverflowItem: boolean;
  selectedKey?: string;
  panelWidth: React.CSSProperties["width"];
  panelMaxHeight: React.CSSProperties["maxHeight"];
  panelStyles?: React.CSSProperties;
  close: () => void;
  onLinkSelect?: IMegaMenuProps["onLinkSelect"];
  renderPanel?: IMegaMenuProps["renderPanel"];
  renderSection?: IMegaMenuProps["renderSection"];
  renderLink?: IMegaMenuProps["renderLink"];
}

const renderText = (
  content: React.ReactNode,
  fontWeight?: "regular" | "semibold" | "bold",
): React.ReactNode =>
  content ? (
    <TypographyControl fontSize="s" fontWeight={fontWeight}>
      {content}
    </TypographyControl>
  ) : null;

export const MegaMenuPanel: React.FC<IMegaMenuPanelProps> = ({
  item,
  styles,
  isMobile,
  isOverflowItem,
  selectedKey,
  panelWidth,
  panelMaxHeight,
  panelStyles,
  close,
  onLinkSelect,
  renderPanel,
  renderSection,
  renderLink,
}) => {
  const renderLinkItem = React.useCallback(
    (
      link: IMegaMenuLinkItem,
      section: IMegaMenuSection | undefined,
    ): React.ReactNode => (
      <MegaMenuLink
        key={link.key}
        item={link}
        parentItem={item}
        section={section}
        styles={styles}
        isMobile={isMobile}
        isOverflowItem={isOverflowItem}
        isSelected={
          selectedKey ? isMegaMenuLinkSelected(link, selectedKey) : false
        }
        close={close}
        onLinkSelect={onLinkSelect}
        renderLink={renderLink}
      />
    ),
    [
      close,
      isMobile,
      isOverflowItem,
      item,
      onLinkSelect,
      renderLink,
      selectedKey,
      styles,
    ],
  );

  const renderSectionDefault = React.useCallback(
    (section: IMegaMenuSection): React.ReactNode => (
      <Stack key={section.key} gap="m" className={styles.panelSection}>
        {(section.title || section.description) && (
          <Stack gap="xs" className={styles.panelSectionHeader}>
            {renderText(section.title, "semibold")}
            {section.description && (
              <TypographyControl
                fontSize="xs"
                color={tokens.colorNeutralForeground3}
                numberOfLines={2}
              >
                {section.description}
              </TypographyControl>
            )}
          </Stack>
        )}

        {section.content}

        {section.items && section.items.length > 0 && (
          <Stack gap="xs" className={styles.linkList}>
            {section.items.map((link) => renderLinkItem(link, section))}
          </Stack>
        )}

        {section.footer}
      </Stack>
    ),
    [
      renderLinkItem,
      styles.linkList,
      styles.panelSection,
      styles.panelSectionHeader,
    ],
  );

  const renderSectionNode = React.useCallback(
    (section: IMegaMenuSection): React.ReactNode => {
      const context: IMegaMenuSectionRenderContext = {
        isMobile,
        isOverflowItem,
        isSelected: false,
        hasPanel: hasMegaMenuPanel(item),
        parentItem: item,
        close,
      };
      const defaultRender = () => renderSectionDefault(section);

      return renderSection ? (
        <React.Fragment key={section.key}>
          {renderSection(section, defaultRender, context)}
        </React.Fragment>
      ) : (
        defaultRender()
      );
    },
    [
      close,
      isMobile,
      isOverflowItem,
      item,
      renderSection,
      renderSectionDefault,
    ],
  );

  const defaultRender = React.useCallback((): React.ReactNode => {
    if (item.panel) {
      return (
        <Stack gap="l" className={styles.panelBody}>
          {item.panel}
          {item.panelFooter && (
            <Stack className={styles.panelFooter}>{item.panelFooter}</Stack>
          )}
        </Stack>
      );
    }

    return (
      <Stack gap="l" className={styles.panelBody}>
        {item.featuredContent && (
          <Stack className={styles.panelFeatured}>
            {item.featuredContent}
          </Stack>
        )}

        {item.sections && item.sections.length > 0 && (
          <Stack
            direction="horizontal"
            wrap
            gap="l"
            alignItems="flex-start"
            className={styles.panelSections}
          >
            {item.sections.map(renderSectionNode)}
          </Stack>
        )}

        {item.items && item.items.length > 0 && (
          <Stack gap="xs" className={styles.linkList}>
            {item.items.map((link) => renderLinkItem(link, undefined))}
          </Stack>
        )}

        {item.panelFooter && (
          <Stack className={styles.panelFooter}>{item.panelFooter}</Stack>
        )}
      </Stack>
    );
  }, [
    item.featuredContent,
    item.items,
    item.panel,
    item.panelFooter,
    item.sections,
    renderLinkItem,
    renderSectionNode,
    styles.linkList,
    styles.panelBody,
    styles.panelFeatured,
    styles.panelFooter,
    styles.panelSections,
  ]);

  const context = React.useMemo<IMegaMenuRenderContext>(
    () => ({
      isMobile,
      isOverflowItem,
      isSelected: false,
      hasPanel: hasMegaMenuPanel(item),
      close,
    }),
    [close, isMobile, isOverflowItem, item],
  );

  const body = renderPanel
    ? renderPanel(item, defaultRender, context)
    : defaultRender();

  return (
    <Stack
      style={{
        width: isMobile ? "100%" : panelWidth,
        maxHeight: isMobile ? undefined : panelMaxHeight,
        ...panelStyles,
      }}
    >
      {body}
    </Stack>
  );
};
