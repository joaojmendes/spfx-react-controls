import * as React from "react";
import { Combobox, Option } from "@fluentui/react-components";
import { TypographyControl } from "../TypographyControl";
import {
  applyFontSize,
  normalizeTextControlFontSize,
  TEXT_CONTROL_FONT_SIZES,
} from "./textControlHelpers";
import { useTextControlStyles } from "./useTextControlStyles";
import { useTextControlStrings } from "../../localization";

export type { TextControlFontSizePickerProps } from './ITextControlFontSizePickerProps';
import type { TextControlFontSizePickerProps } from './ITextControlFontSizePickerProps';

export const TextControlFontSizePicker: React.FC<
  TextControlFontSizePickerProps
> = ({ editor, value }) => {
  const styles = useTextControlStyles();
  const strings = useTextControlStrings();
  const displayValue = value.replace("px", "");
  const [draftValue, setDraftValue] = React.useState(displayValue);

  React.useEffect(() => {
    setDraftValue(displayValue);
  }, [displayValue]);

  const commitDraftValue = (): void => {
    const fontSize = normalizeTextControlFontSize(draftValue);
    if (fontSize) applyFontSize(editor, fontSize);
    else setDraftValue(displayValue);
  };

  return (
    <Combobox
      className={styles.fontSizeControl}
      appearance="outline"
      size="small"
      freeform
      value={draftValue}
      selectedOptions={value ? [value] : []}
      positioning={{ position: "below", align: "start", pinned: true }}
      input={{
        "aria-label": strings.fontSize,
        onChange: (event) => setDraftValue(event.target.value),
        onKeyDown: (event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            commitDraftValue();
          } else if (event.key === "Escape") {
            setDraftValue(displayValue);
          }
        },
      }}
      listbox={{ className: styles.fontSizeListbox }}
      onOptionSelect={(_event, data) => {
        if (
          data.optionValue &&
          TEXT_CONTROL_FONT_SIZES.includes(data.optionValue)
        ) {
          setDraftValue(data.optionValue.replace("px", ""));
          applyFontSize(editor, data.optionValue);
        }
      }}
    >
      {TEXT_CONTROL_FONT_SIZES.map((size) => {
        const label = size.replace("px", "");
        return (
          <Option
            key={size}
            className={styles.fontSizeOption}
            text={label}
            value={size}
          >
            <TypographyControl
              block
              className={styles.fontSizeOptionText}
              fontSize="s"
            >
              {label}
            </TypographyControl>
          </Option>
        );
      })}
    </Combobox>
  );
};

TextControlFontSizePicker.displayName = "TextControlFontSizePicker";
