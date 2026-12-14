import * as React from "react";
import { cx } from "@emotion/css";
import { Label, Radio } from "@fluentui/react-components";
import { Icon } from "@iconify/react/dist/iconify.js";
import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import { IChoiceGroupProps, IChoiceGroupOption } from "./IChoiceGroupProps";
import { useChoiceGroupStyles } from "./useChoiceGroupStyles";

const ICON_SIZE = 48;
const IMAGE_SIZE = 64;

export const ChoiceGroup: React.FC<IChoiceGroupProps> = ({
  options,
  selectedKey,
  onChange,
  label,
  tileWidth = 140,
  tileHeight = 120,
  disabled = false,
  className,
  style,
}) => {
  const styles = useChoiceGroupStyles();

  const handleSelect = React.useCallback(
    (option: IChoiceGroupOption) => {
      if (disabled || option.disabled) return;
      if (option.key !== selectedKey) {
        onChange?.(option.key, option);
      }
    },
    [disabled, selectedKey, onChange],
  );

  const renderMedia = (option: IChoiceGroupOption) => {
    const showImage = option.imageUrl && (!option.icon || option.preferImage);

    if (showImage) {
      return (
        <img
          src={option.imageUrl}
          alt={option.text}
          width={IMAGE_SIZE}
          height={IMAGE_SIZE}
          className={styles.image}
        />
      );
    }

    if (option.icon) {
      if (React.isValidElement(option.icon)) {
        return (
          <Stack
            direction="horizontal"
            alignItems="center"
            justifyContent="center"
            className={styles.iconArea}
            style={{ fontSize: ICON_SIZE }}
          >
            {option.icon}
          </Stack>
        );
      }
      return (
        <Stack
          direction="horizontal"
          alignItems="center"
          justifyContent="center"
          className={styles.iconArea}
        >
          <Icon
            icon={option.icon as string}
            width={ICON_SIZE}
            height={ICON_SIZE}
          />
        </Stack>
      );
    }

    return null;
  };

  const tileW = typeof tileWidth === "number" ? `${tileWidth}px` : tileWidth;
  const tileH = typeof tileHeight === "number" ? `${tileHeight}px` : tileHeight;

  return (
    <Stack
      direction="vertical"
      gap="s"
      className={className}
      style={style}
      role="radiogroup"
      aria-label={label}
    >
      {label && <Label weight="semibold">{label}</Label>}

      <Stack direction="horizontal" wrap gap="s">
        {options.map((option) => {
          const isSelected = option.key === selectedKey;
          const isDisabled = disabled || option.disabled;

          return (
            <Stack
              key={option.key}
              direction="vertical"
              alignItems="center"
              justifyContent="center"
              role="radio"
              aria-checked={isSelected}
              aria-disabled={isDisabled}
              tabIndex={isDisabled ? -1 : 0}
              className={cx(
                styles.tile,
                isSelected && styles.tileSelected,
                isDisabled && styles.tileDisabled,
              )}
              style={{ width: tileW, height: tileH }}
              onClick={() => handleSelect(option)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleSelect(option);
                }
              }}
            >
              <Stack className={styles.radioIndicator}>
                <Radio
                  checked={isSelected}
                  onChange={() => handleSelect(option)}
                />
              </Stack>

              {renderMedia(option)}

              <TypographyControl
                fontSize="s"
                className={cx(styles.label, isSelected && styles.labelSelected)}
              >
                {option.text}
              </TypographyControl>
            </Stack>
          );
        })}
      </Stack>
    </Stack>
  );
};
