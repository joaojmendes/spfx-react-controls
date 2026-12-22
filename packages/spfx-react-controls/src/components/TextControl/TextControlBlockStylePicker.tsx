import * as React from "react";
import { Dropdown, Option } from "@fluentui/react-components";
import { TypographyControl } from "../TypographyControl";
import {
  applyBlockStyle,
  isTextControlBlockStyle,
  TEXT_CONTROL_BLOCK_STYLE_TYPOGRAPHY,
  TEXT_CONTROL_BLOCK_STYLES,
} from "./textControlHelpers";
import type { TextControlBlockStyle } from "./TextControl.types";
import { useTextControlStyles } from "./useTextControlStyles";
import { useTextControlStrings } from "../../hooks/useLocalizationStrings";

export type { TextControlBlockStylePickerProps } from './ITextControlBlockStylePickerProps';
import type { TextControlBlockStylePickerProps } from './ITextControlBlockStylePickerProps';

export const TextControlBlockStylePicker: React.FC<
  TextControlBlockStylePickerProps
> = ({ editor, value }) => {
  const styles = useTextControlStyles();
  const strings = useTextControlStrings();
  const labels: Record<TextControlBlockStyle, string> = {
    heading1: strings.heading1,
    heading2: strings.heading2,
    heading3: strings.heading3,
    heading4: strings.heading4,
    normal: strings.normal,
    "no-spacing": strings.noSpacing,
    "pull-quote": strings.pullQuote,
    monospaced: strings.monospaced,
  };
  const currentLabel = labels[value] ?? strings.normal;

  return (
    <Dropdown
      className={styles.blockStyleControl}
      appearance="filled-lighter"
      size="small"
      value={currentLabel}
      selectedOptions={[value]}
      positioning={{ position: "below", align: "start", pinned: true }}
      button={{ "aria-label": strings.textStyle }}
      listbox={{ className: styles.blockStyleListbox }}
      onOptionSelect={(_event, data) => {
        if (isTextControlBlockStyle(data.optionValue))
          applyBlockStyle(editor, data.optionValue);
      }}
    >
      {TEXT_CONTROL_BLOCK_STYLES.map((item) => {
        const typography = TEXT_CONTROL_BLOCK_STYLE_TYPOGRAPHY[item.value];
        return (
          <Option
            key={item.value}
            className={styles.blockStyleOption}
            text={labels[item.value]}
            value={item.value}
          >
            <TypographyControl
              block
              className={styles.blockStylePreview}
              fontFamily={typography.fontFamily}
              fontSize={typography.fontSize}
              fontWeight={typography.fontWeight}
              style={{ lineHeight: typography.lineHeight }}
            >
              {labels[item.value]}
            </TypographyControl>
          </Option>
        );
      })}
    </Dropdown>
  );
};

TextControlBlockStylePicker.displayName = "TextControlBlockStylePicker";
