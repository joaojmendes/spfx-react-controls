import * as React from "react";
import type { Editor } from "@tiptap/core";
import { cx } from "@emotion/css";
import {
  Popover,
  PopoverSurface,
  PopoverTrigger,
  ToolbarButton,
  Tooltip,
} from "@fluentui/react-components";
import { ChevronDownRegular, Color24Regular } from "@fluentui/react-icons";
import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import { TextControlTableColorSwatches } from "./TextControlTableColorSwatches";
import { TEXT_CONTROL_TABLE_ACCENT_COLORS } from "./textControlTableColors";
import type { TextControlTableAccent } from "./TextControl.types";
import {
  applyTextControlTableAccent,
  normalizeTextControlTableAccent,
} from "./textControlTableHelpers";
import { useTextControlStyles } from "./useTextControlStyles";
import { useTextControlStrings } from "../../hooks/useLocalizationStrings";

export interface TextControlTableAccentPickerProps {
  editor: Editor;
  value: TextControlTableAccent;
}

export const TextControlTableAccentPicker: React.FC<
  TextControlTableAccentPickerProps
> = ({ editor, value }) => {
  const styles = useTextControlStyles();
  const strings = useTextControlStrings();
  const [open, setOpen] = React.useState(false);

  const applyAccent = (selectedValue: string): void => {
    applyTextControlTableAccent(
      editor,
      normalizeTextControlTableAccent(selectedValue),
    );
    setOpen(false);
  };

  return (
    <Popover
      open={open}
      positioning="below-start"
      onOpenChange={(_event, data) => setOpen(data.open)}
    >
      <PopoverTrigger disableButtonEnhancement>
        <Tooltip content={strings.tableColor} relationship="label">
          <ToolbarButton
            appearance="transparent"
            className={cx(styles.toolbarButton, styles.toolbarMenuButton)}
            icon={<Color24Regular />}
            aria-label={strings.tableColor}
            title={strings.tableColor}
          >
            <ChevronDownRegular />
          </ToolbarButton>
        </Tooltip>
      </PopoverTrigger>
      <PopoverSurface
        className={styles.tableColorPopover}
        data-text-control-table-color-menu="accent"
      >
        <Stack direction="vertical" gap="s">
          <TypographyControl fontSize="s" fontWeight="semibold">
            {strings.themeColors}
          </TypographyControl>
          <TextControlTableColorSwatches
            ariaLabel={strings.tableThemeColors}
            colors={TEXT_CONTROL_TABLE_ACCENT_COLORS}
            columns={2}
            selectedValue={value}
            onSelect={applyAccent}
          />
        </Stack>
      </PopoverSurface>
    </Popover>
  );
};

TextControlTableAccentPicker.displayName = "TextControlTableAccentPicker";
