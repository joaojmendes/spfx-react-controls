import React, {
  useState,
  useCallback,
  useEffect,
  useMemo,
  useRef,
} from "react";
import { mergeClasses, tokens } from "@fluentui/react-components";
import { css } from "@emotion/css";
import { IColorPickerThemeProps, ThemeColorGroup } from "./IColorPickerProps";
import {
  color as colorUtil,
  HsvaColor,
  hsvaToHex,
  equalHex,
  getContrastingColor,
} from "./colorConvert";
import { Stack } from "../Stack/Stack";
import { useColorPickerStrings } from "../../hooks/useLocalizationStrings";

/* ─── Default Theme Colors (Fluent UI 9 design tokens) ─────────────── */

const DEFAULT_THEME_GROUPS: ThemeColorGroup[] = [
  {
    label: "Brand",
    colors: [
      { color: tokens.colorBrandBackground, title: "Brand" },
      { color: tokens.colorBrandBackground2, title: "Brand 2" },
      { color: tokens.colorBrandBackgroundHover, title: "Brand Hover" },
      { color: tokens.colorBrandBackgroundPressed, title: "Brand Pressed" },
      { color: tokens.colorBrandBackgroundSelected, title: "Brand Selected" },
      { color: tokens.colorBrandForeground1, title: "Brand Foreground" },
      { color: tokens.colorBrandForeground2, title: "Brand Foreground 2" },
    ],
  },
  {
    label: "Neutral",
    colors: [
      { color: tokens.colorNeutralBackground1, title: "Background 1" },
      { color: tokens.colorNeutralBackground2, title: "Background 2" },
      { color: tokens.colorNeutralBackground3, title: "Background 3" },
      { color: tokens.colorNeutralBackground4, title: "Background 4" },
      { color: tokens.colorNeutralBackground5, title: "Background 5" },
      { color: tokens.colorNeutralBackground6, title: "Background 6" },
      { color: tokens.colorNeutralForeground1, title: "Foreground 1" },
      { color: tokens.colorNeutralForeground2, title: "Foreground 2" },
      { color: tokens.colorNeutralForeground3, title: "Foreground 3" },
      { color: tokens.colorNeutralStroke1, title: "Stroke 1" },
      { color: tokens.colorNeutralStroke2, title: "Stroke 2" },
    ],
  },
  {
    label: "Status",
    colors: [
      { color: tokens.colorPaletteRedBackground3, title: "Red" },
      { color: tokens.colorPaletteRedForeground1, title: "Red Foreground" },
      { color: tokens.colorPaletteGreenBackground3, title: "Green" },
      { color: tokens.colorPaletteGreenForeground1, title: "Green Foreground" },
      { color: tokens.colorPaletteYellowBackground3, title: "Yellow" },
      {
        color: tokens.colorPaletteYellowForeground1,
        title: "Yellow Foreground",
      },
      { color: tokens.colorPaletteBlueBorderActive, title: "Blue" },
      { color: tokens.colorPaletteBlueForeground2, title: "Blue Foreground" },
    ],
  },
];

/* ─── Resolve CSS var() tokens to hex inside a mounted DOM element ── */

interface ResolvedColor {
  hex: string;
  title: string;
}

interface ResolvedGroup {
  label: string;
  colors: ResolvedColor[];
}

function resolveTokenColors(
  groups: ThemeColorGroup[],
  containerEl: HTMLElement,
): ResolvedGroup[] {
  const probe = document.createElement("span");
  probe.style.display = "none";
  containerEl.appendChild(probe);

  const result = groups.map((group) => ({
    label: group.label,
    colors: group.colors.map((c) => {
      const raw = typeof c === "string" ? c : c.color;
      const title = typeof c === "string" ? raw : (c.title ?? raw);

      if (raw.startsWith("#")) {
        return { hex: raw, title };
      }

      // Set as color, then read the computed value
      probe.style.color = raw;
      const computed = getComputedStyle(probe).color;
      const hex = rgbStringToHex(computed);
      return { hex, title };
    }),
  }));

  containerEl.removeChild(probe);
  return result;
}

/* ─── ThemePoint sub-component ─────────────────────────────────────── */

