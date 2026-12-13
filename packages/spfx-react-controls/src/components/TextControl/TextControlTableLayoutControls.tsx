import * as React from "react";
import type { Editor } from "@tiptap/core";
import { cx } from "@emotion/css";
import {
  Button,
  Menu,
  MenuDivider,
  MenuItem,
  MenuItemCheckbox,
  MenuItemRadio,
  MenuList,
  MenuPopover,
  MenuTrigger,
  Popover,
  PopoverSurface,
  PopoverTrigger,
  ToolbarButton,
  Tooltip,
} from "@fluentui/react-components";
import {
  Accessibility24Regular,
  AlignBottom24Regular,
  AlignCenterHorizontal24Regular,
  AlignCenterVertical24Regular,
  AlignLeft24Regular,
  AlignRight24Regular,
  AlignTop24Regular,
  ChevronDownRegular,
  TableAltText24Regular,
  TableCellCenter24Regular,
  TableFreezeColumn24Regular,
  TableFreezeRow24Regular,
} from "@fluentui/react-icons";
import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import type {
  TextControlTableAlignment,
  TextControlTableCellHorizontalAlignment,
  TextControlTableCellVerticalAlignment,
} from "./TextControl.types";
import {
  applyTextControlCellAlignment,
  applyTextControlTableAlignment,
  toggleTextControlTableHeader,
} from "./textControlTableHelpers";
import { useTextControlStyles } from "./useTextControlStyles";
import { useTextControlStrings } from "../../hooks/useLocalizationStrings";

export interface TextControlTableCellAlignmentPickerProps {
  editor: Editor;
  horizontal: TextControlTableCellHorizontalAlignment;
  vertical: TextControlTableCellVerticalAlignment;
}

export interface TextControlTableAlignmentMenuProps {
  editor: Editor;
  value: TextControlTableAlignment;
}

export interface TextControlTableAccessibilityMenuProps {
  editor: Editor;
  firstRowHeader: boolean;
  firstColumnHeader: boolean;
  onAlternativeText: () => void;
}

interface CellAlignmentOption {
  horizontal: TextControlTableCellHorizontalAlignment;
  vertical: TextControlTableCellVerticalAlignment;
  label: string;
  icon: React.ReactElement;
}

interface TableAlignmentOption {
  value: TextControlTableAlignment;
  label: string;
  icon: React.ReactElement;
}

const TABLE_ALIGNMENT_GROUP = "table-alignment";
const TABLE_ACCESSIBILITY_GROUP = "table-headers";

const CELL_ALIGNMENT_OPTIONS: readonly CellAlignmentOption[] = [
  {
    horizontal: "left",
    vertical: "top",
    label: "Top left",
    icon: <AlignTop24Regular />,
  },
  {
    horizontal: "center",
    vertical: "top",
    label: "Top center",
    icon: <AlignTop24Regular />,
  },
  {
    horizontal: "right",
    vertical: "top",
    label: "Top right",
    icon: <AlignTop24Regular />,
  },
  {
    horizontal: "left",
    vertical: "middle",
    label: "Middle left",
    icon: <AlignCenterVertical24Regular />,
  },
  {
    horizontal: "center",
    vertical: "middle",
    label: "Middle center",
    icon: <AlignCenterVertical24Regular />,
  },
  {
    horizontal: "right",
    vertical: "middle",
    label: "Middle right",
    icon: <AlignCenterVertical24Regular />,
  },
  {
    horizontal: "left",
    vertical: "bottom",
    label: "Bottom left",
    icon: <AlignBottom24Regular />,
  },
  {
    horizontal: "center",
    vertical: "bottom",
    label: "Bottom center",
    icon: <AlignBottom24Regular />,
  },
  {
    horizontal: "right",
    vertical: "bottom",
    label: "Bottom right",
    icon: <AlignBottom24Regular />,
  },
];

const TABLE_ALIGNMENT_OPTIONS: readonly TableAlignmentOption[] = [
  { value: "left", label: "Align table left", icon: <AlignLeft24Regular /> },
  {
    value: "center",
    label: "Align table center",
    icon: <AlignCenterHorizontal24Regular />,
  },
  { value: "right", label: "Align table right", icon: <AlignRight24Regular /> },
];

export const TextControlTableCellAlignmentPicker: React.FC<
  TextControlTableCellAlignmentPickerProps
> = ({ editor, horizontal, vertical }) => {
  const styles = useTextControlStyles();
  const strings = useTextControlStrings();
  const cellAlignmentLabels: Record<string, string> = {
    "left-top": strings.topLeft,
    "center-top": strings.topCenter,
    "right-top": strings.topRight,
    "left-middle": strings.middleLeft,
    "center-middle": strings.middleCenter,
    "right-middle": strings.middleRight,
    "left-bottom": strings.bottomLeft,
    "center-bottom": strings.bottomCenter,
    "right-bottom": strings.bottomRight,
  };
  const [open, setOpen] = React.useState(false);

  const applyAlignment = (
    nextHorizontal: TextControlTableCellHorizontalAlignment,
    nextVertical: TextControlTableCellVerticalAlignment,
  ): void => {
    applyTextControlCellAlignment(editor, nextHorizontal, nextVertical);
    setOpen(false);
  };

  return (
    <Popover
      open={open}
      positioning="below-start"
      onOpenChange={(_event, data) => setOpen(data.open)}
    >
      <PopoverTrigger disableButtonEnhancement>
        <ToolbarButton
          appearance="transparent"
          className={cx(styles.toolbarButton, styles.toolbarMenuButton)}
          icon={<TableCellCenter24Regular />}
          aria-label={strings.cellAlignment}
          title={strings.cellAlignment}
        >
          <ChevronDownRegular />
        </ToolbarButton>
      </PopoverTrigger>
      <PopoverSurface className={styles.tableCellAlignmentPopover}>
        <Stack direction="vertical" gap="s">
          <TypographyControl fontSize="s" fontWeight="semibold">
            {strings.cellAlignment}
          </TypographyControl>
          <Stack
            className={styles.tableAlignmentGrid}
            aria-label={strings.cellAlignmentOptions}
          >
            {CELL_ALIGNMENT_OPTIONS.map((option) => {
              const selected =
                option.horizontal === horizontal &&
                option.vertical === vertical;
              return (
                <Tooltip
                  key={option.label}
                  content={
                    cellAlignmentLabels[
                      `${option.horizontal}-${option.vertical}`
                    ]
                  }
                  relationship="label"
                >
                  <Button
                    appearance={selected ? "primary" : "subtle"}
                    className={styles.tableAlignmentButton}
                    icon={option.icon}
                    aria-label={
                      cellAlignmentLabels[
                        `${option.horizontal}-${option.vertical}`
                      ]
                    }
                    aria-pressed={selected}
                    onClick={() =>
                      applyAlignment(option.horizontal, option.vertical)
                    }
                  />
                </Tooltip>
              );
            })}
          </Stack>
        </Stack>
      </PopoverSurface>
    </Popover>
  );
};

