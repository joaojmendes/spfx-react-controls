import * as React from "react";
import type { Editor } from "@tiptap/core";
import { cx } from "@emotion/css";
import {
  Button,
  Divider,
  Menu,
  MenuItemRadio,
  MenuList,
  MenuPopover,
  MenuTrigger,
  Popover,
  PopoverSurface,
  PopoverTrigger,
  ToolbarButton,
  tokens,
  Tooltip,
} from "@fluentui/react-components";
import {
  ArrowReset24Regular,
  BorderAll24Regular,
  BorderBottom24Regular,
  BorderInside24Regular,
  BorderLeft24Regular,
  BorderLeftRight24Regular,
  BorderNone24Regular,
  BorderOutside24Regular,
  BorderRight24Regular,
  BorderTop24Regular,
  BorderTopBottom24Regular,
  ChevronDownRegular,
  ChevronRightRegular,
  ColorLine24Regular,
  LineHorizontal124Regular,
  LineHorizontal1Dashes24Regular,
  LineHorizontal324Regular,
  LineStyle24Regular,
  LineThickness24Regular,
} from "@fluentui/react-icons";
import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import type {
  TextControlTableBorderColor,
  TextControlTableBorderLineStyle,
  TextControlTableBorderStyle,
  TextControlTableBorderWeight,
} from "./TextControl.types";
import {
  applyTextControlTableBorderColor,
  applyTextControlTableBorderLineStyle,
  applyTextControlTableBorderStyle,
  applyTextControlTableBorderWeight,
  resetTextControlTableBorders,
} from "./textControlTableHelpers";
import { useTextControlStyles } from "./useTextControlStyles";
import { useTextControlStrings } from "../../hooks/useLocalizationStrings";

export interface TextControlTableBordersMenuProps {
  editor: Editor;
  value: TextControlTableBorderStyle;
  weight: TextControlTableBorderWeight;
  lineStyle: TextControlTableBorderLineStyle;
  color: TextControlTableBorderColor;
}

interface TextControlTableBorderPresetOption {
  value: TextControlTableBorderStyle;
  label: string;
  icon: React.ReactElement;
}

interface TextControlTableBorderPropertyOption<T extends string> {
  value: T;
  label: string;
  icon?: React.ReactElement;
}

interface TextControlTableBorderPropertyMenuProps<T extends string> {
  group: string;
  label: string;
  value: T;
  valueLabel: string;
  icon: React.ReactElement;
  options: readonly TextControlTableBorderPropertyOption<T>[];
  onSelect: (value: T) => void;
}

const BORDER_WEIGHT_GROUP = "table-border-weight";
const BORDER_LINE_STYLE_GROUP = "table-border-line-style";
const BORDER_COLOR_GROUP = "table-border-color";

const TABLE_BORDER_PRESET_OPTIONS: readonly TextControlTableBorderPresetOption[] =
  [
    { value: "bordered", label: "All borders", icon: <BorderAll24Regular /> },
    { value: "top", label: "Top border", icon: <BorderTop24Regular /> },
    {
      value: "bottom",
      label: "Bottom border",
      icon: <BorderBottom24Regular />,
    },
    { value: "left", label: "Left border", icon: <BorderLeft24Regular /> },
    { value: "right", label: "Right border", icon: <BorderRight24Regular /> },
    {
      value: "outside",
      label: "Outside borders",
      icon: <BorderOutside24Regular />,
    },
    {
      value: "inside",
      label: "Inside borders",
      icon: <BorderInside24Regular />,
    },
    {
      value: "horizontal",
      label: "Inside horizontal borders",
      icon: <BorderTopBottom24Regular />,
    },
    {
      value: "vertical",
      label: "Inside vertical borders",
      icon: <BorderLeftRight24Regular />,
    },
    { value: "borderless", label: "No borders", icon: <BorderNone24Regular /> },
  ];

const TABLE_BORDER_WEIGHT_OPTIONS: readonly TextControlTableBorderPropertyOption<TextControlTableBorderWeight>[] =
  [
    { value: "thin", label: "1 px", icon: <LineHorizontal124Regular /> },
    { value: "medium", label: "2 px", icon: <LineThickness24Regular /> },
    { value: "thick", label: "3 px", icon: <LineHorizontal324Regular /> },
  ];

