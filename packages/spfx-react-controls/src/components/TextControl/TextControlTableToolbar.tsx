import * as React from "react";
import { cx } from "@emotion/css";
import {
  Portal,
  Toolbar,
  ToolbarDivider,
  tokens,
} from "@fluentui/react-components";
import { Stack } from "../Stack";
import { TextControlTableAlternativeTextDialog } from "./TextControlTableAlternativeTextDialog";
import {
  TextControlTableAccentPicker,
  TextControlTableCellFillPicker,
} from "./TextControlTableFormattingControls";
import { TextControlTableBordersMenu } from "./TextControlTableBordersMenu";
import {
  TextControlTableAccessibilityMenu,
  TextControlTableAlignmentMenu,
  TextControlTableCellAlignmentPicker,
} from "./TextControlTableLayoutControls";
import {
  TextControlTableDeleteButton,
  TextControlTableDeleteMenu,
  TextControlTableInsertMenu,
  TextControlTableMergeButton,
  TextControlTableParagraphMenu,
  TextControlTableSplitMenu,
} from "./TextControlTableStructureControls";
import { TextControlTableStylePicker } from "./TextControlTableStylePicker";
import type { TextControlTableToolbarProps } from "./TextControlTableToolbar.types";
import { useTextControlStyles } from "./useTextControlStyles";
import { useTextControlTableState } from "./useTextControlTableState";
import { useTextControlTableToolbarPositioning } from "./useTextControlTableToolbarPositioning";
import { useTextControlStrings } from "../../hooks/useLocalizationStrings";

export const TextControlTableToolbar: React.FC<
  TextControlTableToolbarProps
> = ({ editor, className, style, toolbarContent }) => {
  const styles = useTextControlStyles();
  const strings = useTextControlStrings();
  const tableState = useTextControlTableState(editor);
  const positioning = useTextControlTableToolbarPositioning(editor);
  const [alternativeTextOpen, setAlternativeTextOpen] = React.useState(false);

  return (
    <>
      <Portal>
        <Toolbar
          ref={positioning.toolbarRef}
          size="small"
          aria-label={strings.tableFormatting}
          aria-hidden={!positioning.visible}
          data-text-control-table-toolbar=""
          className={cx(
            styles.toolbar,
            styles.contextualTableToolbar,
            className,
          )}
          style={{ ...style, ...positioning.style }}
        >
          <Stack
            direction="horizontal"
            alignItems="center"
            gap={tokens.spacingHorizontalXXS}
            className={styles.toolbarViewport}
          >
            <TextControlTableStylePicker
              editor={editor}
              value={tableState.style}
            />
            <TextControlTableAccentPicker
              editor={editor}
              value={tableState.accent}
            />
            <TextControlTableBordersMenu
              editor={editor}
              value={tableState.borderStyle}
              weight={tableState.borderWeight}
              lineStyle={tableState.borderLineStyle}
              color={tableState.borderColor}
            />
            <TextControlTableCellFillPicker
              editor={editor}
              value={tableState.cellFill}
            />
            <ToolbarDivider />
            <TextControlTableInsertMenu editor={editor} />
            <TextControlTableDeleteMenu editor={editor} />
            <TextControlTableParagraphMenu editor={editor} />
            <ToolbarDivider />
            <TextControlTableSplitMenu
              editor={editor}
              horizontalDisabled={!tableState.canSplitCellHorizontally}
              verticalDisabled={!tableState.canSplitCellVertically}
            />
            <TextControlTableMergeButton
              editor={editor}
              disabled={!tableState.canMergeCells}
            />
            <TextControlTableCellAlignmentPicker
              editor={editor}
              horizontal={tableState.cellHorizontalAlignment}
              vertical={tableState.cellVerticalAlignment}
            />
            <TextControlTableAlignmentMenu
              editor={editor}
              value={tableState.alignment}
            />
            <TextControlTableAccessibilityMenu
              editor={editor}
              firstRowHeader={tableState.firstRowHeader}
              firstColumnHeader={tableState.firstColumnHeader}
              onAlternativeText={() => setAlternativeTextOpen(true)}
            />
            {toolbarContent}
            <ToolbarDivider />
            <TextControlTableDeleteButton editor={editor} />
          </Stack>
        </Toolbar>
      </Portal>
      <TextControlTableAlternativeTextDialog
        editor={editor}
        open={alternativeTextOpen}
        value={tableState.alternativeText}
        onClose={() => setAlternativeTextOpen(false)}
      />
    </>
  );
};

TextControlTableToolbar.displayName = "TextControlTableToolbar";
