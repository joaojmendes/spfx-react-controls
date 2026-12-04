import { css } from "@emotion/css";
import { tokens } from "@fluentui/react-components";

export interface IPeoplePickerStyles {
  root: string;
  label: string;
  personAvatar: string;
}

/**
 * Styles for the PeoplePicker wrapper. The picker UI itself is owned by
 * `ItemPicker`; only the container, the label and the person glyph are styled
 * here.
 */
export const usePeoplePickerStyles = (): IPeoplePickerStyles => ({
  root: css({
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalXS,
    position: "relative",
    minWidth: 0,
  }),

  label: css({
    color: tokens.colorNeutralForeground1,
  }),

  personAvatar: css({
    flexShrink: 0,
    // Fluent avatars render at a fixed pixel size, so keep them from being
    // stretched by the flex row of the option / tag.
    lineHeight: 1,
  }),
});