const TABLE_BORDER_LINE_STYLE_OPTIONS: readonly TextControlTableBorderPropertyOption<TextControlTableBorderLineStyle>[] =
  [
    { value: "solid", label: "Solid", icon: <LineHorizontal124Regular /> },
    {
      value: "dashed",
      label: "Dashed",
      icon: <LineHorizontal1Dashes24Regular />,
    },
    { value: "dotted", label: "Dotted", icon: <LineStyle24Regular /> },
    { value: "double", label: "Double", icon: <LineHorizontal324Regular /> },
  ];

const TABLE_BORDER_COLORS: readonly TextControlTableBorderPropertyOption<TextControlTableBorderColor>[] =
  [
    { value: "neutral", label: "Theme neutral" },
    { value: "brand", label: "Theme brand" },
    { value: "red", label: "Red" },
    { value: "green", label: "Green" },
    { value: "purple", label: "Purple" },
    { value: "orange", label: "Orange" },
  ];

const TABLE_BORDER_COLOR_VALUES: Readonly<
  Record<TextControlTableBorderColor, string>
> = {
  neutral: tokens.colorNeutralStroke2,
  brand: tokens.colorBrandStroke1,
  red: tokens.colorPaletteRedBackground3,
  green: tokens.colorPaletteGreenBackground3,
  purple: tokens.colorPaletteBerryBackground3,
  orange: tokens.colorPaletteMarigoldBackground3,
};

const TextControlTableBorderPropertyMenu = <T extends string>({
  group,
  label,
  value,
  valueLabel,
  icon,
  options,
  onSelect,
}: TextControlTableBorderPropertyMenuProps<T>): React.ReactElement => {
  const styles = useTextControlStyles();
  const strings = useTextControlStrings();
  const localizedLabel = strings.colorLabels[label] ?? label;
  const localizedValueLabel = strings.colorLabels[valueLabel] ?? valueLabel;

  return (
    <Menu
      positioning="after-top"
      checkedValues={{ [group]: [value] }}
      hasCheckmarks
      hasIcons
    >
      <MenuTrigger disableButtonEnhancement>
        <Button
          appearance="subtle"
          className={styles.tableBorderPropertyButton}
          icon={icon}
          aria-label={`${localizedLabel}: ${localizedValueLabel}`}
        >
          <Stack
            direction="horizontal"
            alignItems="center"
            justifyContent="space-between"
            width="100%"
          >
            <TypographyControl fontSize="s">{localizedLabel}</TypographyControl>
            <Stack direction="horizontal" alignItems="center" gap="xs">
              <TypographyControl fontSize="s">
                {localizedValueLabel}
              </TypographyControl>
              <ChevronRightRegular />
            </Stack>
          </Stack>
        </Button>
      </MenuTrigger>
      <MenuPopover className={styles.textMenuPopover}>
        <MenuList>
          {options.map((option) => (
            <MenuItemRadio
              key={option.value}
              name={group}
              value={option.value}
              icon={option.icon}
              className={styles.textMenuItem}
              onClick={() => onSelect(option.value)}
            >
              <TypographyControl fontSize="s">
                {strings.colorLabels[option.label] ?? option.label}
              </TypographyControl>
            </MenuItemRadio>
          ))}
        </MenuList>
      </MenuPopover>
    </Menu>
  );
};

TextControlTableBorderPropertyMenu.displayName =
  "TextControlTableBorderPropertyMenu";

export const TextControlTableBordersMenu: React.FC<
  TextControlTableBordersMenuProps
