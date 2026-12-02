import React, { useCallback, useMemo } from "react";
import { mergeClasses } from "@fluentui/react-components";
import { css } from "@emotion/css";
import {
  IColorPickerHueProps,
  IColorPickerPointerProps,
} from "./IColorPickerProps";
import { color as colorUtil, clampHsva } from "./colorConvert";
import { ColorPickerInteractive } from "./ColorPickerInteractive";
import { useColorPickerStyles } from "./useColorPickerStyles";
import { useColorPickerStrings } from "../../hooks/useLocalizationStrings";

const HUE_GRADIENT_HORIZONTAL =
  "linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)";
const HUE_GRADIENT_VERTICAL =
  "linear-gradient(to bottom, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)";

const DefaultPointer: React.FC<IColorPickerPointerProps> = ({
  color: c,
  left,
  top,
}) => {
  const styles = useColorPickerStyles();
  return (
    <div
      className={styles.pointer}
      style={{
        left: `${(left ?? 0) * 100}%`,
        top: `${(top ?? 0) * 100}%`,
        backgroundColor: c,
      }}
    />
  );
};

export const ColorPickerHue: React.FC<IColorPickerHueProps> = ({
  hsva,
  onChange,
  width = "100%",
  height = 12,
  direction = "horizontal",
  pointer: Pointer = DefaultPointer,
  radius = 6,
  className,
  style,
}) => {
  const styles = useColorPickerStyles();
  const strings = useColorPickerStrings();
  const isHorizontal = direction === "horizontal";

  const handleMove = useCallback(
    (interaction: { left: number; top: number }) => {
      const pos = isHorizontal ? interaction.left : interaction.top;
      const newHsva = clampHsva({ ...hsva, h: pos * 360 });
      onChange?.(colorUtil(newHsva));
    },
    [hsva, onChange, isHorizontal],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      let { h } = hsva;
      const step = e.shiftKey ? 10 : 1;
      const incKey = isHorizontal ? "ArrowRight" : "ArrowDown";
      const decKey = isHorizontal ? "ArrowLeft" : "ArrowUp";
      if (e.key === incKey) h = (h + step) % 360;
      else if (e.key === decKey) h = (h - step + 360) % 360;
      else return;
      e.preventDefault();
      onChange?.(colorUtil(clampHsva({ ...hsva, h })));
    },
    [hsva, onChange, isHorizontal],
  );

  const barStyle = useMemo(() => css({
    width,
    height,
    backgroundImage: isHorizontal
      ? HUE_GRADIENT_HORIZONTAL
      : HUE_GRADIENT_VERTICAL,
    borderRadius: radius,
    ...style,
  }), [width, height, isHorizontal, radius, style]);

  const pos = hsva.h / 360;

  return (
    <ColorPickerInteractive
      onMove={handleMove}
      className={mergeClasses(styles.bar, className)}
    >
      <div
        className={barStyle}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        role="slider"
        aria-label={strings.hueSlider}
        aria-valuemin={0}
        aria-valuemax={360}
        aria-valuenow={Math.round(hsva.h)}
      >
        <Pointer
          color={`hsl(${hsva.h}, 100%, 50%)`}
          left={isHorizontal ? pos : 0.5}
          top={isHorizontal ? 0.5 : pos}
        />
      </div>
    </ColorPickerInteractive>
  );
};
