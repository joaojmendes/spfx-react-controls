import React, { useCallback, useMemo } from "react";
import { mergeClasses, Tooltip } from "@fluentui/react-components";
import { css } from "@emotion/css";
import {
  IColorPickerSwatchProps,
  SwatchPresetColor,
} from "./IColorPickerProps";
import {
  equalHex,
  getContrastingColor,
  hexToHsva,
  hsvaToHex,
  color as colorUtil,
} from "./colorConvert";
import { useColorPickerStyles } from "./useColorPickerStyles";
import { Stack } from "../stack";
import { useColorPickerStrings } from "../../hooks/useLocalizationStrings";

const resolveSwatchColor = (
  c: SwatchPresetColor,
): { color: string; title?: string } =>
  typeof c === "string" ? { color: c } : c;

export const ColorPickerSwatch: React.FC<IColorPickerSwatchProps> = ({
  color: currentColor,
  title,
  checked,
  disabled,
  size = 24,
  radius = 4,
  onClick,
  rectRender,
  addonBefore,
  addonAfter,
  colors = [],
  className,
  style,
}) => {
  const styles = useColorPickerStyles();
  const strings = useColorPickerStrings();

  const handleClick = useCallback(
    (c: string) => {
      if (!disabled) onClick?.(c);
    },
    [disabled, onClick],
  );

  // Single swatch mode (no colors array)
  if (colors.length === 0 && currentColor) {
    const isChecked = checked ?? false;
    const swatchStyle = css({
      width: size,
      height: size,
      borderRadius: radius,
      backgroundColor: currentColor,
    });

    const content = rectRender ? (
      rectRender({
        className: mergeClasses(
          styles.swatch,
          isChecked ? styles.swatchSelected : false,
          swatchStyle,
          className,
        ),
        style,
        onClick: () => handleClick(currentColor),
        role: "button",
        "aria-pressed": isChecked ? "true" : "false",
        tabIndex: 0,
      })
    ) : (
      <div
        className={mergeClasses(
          styles.swatch,
          isChecked ? styles.swatchSelected : false,
          swatchStyle,
          className,
        )}
        style={style}
        onClick={() => handleClick(currentColor)}
        role="button"
        aria-pressed={isChecked ? "true" : "false"}
        aria-label={title ?? currentColor}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleClick(currentColor);
          }
        }}
      />
    );

    if (title) {
      return (
        <Tooltip content={title} relationship="label">
          {content as React.ReactElement}
        </Tooltip>
      );
    }
    return content;
  }

  // Pre-compute normalized hex for each swatch to handle round-trip conversion
  const normalizedMap = useMemo(
    () =>
      new Map(
        colors.map((preset) => {
          const { color: c } = resolveSwatchColor(preset);
          return [c, hsvaToHex(colorUtil(c).hsva)] as [string, string];
        }),
      ),
    [colors],
  );

  // Swatch list mode
  return (
    <Stack direction="vertical" gap="xs">
      {addonBefore}
      <div
        className={styles.swatchContainer}
        role="listbox"
        aria-label={strings.colorSwatches}
      >
        {colors.map((preset, idx) => {
          const { color: c, title: t } = resolveSwatchColor(preset);
          const normalizedHex = normalizedMap.get(c) || c;
          const isSelected = currentColor
            ? equalHex(normalizedHex, currentColor)
            : false;
          const swatchItemStyle = css({
            width: size,
            height: size,
            borderRadius: radius,
            backgroundColor: c,
          });

          const el = (
            <div
              key={`${c}-${idx}`}
              className={mergeClasses(
                styles.swatch,
                isSelected ? styles.swatchSelected : "false",
                swatchItemStyle,
              )}
              onClick={() => handleClick(c)}
              role="option"
              aria-selected={isSelected ? "true" : "false"}
              aria-label={t ?? c}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleClick(c);
                }
              }}
            >
              {isSelected && (
                <svg
                  viewBox="0 0 16 16"
                  width={size * 0.6}
                  height={size * 0.6}
                  style={{
                    position: "absolute",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    fill: getContrastingColor(hexToHsva(c)),
                  }}
                >
                  <path d="M13.78 4.22a.75.75 0 010 1.06l-7.25 7.25a.75.75 0 01-1.06 0L2.22 9.28a.75.75 0 011.06-1.06L6 10.94l6.72-6.72a.75.75 0 011.06 0z" />
                </svg>
              )}
            </div>
          );

          if (t) {
            return (
              <Tooltip key={`${c}-${idx}`} content={t} relationship="label">
                {el}
              </Tooltip>
            );
          }
          return el;
        })}
      </div>
      {addonAfter}
    </Stack>
  );
};