> = ({ editor, value, weight, lineStyle, color }) => {
  const styles = useTextControlStyles();
  const strings = useTextControlStrings();
  const presetLabels: Record<TextControlTableBorderStyle, string> = {
    bordered: strings.colorLabels["All borders"] ?? "All borders",
    top: strings.colorLabels["Top border"] ?? "Top border",
    bottom: strings.colorLabels["Bottom border"] ?? "Bottom border",
    left: strings.colorLabels["Left border"] ?? "Left border",
    right: strings.colorLabels["Right border"] ?? "Right border",
    outside: strings.colorLabels["Outside borders"] ?? "Outside borders",
    inside: strings.colorLabels["Inside borders"] ?? "Inside borders",
    horizontal:
      strings.colorLabels["Inside horizontal borders"] ??
      "Inside horizontal borders",
    vertical:
      strings.colorLabels["Inside vertical borders"] ??
      "Inside vertical borders",
    borderless: strings.noBorders,
  };
  const [open, setOpen] = React.useState(false);
  const selectedPreset =
    TABLE_BORDER_PRESET_OPTIONS.find((option) => option.value === value) ??
    TABLE_BORDER_PRESET_OPTIONS[0];
  const selectedWeight =
    TABLE_BORDER_WEIGHT_OPTIONS.find((option) => option.value === weight) ??
    TABLE_BORDER_WEIGHT_OPTIONS[0];
  const selectedLineStyle =
    TABLE_BORDER_LINE_STYLE_OPTIONS.find(
      (option) => option.value === lineStyle,
    ) ?? TABLE_BORDER_LINE_STYLE_OPTIONS[0];
  const selectedColor =
    TABLE_BORDER_COLORS.find((option) => option.value === color) ??
    TABLE_BORDER_COLORS[0];
  const colorOptions = TABLE_BORDER_COLORS.map((option) => ({
    ...option,
    icon: (
      <Stack
        className={styles.tableBorderColorIndicator}
        data-text-control-table-border-color={option.value}
        style={{ backgroundColor: TABLE_BORDER_COLOR_VALUES[option.value] }}
        aria-hidden="true"
      />
    ),
  }));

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
          icon={selectedPreset.icon}
          aria-label={strings.tableBorders}
          title={strings.tableBorders}
        >
          <ChevronDownRegular />
        </ToolbarButton>
      </PopoverTrigger>
      <PopoverSurface
        className={styles.tableBorderPopover}
        data-text-control-table-border-menu=""
      >
        <Stack direction="vertical" gap="s">
          <TypographyControl fontSize="s" fontWeight="semibold">
            {strings.border}
          </TypographyControl>
          <Stack className={styles.tableBorderGrid}>
            {TABLE_BORDER_PRESET_OPTIONS.map((option) => (
              <Tooltip
                key={option.value}
                content={presetLabels[option.value]}
                relationship="label"
              >
                <Button
                  appearance="transparent"
                  className={cx(
                    styles.tableBorderPresetButton,
                    option.value === value &&
                      styles.tableBorderPresetButtonSelected,
                  )}
                  icon={option.icon}
                  aria-label={presetLabels[option.value]}
                  aria-pressed={option.value === value}
                  onClick={() =>
                    applyTextControlTableBorderStyle(editor, option.value)
                  }
                />
              </Tooltip>
            ))}
          </Stack>
          <Divider />
          <TypographyControl fontSize="s" fontWeight="semibold">
            {strings.borderProperties}
          </TypographyControl>
          <TextControlTableBorderPropertyMenu
            group={BORDER_WEIGHT_GROUP}
            label={strings.weight}
            value={weight}
            valueLabel={selectedWeight.label}
            icon={<LineThickness24Regular />}
            options={TABLE_BORDER_WEIGHT_OPTIONS}
            onSelect={(nextWeight) =>
              applyTextControlTableBorderWeight(editor, nextWeight)
            }
          />
          <TextControlTableBorderPropertyMenu
            group={BORDER_LINE_STYLE_GROUP}
            label={strings.style}
            value={lineStyle}
            valueLabel={selectedLineStyle.label}
            icon={<LineStyle24Regular />}
            options={TABLE_BORDER_LINE_STYLE_OPTIONS}
            onSelect={(nextLineStyle) =>
              applyTextControlTableBorderLineStyle(editor, nextLineStyle)
            }
          />
          <TextControlTableBorderPropertyMenu
            group={BORDER_COLOR_GROUP}
            label={strings.color}
            value={color}
            valueLabel={selectedColor.label}
            icon={<ColorLine24Regular />}
            options={colorOptions}
            onSelect={(nextColor) =>
              applyTextControlTableBorderColor(editor, nextColor)
            }
          />
          <Divider />
          <Button
            appearance="subtle"
            className={styles.tableBorderResetButton}
            icon={<ArrowReset24Regular />}
            onClick={() => resetTextControlTableBorders(editor)}
          >
            <TypographyControl fontSize="s">
              {strings.resetToDefault}
            </TypographyControl>
          </Button>
        </Stack>
      </PopoverSurface>
    </Popover>
  );
};

TextControlTableBordersMenu.displayName = "TextControlTableBordersMenu";
