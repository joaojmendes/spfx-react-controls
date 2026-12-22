import * as React from "react";
import { cx } from "@emotion/css";
import {
  Menu,
  MenuDivider,
  MenuItem,
  MenuList,
  MenuPopover,
  MenuTrigger,
  ToolbarButton,
  Tooltip,
} from "@fluentui/react-components";
import {
  ArrowAutofitHeight24Regular,
  ChevronDownRegular,
  Delete24Regular,
  SplitHorizontal24Regular,
  SplitVertical24Regular,
  TableAdd24Regular,
  TableCellsMerge24Regular,
  TableCellsSplit24Regular,
  TableDeleteColumn24Regular,
  TableDeleteRow24Regular,
  TableDismiss24Regular,
  TableInsertColumn24Regular,
  TableInsertRow24Regular,
  TableMoveAbove24Regular,
  TableMoveBelow24Regular,
} from "@fluentui/react-icons";
import { TypographyControl } from "../TypographyControl";
import {
  deleteTextControlTablePart,
  insertTextControlTableColumn,
  insertTextControlParagraphNextToTable,
  insertTextControlTableRow,
  mergeTextControlTableCells,
  splitTextControlTableCell,
} from "./textControlTableHelpers";
import { useTextControlStyles } from "./useTextControlStyles";
import { useTextControlStrings } from "../../hooks/useLocalizationStrings";

export type { TextControlTableCommandProps } from './ITextControlTableCommandProps';
import type { TextControlTableCommandProps } from './ITextControlTableCommandProps';

export type { TextControlTableSplitMenuProps } from './ITextControlTableSplitMenuProps';
import type { TextControlTableSplitMenuProps } from './ITextControlTableSplitMenuProps';

export type { TextControlTableMergeButtonProps } from './ITextControlTableMergeButtonProps';
import type { TextControlTableMergeButtonProps } from './ITextControlTableMergeButtonProps';

const renderTableMenuTrigger = (
  styles: ReturnType<typeof useTextControlStyles>,
  label: string,
  icon: React.ReactElement,
): React.ReactElement => (
  <ToolbarButton
    appearance="transparent"
    className={cx(styles.toolbarButton, styles.toolbarMenuButton)}
    icon={icon}
    aria-label={label}
    title={label}
  >
    <ChevronDownRegular />
  </ToolbarButton>
);

export const TextControlTableInsertMenu: React.FC<
  TextControlTableCommandProps
> = ({ editor }) => {
  const styles = useTextControlStyles();
  const strings = useTextControlStrings();

  return (
    <Menu positioning="below-start" hasIcons>
      <MenuTrigger disableButtonEnhancement>
        {renderTableMenuTrigger(
          styles,
          strings.insertTableRowsOrColumns,
          <TableAdd24Regular />,
        )}
      </MenuTrigger>
      <MenuPopover className={styles.textMenuPopover}>
        <MenuList>
          <MenuItem
            icon={<TableInsertRow24Regular />}
            className={styles.textMenuItem}
            onClick={() => insertTextControlTableRow(editor, "before")}
          >
            <TypographyControl fontSize="s">
              {strings.insertRowAbove}
            </TypographyControl>
          </MenuItem>
          <MenuItem
            icon={<TableInsertRow24Regular />}
            className={styles.textMenuItem}
            onClick={() => insertTextControlTableRow(editor, "after")}
          >
            <TypographyControl fontSize="s">
              {strings.insertRowBelow}
            </TypographyControl>
          </MenuItem>
          <MenuDivider />
          <MenuItem
            icon={<TableInsertColumn24Regular />}
            className={styles.textMenuItem}
            onClick={() => insertTextControlTableColumn(editor, "before")}
          >
            <TypographyControl fontSize="s">
              {strings.insertColumnLeft}
            </TypographyControl>
          </MenuItem>
          <MenuItem
            icon={<TableInsertColumn24Regular />}
            className={styles.textMenuItem}
            onClick={() => insertTextControlTableColumn(editor, "after")}
          >
            <TypographyControl fontSize="s">
              {strings.insertColumnRight}
            </TypographyControl>
          </MenuItem>
        </MenuList>
      </MenuPopover>
    </Menu>
  );
};

TextControlTableInsertMenu.displayName = "TextControlTableInsertMenu";

export const TextControlTableDeleteMenu: React.FC<
  TextControlTableCommandProps
