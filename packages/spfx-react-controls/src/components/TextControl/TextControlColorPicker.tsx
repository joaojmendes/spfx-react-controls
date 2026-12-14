import * as React from "react";
import { cx } from "@emotion/css";
import type { Editor } from "@tiptap/core";
import {
  Button,
  ColorSwatch,
  Popover,
  PopoverSurface,
  PopoverTrigger,
  SwatchPicker,
  SwatchPickerRow,
  ToolbarButton,
  Tooltip,
} from "@fluentui/react-components";
import {
  ChevronDownRegular,
  ChevronRightRegular,
  CircleOffRegular,
  ColorRegular,
  Highlight24Regular,
  TextColor24Regular,
} from "@fluentui/react-icons";
import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import {
  ChromeInputType,
  ColorPicker,
  hsvaToRgbaString,
  type ColorResult,
} from "../ColorPicker";
import { useTextControlStyles } from "./useTextControlStyles";
import {
  TEXT_CONTROL_FONT_STANDARD_COLORS,
  TEXT_CONTROL_FONT_THEME_COLORS,
  TEXT_CONTROL_HIGHLIGHT_COLORS,
  type TextControlColorOption,
} from "./textControlHelpers";
import { useTextControlStrings } from "../../hooks/useLocalizationStrings";

export interface TextControlColorPickerProps {
  editor: Editor;
  mode: "font" | "highlight";
  selectedColor: string | null;
}

type PickerView = "palette" | "custom";

const SWATCHES_PER_ROW = 7;
const CUSTOM_COLOR_PICKER_WIDTH = 256;

const normalizeColor = (color: string | null | undefined): string =>
  color?.toLowerCase() ?? "";

const ColorSwatches: React.FC<{
  colors: TextControlColorOption[];
  selectedColor: string;
  resolveColor: (color: string) => string;
  onSelect: (color: string) => void;
}> = ({ colors, selectedColor, resolveColor, onSelect }) => {
  const styles = useTextControlStyles();
  const strings = useTextControlStrings();
  const selectedValue = colors.find(
    (color) =>
      normalizeColor(selectedColor) ===
      normalizeColor(resolveColor(color.value)),
  )?.value;
  const localizedColors = colors.map((color) => ({
    ...color,
    label: strings.colorLabels[color.label] ?? color.label,
  }));
  const rows = Array.from(
    { length: Math.ceil(localizedColors.length / SWATCHES_PER_ROW) },
    (_item, rowIndex) =>
      localizedColors.slice(
        rowIndex * SWATCHES_PER_ROW,
        (rowIndex + 1) * SWATCHES_PER_ROW,
      ),
  );

  return (
    <SwatchPicker
      className={styles.palette}
      layout="grid"
      shape="circular"
      size="medium"
      spacing="small"
      selectedValue={selectedValue}
      aria-label={strings.colorPalette}
      onSelectionChange={(_event, data) => onSelect(data.selectedValue)}
    >
      {rows.map((row, rowIndex) => (
        <SwatchPickerRow key={`color-row-${rowIndex}`}>
          {row.map((color) => (
            <Tooltip
              key={color.value}
              content={color.label}
              relationship="label"
            >
              <ColorSwatch
                className={styles.colorSwatch}
                color={color.value}
                value={color.value}
                aria-label={color.label}
              />
            </Tooltip>
          ))}
        </SwatchPickerRow>
      ))}
    </SwatchPicker>
  );
};

ColorSwatches.displayName = "TextControlColorSwatches";