const ThemePoint: React.FC<{
  hex: string;
  title: string;
  selected: boolean;
  size: number;
  onClick: (hex: string) => void;
}> = React.memo(({ hex, title, selected, size, onClick }) => {
  const strings = useColorPickerStrings();
  const pointStyle = useMemo(
    () =>
      css({
        width: size,
        height: size,
        borderRadius: tokens.borderRadiusSmall,
        backgroundColor: hex,
        cursor: "pointer",
        position: "relative",
        overflow: "visible",
        transition: "transform 120ms ease, box-shadow 120ms ease",
        border: `1px solid ${tokens.colorNeutralStroke2}`,
        boxSizing: "border-box",
        ...(selected && {
          transform: "scale(1.2)",
          zIndex: 1,
          boxShadow: `0 0 0 2px ${tokens.colorNeutralBackground1}, 0 0 0 4px ${tokens.colorBrandStroke1}`,
        }),
        "&:hover": {
          transform: "scale(1.2)",
          zIndex: 1,
          boxShadow:
            "0 0 0 2px rgba(255,255,255,0.8), 0 2px 6px rgba(0,0,0,0.3)",
        },
        "&:focus-visible": {
          outline: `2px solid ${tokens.colorBrandStroke1}`,
          outlineOffset: 2,
        },
      }),
    [hex, selected, size],
  );

  const handleClick = useCallback(() => onClick(hex), [onClick, hex]);
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onClick(hex);
      }
    },
    [onClick, hex],
  );

  return (
    <div
      role="button"
      tabIndex={0}
      className={pointStyle}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      title={title}
      aria-label={`${title}${selected ? ` ${strings.selected}` : ""}`}
    >
      {selected && (
        <svg
          width={size * 0.5}
          height={size * 0.5}
          viewBox="0 0 24 24"
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
          }}
        >
          <path
            fill={getContrastingColor(hex)}
            d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z"
          />
        </svg>
      )}
    </div>
  );
});

/* ─── Styles ───────────────────────────────────────────────────────── */

const themeContainerStyle = css({
  padding: tokens.spacingHorizontalM,
  borderRadius: tokens.borderRadiusMedium,
  backgroundColor: tokens.colorNeutralBackground1,
  boxShadow: tokens.shadow8,
  boxSizing: "border-box",
  width: "fit-content",
});

const groupLabelStyle = css({
  fontSize: tokens.fontSizeBase200,
  fontWeight: tokens.fontWeightSemibold,
  color: tokens.colorNeutralForeground3,
  lineHeight: tokens.lineHeightBase200,
  textTransform: "uppercase",
  letterSpacing: "0.5px",
  margin: 0,
  padding: 0,
});

const groupSwatchRowStyle = css({
  display: "flex",
  flexWrap: "wrap",
  gap: tokens.spacingHorizontalXS,
});

/* ─── Main Component ───────────────────────────────────────────────── */

export const ColorPickerTheme: React.FC<IColorPickerThemeProps> = ({
  color: colorProp,
  onChange,
  groups = DEFAULT_THEME_GROUPS,
  swatchSize = 28,
  className,
  style,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const strings = useColorPickerStrings();

  const resolveHex = (c?: string | HsvaColor): string => {
    if (!c) return "";
    if (typeof c === "string") return colorUtil(c).hex;
    return hsvaToHex(c);
  };

  const [selectedHex, setSelectedHex] = useState<string>(() =>
    resolveHex(colorProp),
  );
  const [resolvedGroups, setResolvedGroups] = useState<ResolvedGroup[]>([]);

  useEffect(() => {
    if (colorProp !== undefined) setSelectedHex(resolveHex(colorProp));
  }, [colorProp]);

  // Resolve CSS variable tokens after mount (inside FluentProvider DOM tree)
  useEffect(() => {
    if (containerRef.current) {
      setResolvedGroups(resolveTokenColors(groups, containerRef.current));
    }
  }, [groups]);

  const handleClick = useCallback(
    (hex: string) => {
      setSelectedHex(hex);
      const result = colorUtil(hex);
      onChange?.(result);
    },
    [onChange],
  );

  return (
    <Stack
      ref={containerRef}
      direction="vertical"
      gap="m"
      className={mergeClasses(themeContainerStyle, className)}
      style={style}
    >
      {resolvedGroups.map((group) => {
        const localizedGroupLabel =
          group.label === "Brand"
            ? strings.themeBrand
            : group.label === "Neutral"
              ? strings.themeNeutral
              : group.label === "Status"
                ? strings.themeStatus
                : group.label;

        return (
          <Stack key={group.label} direction="vertical" gap="xs">
            <p className={groupLabelStyle}>{localizedGroupLabel}</p>
            <div
              className={groupSwatchRowStyle}
              role="group"
              aria-label={`${localizedGroupLabel} ${strings.groupColors}`}
            >
              {group.colors.map((c) => (
                <ThemePoint
                  key={`${group.label}-${c.title}`}
                  hex={c.hex}
                  title={strings.themeLabels?.[c.title] ?? c.title}
                  selected={equalHex(c.hex, selectedHex)}
                  size={swatchSize}
                  onClick={handleClick}
                />
              ))}
            </div>
          </Stack>
        );
      })}
    </Stack>
  );
};

/* ─── Utility ──────────────────────────────────────────────────────── */

function rgbStringToHex(rgb: string): string {
  const match = rgb.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
  if (!match) return "#000000";
  const r = parseInt(match[1], 10);
  const g = parseInt(match[2], 10);
  const b = parseInt(match[3], 10);
  return "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("");
}