TextControlTableCellAlignmentPicker.displayName =
  "TextControlTableCellAlignmentPicker";

export const TextControlTableAlignmentMenu: React.FC<
  TextControlTableAlignmentMenuProps
> = ({ editor, value }) => {
  const styles = useTextControlStyles();
  const strings = useTextControlStrings();
  const tableAlignmentLabels: Record<TextControlTableAlignment, string> = {
    left: strings.alignTableLeft,
    center: strings.alignTableCenter,
    right: strings.alignTableRight,
  };
  const selected =
    TABLE_ALIGNMENT_OPTIONS.find((option) => option.value === value) ??
    TABLE_ALIGNMENT_OPTIONS[0];

  return (
    <Menu
      positioning="below-start"
      checkedValues={{ [TABLE_ALIGNMENT_GROUP]: [value] }}
      hasCheckmarks
      hasIcons
    >
      <MenuTrigger disableButtonEnhancement>
        <ToolbarButton
          appearance="transparent"
          className={cx(styles.toolbarButton, styles.toolbarMenuButton)}
          icon={selected.icon}
          aria-label={strings.tableAlignment}
          title={strings.tableAlignment}
        >
          <ChevronDownRegular />
        </ToolbarButton>
      </MenuTrigger>
      <MenuPopover className={styles.textMenuPopover}>
        <MenuList>
          {TABLE_ALIGNMENT_OPTIONS.map((option) => (
            <MenuItemRadio
              key={option.value}
              name={TABLE_ALIGNMENT_GROUP}
              value={option.value}
              icon={option.icon}
              className={styles.textMenuItem}
              onClick={() =>
                applyTextControlTableAlignment(editor, option.value)
              }
            >
              <TypographyControl fontSize="s">
                {tableAlignmentLabels[option.value]}
              </TypographyControl>
            </MenuItemRadio>
          ))}
        </MenuList>
      </MenuPopover>
    </Menu>
  );
};

TextControlTableAlignmentMenu.displayName = "TextControlTableAlignmentMenu";

export const TextControlTableAccessibilityMenu: React.FC<
  TextControlTableAccessibilityMenuProps
> = ({ editor, firstRowHeader, firstColumnHeader, onAlternativeText }) => {
  const styles = useTextControlStyles();
  const strings = useTextControlStrings();
  const checkedHeaders = [
    ...(firstRowHeader ? ["first-row"] : []),
    ...(firstColumnHeader ? ["first-column"] : []),
  ];

  return (
    <Menu
      positioning="below-end"
      checkedValues={{ [TABLE_ACCESSIBILITY_GROUP]: checkedHeaders }}
      hasCheckmarks
      hasIcons
    >
      <MenuTrigger disableButtonEnhancement>
        <ToolbarButton
          appearance="transparent"
          className={cx(styles.toolbarButton, styles.toolbarMenuButton)}
          icon={<Accessibility24Regular />}
          aria-label={strings.tableAccessibility}
          title={strings.tableAccessibility}
        >
          <ChevronDownRegular />
        </ToolbarButton>
      </MenuTrigger>
      <MenuPopover className={styles.textMenuPopover}>
        <MenuList>
          <MenuItemCheckbox
            name={TABLE_ACCESSIBILITY_GROUP}
            value="first-row"
            icon={<TableFreezeRow24Regular />}
            className={styles.textMenuItem}
            onClick={() => toggleTextControlTableHeader(editor, "row")}
          >
            <TypographyControl fontSize="s">
              {strings.firstRowHeader}
            </TypographyControl>
          </MenuItemCheckbox>
          <MenuItemCheckbox
            name={TABLE_ACCESSIBILITY_GROUP}
            value="first-column"
            icon={<TableFreezeColumn24Regular />}
            className={styles.textMenuItem}
            onClick={() => toggleTextControlTableHeader(editor, "column")}
          >
            <TypographyControl fontSize="s">
              {strings.firstColumnHeader}
            </TypographyControl>
          </MenuItemCheckbox>
          <MenuDivider />
          <MenuItem
            icon={<TableAltText24Regular />}
            className={styles.textMenuItem}
            onClick={onAlternativeText}
          >
            <TypographyControl fontSize="s">
              {strings.alternativeText}
            </TypographyControl>
          </MenuItem>
        </MenuList>
      </MenuPopover>
    </Menu>
  );
};

TextControlTableAccessibilityMenu.displayName =
  "TextControlTableAccessibilityMenu";
