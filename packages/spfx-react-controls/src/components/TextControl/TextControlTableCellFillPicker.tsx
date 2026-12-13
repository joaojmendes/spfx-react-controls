import * as React from "react";
import type { Editor } from "@tiptap/core";
import { cx } from "@emotion/css";
import {
  Button,
  Popover,
  PopoverSurface,
  PopoverTrigger,
  ToolbarButton,
  tokens,
  Tooltip,
} from "@fluentui/react-components";
import {
  ArrowResetRegular,
  ChevronDownRegular,
  ChevronRightRegular,
  ColorFill24Regular,
  ColorRegular,
} from "@fluentui/react-icons";
import { ChromeInputType, ColorPicker } from "../ColorPicker";
import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import { TextControlTableColorSwatches } from "./TextControlTableColorSwatches";
import {
  TEXT_CONTROL_TABLE_HIGHLIGHT_FILL_COLORS,
  TEXT_CONTROL_TABLE_THEME_FILL_COLORS,
} from "./textControlTableColors";
import type { TextControlTableCellFill } from "./TextControl.types";
import { useTextControlStyles } from "./useTextControlStyles";
import { useTextControlTableCellFillPicker } from "./useTextControlTableCellFillPicker";
import { useTextControlStrings } from "../../hooks/useLocalizationStrings";

export interface TextControlTableCellFillPickerProps {
  editor: Editor;
  value: TextControlTableCellFill;
}

const CUSTOM_COLOR_PICKER_WIDTH = 256;

export const TextControlTableCellFillPicker: React.FC<
  TextControlTableCellFillPickerProps
> = ({ editor, value }) => {
  const styles = useTextControlStyles();
  const strings = useTextControlStrings();
  const picker = useTextControlTableCellFillPicker(editor, value);

  return (
    <Popover
      open={picker.open}
      positioning="below-start"
      onOpenChange={(_event, data) => picker.handleOpenChange(data.open)}
    >
      <PopoverTrigger disableButtonEnhancement>
        <Tooltip content={strings.colorFill} relationship="label">
          <ToolbarButton
            appearance="transparent"
            className={cx(styles.toolbarButton, styles.toolbarMenuButton)}
            icon={
              <ColorFill24Regular
                style={{
                  color: picker.currentColor ?? tokens.colorNeutralForeground1,
                }}
              />
            }
            aria-label={strings.colorFill}
            title={strings.colorFill}
          >
            <ChevronDownRegular />
          </ToolbarButton>
        </Tooltip>
      </PopoverTrigger>
      <PopoverSurface
        className={styles.tableCellFillPopover}
        data-text-control-table-color-menu="fill"
      >
        {picker.view === "palette" ? (
          <Stack direction="vertical">
            <Button
              appearance="subtle"
              icon={<ArrowResetRegular />}
              className={styles.tableCellFillResetButton}
              onClick={() => picker.applyFill("none")}
            >
              <TypographyControl>{strings.resetToDefault}</TypographyControl>
            </Button>
            <Stack
              direction="vertical"
              gap="s"
              className={styles.tableCellFillSection}
              data-text-control-table-fill-section="theme"
            >
              <TypographyControl fontSize="s" fontWeight="semibold">
                {strings.themeColors}
              </TypographyControl>
              <TextControlTableColorSwatches
                ariaLabel={strings.cellFillThemeColors}
                colors={TEXT_CONTROL_TABLE_THEME_FILL_COLORS}
                columns={7}
                selectedValue={picker.currentColor ?? undefined}
                onSelect={picker.applyFill}
              />
            </Stack>
            <Stack
              direction="vertical"
              gap="s"
              className={styles.tableCellFillSection}
              data-text-control-table-fill-section="highlight"
            >
              <TypographyControl fontSize="s" fontWeight="semibold">
                {strings.highlightColors}
              </TypographyControl>
              <TextControlTableColorSwatches
                ariaLabel={strings.cellFillHighlightColors}
                colors={TEXT_CONTROL_TABLE_HIGHLIGHT_FILL_COLORS}
                columns={7}
                selectedValue={picker.currentColor ?? undefined}
                onSelect={picker.applyFill}
              />
            </Stack>
            <Button
              appearance="subtle"
              icon={<ColorRegular />}
              className={styles.tableCellFillCustomButton}
              onClick={picker.showCustomColors}
            >
              <Stack
                direction="horizontal"
                justifyContent="space-between"
                alignItems="center"
                width="100%"
              >
                <TypographyControl>
                  {strings.moreCustomColors}
                </TypographyControl>
                <ChevronRightRegular />
              </Stack>
            </Button>
          </Stack>
        ) : (
          <Stack direction="vertical" padding="m">
            <TypographyControl
              className={styles.colorPickerTitle}
              fontWeight="semibold"
            >
              {strings.colorFill}
            </TypographyControl>
            <Stack alignItems="center" paddingTop="s" paddingBottom="s">
              <ColorPicker.Chrome
                color={picker.customColor}
                onChange={picker.handleCustomColorChange}
                inputType={ChromeInputType.RGBA}
                showAlpha
                showEyeDropper
                width={CUSTOM_COLOR_PICKER_WIDTH}
              />
            </Stack>
            <Stack direction="horizontal" justifyContent="flex-end" gap="xs">
              <Button appearance="subtle" onClick={picker.showPalette}>
                <TypographyControl>{strings.backToColors}</TypographyControl>
              </Button>
              <Button
                appearance="primary"
                onClick={() => picker.applyFill(picker.customColor)}
              >
                <TypographyControl>{strings.apply}</TypographyControl>
              </Button>
            </Stack>
          </Stack>
        )}
      </PopoverSurface>
    </Popover>
  );
};

TextControlTableCellFillPicker.displayName = "TextControlTableCellFillPicker";