export const TextControlColorPicker: React.FC<TextControlColorPickerProps> = ({
  editor,
  mode,
  selectedColor,
}) => {
  const styles = useTextControlStyles();
  const strings = useTextControlStrings();
  const isFontColor = mode === "font";
  const defaultCommandColor = isFontColor
    ? TEXT_CONTROL_FONT_THEME_COLORS[0].value
    : TEXT_CONTROL_HIGHLIGHT_COLORS[0].value;
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const [open, setOpen] = React.useState(false);
  const [view, setView] = React.useState<PickerView>("palette");
  const [customColor, setCustomColor] = React.useState("#000000");
  const [commandColor, setCommandColor] = React.useState(defaultCommandColor);
  const label = isFontColor ? strings.fontColor : strings.highlightColors;

  const resolveColor = React.useCallback((color: string): string => {
    const cssVariable = /^var\((--[^)]+)\)$/.exec(color)?.[1];
    const target = triggerRef.current;
    if (!cssVariable || !target || typeof window === "undefined") return color;
    return (
      window.getComputedStyle(target).getPropertyValue(cssVariable).trim() ||
      color
    );
  }, []);

  React.useEffect(() => {
    if (selectedColor) setCommandColor(selectedColor);
  }, [selectedColor]);

  const applyColor = React.useCallback(
    (color: string | null): void => {
      const appliedColor = color ? resolveColor(color) : null;
      if (appliedColor) setCommandColor(appliedColor);
      else if (isFontColor) setCommandColor(resolveColor(defaultCommandColor));
      if (isFontColor) {
        if (appliedColor) editor.chain().focus().setColor(appliedColor).run();
        else editor.chain().focus().unsetColor().run();
      } else if (appliedColor) {
        editor.chain().focus().setHighlight({ color: appliedColor }).run();
      } else {
        editor.chain().focus().unsetHighlight().run();
      }
      setOpen(false);
      setView("palette");
    },
    [defaultCommandColor, editor, isFontColor, resolveColor],
  );

  const handleOpenChange = (_event: unknown, data: { open: boolean }): void => {
    setOpen(data.open);
    if (data.open) {
      setView("palette");
      setCustomColor(
        selectedColor
          ? resolveColor(selectedColor)
          : isFontColor
            ? "#000000"
            : "#fff200",
      );
    }
  };

  const handleCustomColorChange = (color: ColorResult): void => {
    setCustomColor(hsvaToRgbaString(color.hsva));
  };

  const currentCommandColor = commandColor;
  const resolvedCommandColor = resolveColor(currentCommandColor);

  return (
    <Stack
      direction="horizontal"
      alignItems="center"
      className={styles.colorButtonGroup}
    >
      <ToolbarButton
        appearance="transparent"
        className={styles.colorPrimaryButton}
        icon={
          <Stack
            className={styles.colorIcon}
            alignItems="center"
            justifyContent="center"
            aria-hidden="true"
          >
            {isFontColor ? (
              <TextColor24Regular />
            ) : (
              <Highlight24Regular style={{ color: resolvedCommandColor }} />
            )}
            <Stack
              className={styles.colorIndicator}
              aria-hidden="true"
              style={{ backgroundColor: resolvedCommandColor }}
            />
          </Stack>
        }
        aria-label={`Apply ${label.toLowerCase()}`}
        title={`Apply ${label.toLowerCase()}`}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => applyColor(currentCommandColor)}
      />
      <Popover
        open={open}
        onOpenChange={handleOpenChange}
        positioning={{ position: "below", align: "start", pinned: true }}
      >
        <PopoverTrigger disableButtonEnhancement>
          <ToolbarButton
            ref={triggerRef}
            appearance="transparent"
            className={styles.colorMenuButton}
            icon={<ChevronDownRegular />}
            aria-label={`Open ${label.toLowerCase()}`}
            title={`Open ${label.toLowerCase()}`}
          />
        </PopoverTrigger>
        <PopoverSurface
          data-text-control-color-menu={mode}
          className={cx(
            styles.colorPickerSurface,
            isFontColor
              ? styles.fontColorPickerSurface
              : styles.highlightColorPickerSurface,
          )}
        >
          {view === "palette" ? (
            <Stack direction="vertical">
              <TypographyControl
                className={styles.colorPickerTitle}
                fontWeight="semibold"
              >
                {label}
              </TypographyControl>

              {isFontColor && (
                <Button
                  className={styles.automaticColorButton}
                  appearance="subtle"
                  icon={
                    <Stack
                      className={styles.automaticColorSwatch}
                      aria-hidden="true"
                    />
                  }
                  style={{ justifyContent: "flex-start" }}
                  onClick={() => applyColor(null)}
                >
                  <TypographyControl>{strings.automatic}</TypographyControl>
                </Button>
              )}

              {isFontColor ? (
                <>
                  <Stack
                    direction="vertical"
                    gap="s"
                    className={styles.colorPickerSection}
                  >
                    <TypographyControl fontSize="s" fontWeight="semibold">
                      {strings.themeColors}
                    </TypographyControl>
                    <ColorSwatches
                      colors={TEXT_CONTROL_FONT_THEME_COLORS}
                      selectedColor={selectedColor ?? ""}
                      resolveColor={resolveColor}
                      onSelect={(color) => applyColor(color)}
                    />
                  </Stack>
                  <Stack
                    direction="vertical"
                    gap="s"
                    className={styles.colorPickerSection}
                  >
                    <TypographyControl fontSize="s" fontWeight="semibold">
                      {strings.standardColors}
                    </TypographyControl>
                    <ColorSwatches
                      colors={TEXT_CONTROL_FONT_STANDARD_COLORS}
                      selectedColor={selectedColor ?? ""}
                      resolveColor={resolveColor}
                      onSelect={(color) => applyColor(color)}
                    />
                  </Stack>
                </>
              ) : (
                <ColorSwatches
                  colors={TEXT_CONTROL_HIGHLIGHT_COLORS}
                  selectedColor={selectedColor ?? ""}
                  resolveColor={resolveColor}
                  onSelect={(color) => applyColor(color)}
                />
              )}

              {isFontColor && (
                <Button
                  className={styles.customColorButton}
                  appearance="subtle"
                  icon={<ColorRegular />}
                  style={{ justifyContent: "flex-start" }}
                  onClick={() => setView("custom")}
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
              )}

              {!isFontColor && (
                <Button
                  className={styles.customColorButton}
                  appearance="subtle"
                  icon={<CircleOffRegular />}
                  style={{ justifyContent: "flex-start" }}
                  onClick={() => applyColor(null)}
                >
                  <TypographyControl>{strings.noColor}</TypographyControl>
                </Button>
              )}
            </Stack>
          ) : (
            <Stack direction="vertical">
              <TypographyControl
                className={styles.colorPickerTitle}
                fontWeight="semibold"
              >
                {label}
              </TypographyControl>
              <Stack alignItems="center" paddingTop="s" paddingBottom="s">
                <ColorPicker.Chrome
                  color={customColor}
                  onChange={handleCustomColorChange}
                  inputType={ChromeInputType.RGBA}
                  showAlpha
                  showEyeDropper
                  width={CUSTOM_COLOR_PICKER_WIDTH}
                />
              </Stack>
              <Stack direction="horizontal" justifyContent="flex-end" gap="xs">
                <Button appearance="subtle" onClick={() => setView("palette")}>
                  <TypographyControl>{strings.backToColors}</TypographyControl>
                </Button>
                <Button
                  appearance="primary"
                  onClick={() => applyColor(customColor)}
                >
                  <TypographyControl>{strings.apply}</TypographyControl>
                </Button>
              </Stack>
            </Stack>
          )}
        </PopoverSurface>
      </Popover>
    </Stack>
  );
};

TextControlColorPicker.displayName = "TextControlColorPicker";
