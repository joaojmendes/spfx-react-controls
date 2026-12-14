import React, { useState, useCallback, useEffect, useMemo } from "react";
import { mergeClasses } from "@fluentui/react-components";
import { css } from "@emotion/css";
import { tokens } from "@fluentui/react-components";
import {
  IColorPickerCircleProps,
  SwatchPresetColor,
} from "./IColorPickerProps";
import {
  color as colorUtil,
  HsvaColor,
  hsvaToHex,
  equalHex,
  getContrastingColor,
} from "./colorConvert";
import { useColorPickerStyles } from "./useColorPickerStyles";
import { Stack } from "../Stack/Stack";

const DEFAULT_CIRCLE_COLORS: SwatchPresetColor[] = [
  "#f44336",
  "#e91e63",
  "#9c27b0",
  "#673ab7",
  "#3f51b5",
  "#2196f3",
  "#03a9f4",
  "#00bcd4",
  "#009688",
  "#4caf50",
  "#8bc34a",
  "#cddc39",
  "#ffeb3b",
  "#ffc107",
  "#ff9800",
  "#ff5722",
  "#795548",
  "#607d8b",
];

const CirclePoint: React.FC<{
  hex: string;
  selected: boolean;
  size: number;
  onClick: (hex: string) => void;
}> = React.memo(({ hex, selected, size, onClick }) => {
  const styles = useColorPickerStyles();
  const pointStyle = useMemo(
    () =>
      css({
        width: size,
        height: size,
        borderRadius: "50%",
        backgroundColor: hex,
        cursor: "pointer",
        transition: "transform 100ms ease",
        transform: selected ? "scale(1.2)" : "scale(1)",
        boxShadow: selected
          ? `0 0 0 3px ${tokens.colorNeutralBackground1}, 0 0 0 5px ${hex}`
          : `inset 0 0 0 1px rgba(0,0,0,0.1)`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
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
      className={mergeClasses(styles.circlePoint, pointStyle)}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      title={hex}
      aria-label={hex}
    >
      {selected && (
        <svg width={size * 0.45} height={size * 0.45} viewBox="0 0 24 24">
          <path
            fill={getContrastingColor(hex)}
            d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z"
          />
        </svg>
      )}
    </div>
  );
});

export const ColorPickerCircle: React.FC<IColorPickerCircleProps> = ({
  color: colorProp,
  onChange,
  colors = DEFAULT_CIRCLE_COLORS,
  pointSize = 28,
  className,
  style,
}) => {
  const styles = useColorPickerStyles();

  const resolveHex = (c?: string | HsvaColor): string => {
    if (!c) return "#f44336";
    if (typeof c === "string") return colorUtil(c).hex;
    return hsvaToHex(c);
  };

  const [selectedHex, setSelectedHex] = useState<string>(() =>
    resolveHex(colorProp),
  );

  useEffect(() => {
    if (colorProp !== undefined) setSelectedHex(resolveHex(colorProp));
  }, [colorProp]);

  const handleClick = useCallback(
    (hex: string) => {
      setSelectedHex(hex);
      const result = colorUtil(hex);
      onChange?.(result);
    },
    [onChange],
  );

  const swatchHexes = useMemo(
    () => colors.map((c) => (typeof c === "string" ? c : c.color)),
    [colors],
  );
  const containerStyle = useMemo<React.CSSProperties>(
    () => ({ padding: 8, ...style }),
    [style],
  );

  return (
    <Stack
      direction="horizontal"
      wrap
      gap="s"
      className={mergeClasses(styles.circleContainer, className)}
      style={containerStyle}
    >
      {swatchHexes.map((hex) => (
        <CirclePoint
          key={hex}
          hex={hex}
          selected={equalHex(hex, selectedHex)}
          size={pointSize}
          onClick={handleClick}
        />
      ))}
    </Stack>
  );
};