> = ({ editor }) => {
  const styles = useTextControlStyles();
  const strings = useTextControlStrings();

  return (
    <Menu positioning="below-start" hasIcons>
      <MenuTrigger disableButtonEnhancement>
        {renderTableMenuTrigger(
          styles,
          strings.deleteTableContent,
          <TableDismiss24Regular />,
        )}
      </MenuTrigger>
      <MenuPopover className={styles.textMenuPopover}>
        <MenuList>
          <MenuItem
            icon={<TableDeleteRow24Regular />}
            className={styles.textMenuItem}
            onClick={() => deleteTextControlTablePart(editor, "row")}
          >
            <TypographyControl fontSize="s">
              {strings.deleteRow}
            </TypographyControl>
          </MenuItem>
          <MenuItem
            icon={<TableDeleteColumn24Regular />}
            className={styles.textMenuItem}
            onClick={() => deleteTextControlTablePart(editor, "column")}
          >
            <TypographyControl fontSize="s">
              {strings.deleteColumn}
            </TypographyControl>
          </MenuItem>
          <MenuDivider />
          <MenuItem
            icon={<TableDismiss24Regular />}
            className={styles.textMenuItem}
            onClick={() => deleteTextControlTablePart(editor, "table")}
          >
            <TypographyControl fontSize="s">
              {strings.deleteTable}
            </TypographyControl>
          </MenuItem>
        </MenuList>
      </MenuPopover>
    </Menu>
  );
};

TextControlTableDeleteMenu.displayName = "TextControlTableDeleteMenu";

export const TextControlTableDeleteButton: React.FC<
  TextControlTableCommandProps
> = ({ editor }) => {
  const styles = useTextControlStyles();
  const strings = useTextControlStrings();

  return (
    <Tooltip content={strings.deleteTable} relationship="label">
      <ToolbarButton
        appearance="transparent"
        className={styles.toolbarButton}
        icon={<Delete24Regular />}
        aria-label={strings.deleteTable}
        title={strings.deleteTable}
        onClick={() => deleteTextControlTablePart(editor, "table")}
      />
    </Tooltip>
  );
};

TextControlTableDeleteButton.displayName = "TextControlTableDeleteButton";

export const TextControlTableParagraphMenu: React.FC<
  TextControlTableCommandProps
> = ({ editor }) => {
  const styles = useTextControlStyles();
  const strings = useTextControlStrings();

  return (
    <Menu positioning="below-start" hasIcons>
      <MenuTrigger disableButtonEnhancement>
        {renderTableMenuTrigger(
          styles,
          strings.addTextOutsideTable,
          <ArrowAutofitHeight24Regular />,
        )}
      </MenuTrigger>
      <MenuPopover className={styles.textMenuPopover}>
        <MenuList>
          <MenuItem
            icon={<TableMoveAbove24Regular />}
            className={styles.textMenuItem}
            onClick={() =>
              insertTextControlParagraphNextToTable(editor, "before")
            }
          >
            <TypographyControl fontSize="s">
              {strings.addEmptyLineBefore}
            </TypographyControl>
          </MenuItem>
          <MenuItem
            icon={<TableMoveBelow24Regular />}
            className={styles.textMenuItem}
            onClick={() =>
              insertTextControlParagraphNextToTable(editor, "after")
            }
          >
            <TypographyControl fontSize="s">
              {strings.addEmptyLineAfter}
            </TypographyControl>
          </MenuItem>
        </MenuList>
      </MenuPopover>
    </Menu>
  );
};

TextControlTableParagraphMenu.displayName = "TextControlTableParagraphMenu";

export const TextControlTableSplitMenu: React.FC<
  TextControlTableSplitMenuProps
> = ({ editor, horizontalDisabled, verticalDisabled }) => {
  const styles = useTextControlStyles();
  const strings = useTextControlStrings();

  return (
    <Menu positioning="below-start" hasIcons>
      <MenuTrigger disableButtonEnhancement>
        {renderTableMenuTrigger(
          styles,
          strings.splitMergedCell,
          <TableCellsSplit24Regular />,
        )}
      </MenuTrigger>
      <MenuPopover className={styles.textMenuPopover}>
        <MenuList>
          <MenuItem
            icon={<SplitHorizontal24Regular />}
            className={styles.textMenuItem}
            disabled={horizontalDisabled}
            onClick={() => splitTextControlTableCell(editor, "horizontal")}
          >
            <TypographyControl fontSize="s">
              {strings.splitCellHorizontally}
            </TypographyControl>
          </MenuItem>
          <MenuItem
            icon={<SplitVertical24Regular />}
            className={styles.textMenuItem}
            disabled={verticalDisabled}
            onClick={() => splitTextControlTableCell(editor, "vertical")}
          >
            <TypographyControl fontSize="s">
              {strings.splitCellVertically}
            </TypographyControl>
          </MenuItem>
        </MenuList>
      </MenuPopover>
    </Menu>
  );
};

TextControlTableSplitMenu.displayName = "TextControlTableSplitMenu";

export const TextControlTableMergeButton: React.FC<
  TextControlTableMergeButtonProps
> = ({ editor, disabled }) => {
  const styles = useTextControlStyles();
  const strings = useTextControlStrings();

  return (
    <Tooltip content={strings.mergeSelectedCells} relationship="label">
      <ToolbarButton
        appearance="transparent"
        className={styles.toolbarButton}
        icon={<TableCellsMerge24Regular />}
        aria-label={strings.mergeSelectedCells}
        title={strings.mergeSelectedCells}
        disabled={disabled}
        onClick={() => mergeTextControlTableCells(editor)}
      />
    </Tooltip>
  );
};

TextControlTableMergeButton.displayName = "TextControlTableMergeButton";
