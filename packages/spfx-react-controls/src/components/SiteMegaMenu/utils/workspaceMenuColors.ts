import type { Theme } from '@fluentui/react-components';
import { tokens } from '@fluentui/react-components';
import type { IRgbColor } from '../models/IRgbColor';
import type { IWorkspaceMenuColors } from '../models/IWorkspaceMenuColors';

const COLOR_STEP = 12;
const PRESSED_COLOR_STEP = 20;
const HEX_COLOR_PATTERN = /^#?(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

const parseHexColor = (value: string): IRgbColor => {
  const hex = value.replace('#', '');
  const expanded = hex.length <= 4
    ? hex.split('').map((character) => `${character}${character}`).join('')
    : hex;

  return {
    r: parseInt(expanded.slice(0, 2), 16),
    g: parseInt(expanded.slice(2, 4), 16),
    b: parseInt(expanded.slice(4, 6), 16),
    a: expanded.length === 8 ? parseInt(expanded.slice(6, 8), 16) / 255 : 1,
  };
};

const formatHexColor = ({ r, g, b }: IRgbColor): string => `#${[r, g, b]
  .map((channel) => Math.round(channel).toString(16).padStart(2, '0'))
  .join('')}`;

export const normalizeWorkspaceMenuBackgroundColor = (value?: string): string | undefined => {
  const normalizedValue = value?.trim();
  if (!normalizedValue || !HEX_COLOR_PATTERN.test(normalizedValue)) return undefined;

  const resolvedColor = parseHexColor(normalizedValue);
  if (resolvedColor.a < 1) return undefined;

  return formatHexColor(resolvedColor).toLowerCase();
};

const darkenColor = (hex: string, step: number): string => {
  const rgb = parseHexColor(hex);
  const ratio = step / 100;
  const adjust = (channel: number): number => channel * (1 - ratio);

  return formatHexColor({ r: adjust(rgb.r), g: adjust(rgb.g), b: adjust(rgb.b), a: 1 });
};

const getContrastingColor = (hex: string): string => {
  const { r, g, b } = parseHexColor(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.5 ? '#000000' : '#ffffff';
};

export const resolveWorkspaceMenuColors = (
  theme?: Theme,
  customBackgroundColor?: string,
): IWorkspaceMenuColors => {
  const normalizedCustomColor = normalizeWorkspaceMenuBackgroundColor(customBackgroundColor);

  if (!normalizedCustomColor) {
    return {
      backgroundColor: theme?.colorBrandBackground ?? tokens.colorBrandBackground,
      hoverColor: theme?.colorBrandBackgroundHover ?? tokens.colorBrandBackgroundHover,
      pressedColor: theme?.colorBrandBackgroundPressed ?? tokens.colorBrandBackgroundPressed,
      selectedColor: theme?.colorBrandBackgroundSelected ?? tokens.colorBrandBackgroundSelected,
      breadcrumbColor: theme?.colorBrandBackgroundSelected ?? tokens.colorBrandBackgroundSelected,
      foregroundColor: theme?.colorNeutralForegroundOnBrand ?? tokens.colorNeutralForegroundOnBrand,
      isCustom: false,
    };
  }

  const foregroundColor = getContrastingColor(normalizedCustomColor);
  const hoverColor = darkenColor(normalizedCustomColor, COLOR_STEP);
  const pressedColor = darkenColor(normalizedCustomColor, PRESSED_COLOR_STEP);

  return {
    backgroundColor: normalizedCustomColor,
    hoverColor,
    pressedColor,
    selectedColor: hoverColor,
    breadcrumbColor: hoverColor,
    foregroundColor,
    isCustom: true,
  };
};

export const createWorkspaceMenuTheme = (
  theme: Theme | undefined,
  colors: IWorkspaceMenuColors,
): Theme | undefined => {
  if (!theme || !colors.isCustom) return theme;

  return {
    ...theme,
    colorBrandBackground: colors.backgroundColor,
    colorBrandBackground2: colors.backgroundColor,
    colorBrandBackgroundHover: colors.hoverColor,
    colorBrandBackgroundPressed: colors.pressedColor,
    colorBrandBackgroundSelected: colors.selectedColor,
    colorBrandForeground1: colors.foregroundColor,
    colorNeutralForegroundOnBrand: colors.foregroundColor,
  };
};
