import * as React from "react";
import { css, cx } from "@emotion/css";
import { Dropdown, Option } from "@fluentui/react-components";
import {
  normalizeTextControlFontKey,
  normalizeTextControlFontName,
} from "./textControlHelpers";
import { useTextControlFontGroups } from "./useTextControlFontFamilies";
import type { TextControlFontFamilyPickerProps } from "./TextControlFontFamilyPicker.types";
import type { TextControlFontFamilySource } from "./TextControl.types";
import { useTextControlStyles } from "./useTextControlStyles";
import { useTextControlStrings } from "../../hooks/useLocalizationStrings";

export type { TextControlFontFamilyPickerProps };

const DEFAULT_OPTION_VALUE = "default";
const MIXED_OPTION_VALUE = "__mixed__";

const FALLBACK_LABELS: Record<TextControlFontFamilySource | "default" | "mixed", string> =
  {
    default: "Default",
    mixed: "Mixed",
    "brand-center": "Brand Center fonts",
    system: "Standard fonts",
    custom: "Custom fonts",
  };

/** Non-interactive group heading rendered inside the font listbox. */
const FontFamilyGroupHeading: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const styles = useTextControlStyles();
  return (
    <div role="presentation" className={styles.fontFamilyGroupHeading}>
      {children}
    </div>
  );
};

export const TextControlFontFamilyPicker: React.FC<
  TextControlFontFamilyPickerProps
> = ({ editor, value, mixed = false, fontFamilies }) => {
  const styles = useTextControlStyles();
  const strings = useTextControlStrings();
  const fontGroups = useTextControlFontGroups(fontFamilies);

  const groupLabel = (source: TextControlFontFamilySource): string => {
    switch (source) {
      case "brand-center":
        return strings.brandCenterFonts ?? FALLBACK_LABELS["brand-center"];
      case "custom":
        return strings.customFonts ?? FALLBACK_LABELS.custom;
      default:
        return strings.standardFonts ?? FALLBACK_LABELS.system;
    }
  };

  const defaultLabel = strings.fontDefault ?? FALLBACK_LABELS.default;
  const controlLabel = strings.fontFamily ?? "Font family";
  const mixedLabel = strings.fontMixed ?? FALLBACK_LABELS.mixed;

  const currentKey = normalizeTextControlFontKey(value);
  const buttonLabel = mixed
    ? mixedLabel
    : normalizeTextControlFontName(value) ?? defaultLabel;
  // The stored mark may not textually equal any option value (quotes,
  // casing, fallback stacks), so the highlighted option is resolved by
  // normalized key and carries the canonical option value.
  const matchedOptionValue = currentKey
    ? fontGroups
        .flatMap((group) => group.fonts)
        .find(
          (font) => normalizeTextControlFontKey(font.name) === currentKey,
        )?.name
    : undefined;
  const selectedOption = mixed
    ? undefined
    : currentKey
      ? matchedOptionValue
      : DEFAULT_OPTION_VALUE;

  const handleSelect = (fontName: string): void => {
    if (fontName === DEFAULT_OPTION_VALUE) {
      editor.chain().focus().unsetFontFamily().run();
      return;
    }
    editor.chain().focus().setFontFamily(fontName).run();
  };

  return (
    <Dropdown
      className={styles.fontFamilyControl}
      appearance="filled-lighter"
      size="small"
      value={buttonLabel}
      selectedOptions={selectedOption ? [selectedOption] : []}
      positioning={{ position: "below", align: "start", pinned: true }}
      button={{ "aria-label": controlLabel }}
      listbox={{ className: styles.fontFamilyListbox }}
      onOptionSelect={(_event, data) => {
        const optionValue = data.optionValue;
        if (!optionValue) return;
        if (optionValue === DEFAULT_OPTION_VALUE || optionValue === MIXED_OPTION_VALUE) {
          if (optionValue === DEFAULT_OPTION_VALUE) handleSelect(DEFAULT_OPTION_VALUE);
          return;
        }
        handleSelect(optionValue);
      }}
    >
      <Option
        className={styles.fontFamilyOption}
        text={defaultLabel}
        value={DEFAULT_OPTION_VALUE}
      >
        <span className={styles.fontFamilyOptionLabel}>{defaultLabel}</span>
      </Option>
      {fontGroups.map((group) => (
        <React.Fragment key={group.source}>
          <FontFamilyGroupHeading>{groupLabel(group.source)}</FontFamilyGroupHeading>
          {group.fonts.map((font) => (
            <Option
              key={`${group.source}:${font.name}`}
              className={styles.fontFamilyOption}
              text={normalizeTextControlFontName(font.name) ?? font.name}
              value={font.name}
            >
              <span
                className={cx(styles.fontFamilyOptionLabel, css({ fontFamily: font.name }))}
              >
                {normalizeTextControlFontName(font.name) ?? font.name}
              </span>
            </Option>
          ))}
        </React.Fragment>
      ))}
    </Dropdown>
  );
};

TextControlFontFamilyPicker.displayName = "TextControlFontFamilyPicker";