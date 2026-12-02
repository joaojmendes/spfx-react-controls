import * as React from "react";
import {
  Button,
 
  Popover,
  PopoverSurface,
  PopoverTrigger,
  mergeClasses,
} from "@fluentui/react-components";
import type { PopoverProps } from "@fluentui/react-components";
import { ChevronDownRegular } from "@fluentui/react-icons";
import { Stack } from "../stack";
import { TypographyControl } from "../typographyControl";
import type {
  IMegaMenuItem,
  IMegaMenuProps,
  IMegaMenuRenderContext,
  MegaMenuTriggerAppearance,
  MegaMenuTriggerShape,
  MegaMenuTriggerSize,
} from "./IMegaMenuProps";
import type { IMegaMenuStyleClasses } from "./useMegaMenuStyles";
import {
 
  getNodeText,
  hasMegaMenuPanel,
} from "./MegaMenu.helpers";
import { MegaMenuPanel } from "./MegaMenuPanel";
import { useDismissOnWindowResize } from "./useDismissOnWindowResize";

export interface IMegaMenuTriggerProps {
  item: IMegaMenuItem;
  styles: IMegaMenuStyleClasses;
  selectedKey?: string;
  isSelected: boolean;
  isOverflowItem?: boolean;
  triggerAppearance: MegaMenuTriggerAppearance;
  triggerShape: MegaMenuTriggerShape;
  triggerSize: MegaMenuTriggerSize;
  panelWidth: React.CSSProperties["width"];
  panelMaxHeight: React.CSSProperties["maxHeight"];
  panelStyles?: React.CSSProperties;
  popoverProps?: Partial<Omit<PopoverProps, "children">>;
  onItemSelect: (
    item: IMegaMenuItem,
    event: React.MouseEvent<HTMLElement>,
  ) => void;
  onLinkSelect?: IMegaMenuProps["onLinkSelect"];
  renderTrigger?: IMegaMenuProps["renderTrigger"];
  renderPanel?: IMegaMenuProps["renderPanel"];
  renderSection?: IMegaMenuProps["renderSection"];
  renderLink?: IMegaMenuProps["renderLink"];
}

export const MegaMenuTrigger: React.FC<IMegaMenuTriggerProps> = ({
  item,
  styles,
  selectedKey,
  isSelected,
  isOverflowItem = false,
  triggerAppearance,
  triggerShape,
  triggerSize,
  panelWidth,
  panelMaxHeight,
  panelStyles,
  popoverProps,
  onItemSelect,
  onLinkSelect,
  renderTrigger,
  renderPanel,
  renderSection,
  renderLink,
}) => {
  const [open, setOpen] = React.useState(false);
  const hasPanel = hasMegaMenuPanel(item);
  const close = React.useCallback((): void => setOpen(false), []);
  useDismissOnWindowResize(open, close);

  const onOpenChange = React.useCallback<
    NonNullable<PopoverProps["onOpenChange"]>
  >(
    (event, data) => {
      setOpen(data.open);
      popoverProps?.onOpenChange?.(event, data);
    },
    [popoverProps],
  );

  const handleLeafClick = React.useCallback(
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

  const context = React.useMemo<IMegaMenuRenderContext>(
    () => ({
      isMobile: false,
      isOverflowItem,
      isSelected,
      hasPanel,
      close,
    }),
    [close, hasPanel, isOverflowItem, isSelected],
  );

  const renderTriggerBody = React.useCallback(
    (includeChevron: boolean): React.ReactNode => (
      <Stack
        direction="horizontal"
        alignItems="center"
        gap="xs"
        className={styles.triggerContent}
      >
        {item.text && (
          <TypographyControl
            className={styles.triggerText}
            fontSize="s"
            fontWeight={isSelected ? "semibold" : "regular"}
            block
            numberOfLines={1}
            truncate
            wrap={false}
          >
            {item.text}
          </TypographyControl>
        )}

        {includeChevron && (
          <Stack className={styles.triggerChevron} aria-hidden="true">
            <ChevronDownRegular />
          </Stack>
        )}
      </Stack>
    ),
    [
      isSelected,
      item.text,
      styles.triggerChevron,
      styles.triggerContent,
      styles.triggerText,
    ],
  );

  const defaultTrigger = React.useCallback((): React.ReactElement => {
    const className = mergeClasses(
      styles.trigger,
      isSelected && styles.triggerSelected,
    );
    const ariaLabel = item.ariaLabel ?? getNodeText(item.text);

    

    return (
      <Button
        appearance={triggerAppearance}
        shape={triggerShape}
        size={triggerSize}
        className={className}
        disabled={item.disabled}
        icon={item.icon}
        aria-label={ariaLabel}
        aria-expanded={hasPanel ? open : undefined}
        aria-current={!hasPanel && isSelected ? "page" : undefined}
        onClick={hasPanel ? undefined : handleLeafClick}
      >
        <Stack
          direction="horizontal"
          alignItems="center"
          gap="xs"
          className={styles.triggerContent}
        >
          {renderTriggerBody(hasPanel)}
          {item.badge}
        </Stack>
      </Button>
    );
  }, [
    handleLeafClick,
    hasPanel,
    isSelected,
    item.ariaLabel,
    item.badge,
    item.disabled,
    item.href,
    item.icon,
    item.target,
    item.text,
    open,
    renderTriggerBody,
    styles.topLink,
    styles.topLinkContent,
    styles.trigger,
    styles.triggerContent,
    styles.triggerIcon,
    styles.triggerSelected,
    triggerAppearance,
    triggerShape,
    triggerSize,
  ]);

  const trigger: React.ReactElement = renderTrigger
    ? renderTrigger(item, defaultTrigger, context)
    : defaultTrigger();

  if (!hasPanel) {
    return <>{trigger}</>;
  }

  return (
    <Popover
      {...popoverProps}
      open={open}
      onOpenChange={onOpenChange}
      positioning={
        popoverProps?.positioning ?? {
          position: "below",
          align: "start",
          offset: 4,
        }
      }
    >
      <PopoverTrigger disableButtonEnhancement>{trigger}</PopoverTrigger>
      <PopoverSurface className={styles.panelSurface}>
        <MegaMenuPanel
          item={item}
          styles={styles}
          isMobile={false}
          isOverflowItem={isOverflowItem}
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
      </PopoverSurface>
    </Popover>
  );
};
