import * as React from "react";
import type { Editor } from "@tiptap/core";
import { cx } from "@emotion/css";
import {
  Menu,
  MenuPopover,
  MenuTrigger,
  ToolbarButton,
  tokens,
} from "@fluentui/react-components";
import { ChevronDownRegular, Table24Regular } from "@fluentui/react-icons";
import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import type { TextControlTableBorderStyle } from "./TextControl.types";
import { insertTextControlTable } from "./textControlTableHelpers";
import { useTextControlStyles } from "./useTextControlStyles";
import { useTextControlStrings } from "../../hooks/useLocalizationStrings";

export interface TextControlTablePickerProps {
  editor: Editor;
  disabled?: boolean;
  maxRows?: number;
  maxColumns?: number;
  defaultBorderStyle?: TextControlTableBorderStyle;
}

export const TextControlTablePicker: React.FC<TextControlTablePickerProps> = ({
  editor,
  disabled = false,
  maxRows = 8,
  maxColumns = 10,
  defaultBorderStyle,
}) => {
  const styles = useTextControlStyles();
  const strings = useTextControlStrings();
  const [hovered, setHovered] = React.useState({ rows: 0, columns: 0 });

  return (
    <Menu
      positioning="below-end"
      onOpenChange={(_, data) =>
        !data.open && setHovered({ rows: 0, columns: 0 })
      }
    >
      <MenuTrigger disableButtonEnhancement>
        <ToolbarButton
          appearance="transparent"
          className={cx(styles.toolbarButton, styles.toolbarMenuButton)}
          icon={<Table24Regular />}
          aria-label={strings.insertTable}
          title={strings.insertTable}
          disabled={disabled}
        >
          <ChevronDownRegular />
        </ToolbarButton>
      </MenuTrigger>
      <MenuPopover>
        <Stack
          direction="horizontal"
          wrap
          gap={tokens.spacingHorizontalXXS}
          className={styles.tableGrid}
          role="grid"
          aria-label={strings.insertTable}
        >
          {Array.from({ length: maxRows * maxColumns }, (_, index) => {
            const row = Math.floor(index / maxColumns) + 1;
            const column = (index % maxColumns) + 1;
            return (
              <button
                key={`${row}-${column}`}
                type="button"
                className={styles.tableCell}
                style={
                  row <= hovered.rows && column <= hovered.columns
                    ? { backgroundColor: tokens.colorBrandBackground2 }
                    : undefined
                }
                aria-label={strings.rowsByColumns
                  .replace("{0}", String(row))
                  .replace("{1}", String(column))}
                onMouseEnter={() => setHovered({ rows: row, columns: column })}
                onFocus={() => setHovered({ rows: row, columns: column })}
                onClick={() =>
                  insertTextControlTable(editor, {
                    rows: row,
                    columns: column,
                    borderStyle: defaultBorderStyle,
                  })
                }
              />
            );
          })}
        </Stack>
        <Stack padding="xs" aria-live="polite">
          <TypographyControl fontSize="s">
            {hovered.rows && hovered.columns
              ? `${hovered.rows} × ${hovered.columns}`
              : strings.selectTableSize}
          </TypographyControl>
        </Stack>
      </MenuPopover>
    </Menu>
  );
};

TextControlTablePicker.displayName = "TextControlTablePicker";
