import { tokens } from '@fluentui/react-components';
import { TEXT_CONTROL_HIGHLIGHT_COLORS } from './textControlHelpers';
import type { TextControlTableAccent } from './TextControl.types';

export interface TextControlTableColorOption {
  value: string;
  label: string;
  color: string;
}

export interface TextControlTableAccentColorOption extends TextControlTableColorOption {
  value: TextControlTableAccent;
}

export const TEXT_CONTROL_TABLE_ACCENT_COLORS: readonly TextControlTableAccentColorOption[] = [
  {
    value: 'neutral',
    label: 'Theme neutral',
    color: tokens.colorNeutralBackgroundInverted,
  },
  {
    value: 'brand',
    label: 'Theme primary',
    color: tokens.colorBrandBackground,
  },
];

export const TEXT_CONTROL_TABLE_THEME_FILL_COLORS: readonly TextControlTableColorOption[] = [
  { value: tokens.colorNeutralForeground1, label: 'Theme text', color: tokens.colorNeutralForeground1 },
  { value: tokens.colorNeutralForeground2, label: 'Theme text secondary', color: tokens.colorNeutralForeground2 },
  { value: tokens.colorNeutralForeground3, label: 'Theme text tertiary', color: tokens.colorNeutralForeground3 },
  { value: tokens.colorNeutralForeground4, label: 'Theme text disabled', color: tokens.colorNeutralForeground4 },
  { value: tokens.colorNeutralStrokeAccessible, label: 'Theme neutral strong', color: tokens.colorNeutralStrokeAccessible },
  { value: tokens.colorNeutralStroke1, label: 'Theme neutral', color: tokens.colorNeutralStroke1 },
  { value: tokens.colorNeutralBackground3, label: 'Theme neutral light', color: tokens.colorNeutralBackground3 },
  { value: tokens.colorNeutralBackground1, label: 'Theme background', color: tokens.colorNeutralBackground1 },
  { value: tokens.colorBrandBackgroundPressed, label: 'Theme darker', color: tokens.colorBrandBackgroundPressed },
  { value: tokens.colorBrandBackgroundHover, label: 'Theme dark', color: tokens.colorBrandBackgroundHover },
  { value: tokens.colorBrandBackgroundSelected, label: 'Theme dark alt', color: tokens.colorBrandBackgroundSelected },
  { value: tokens.colorBrandBackground, label: 'Theme primary', color: tokens.colorBrandBackground },
  { value: tokens.colorBrandForeground2, label: 'Theme secondary', color: tokens.colorBrandForeground2 },
  { value: tokens.colorBrandStroke2, label: 'Theme tertiary', color: tokens.colorBrandStroke2 },
  { value: tokens.colorBrandBackground2Hover, label: 'Theme light', color: tokens.colorBrandBackground2Hover },
  { value: tokens.colorBrandBackground2, label: 'Theme lighter', color: tokens.colorBrandBackground2 },
  { value: tokens.colorBrandBackground3Static, label: 'Theme lighter alt', color: tokens.colorBrandBackground3Static },
  { value: tokens.colorPaletteLightGreenBackground1, label: 'Light green', color: tokens.colorPaletteLightGreenBackground1 },
  { value: tokens.colorNeutralBackground2, label: 'Theme background secondary', color: tokens.colorNeutralBackground2 },
  { value: tokens.colorPaletteNavyBackground2, label: 'Dark blue', color: tokens.colorPaletteNavyBackground2 },
];

export const TEXT_CONTROL_TABLE_HIGHLIGHT_FILL_COLORS: readonly TextControlTableColorOption[] = (
  TEXT_CONTROL_HIGHLIGHT_COLORS.map((option) => ({ ...option, color: option.value }))
);
