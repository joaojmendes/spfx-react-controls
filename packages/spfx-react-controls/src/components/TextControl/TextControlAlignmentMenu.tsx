import * as React from "react";
import { cx } from "@emotion/css";
import {
  Menu,
  MenuItemRadio,
  MenuList,
  MenuPopover,
  MenuTrigger,
  ToolbarButton,
} from "@fluentui/react-components";
import {
  ChevronDownRegular,
  TextAlignCenter24Regular,
  TextAlignJustify24Regular,
  TextAlignLeft24Regular,
  TextAlignRight24Regular,
} from "@fluentui/react-icons";
import { TypographyControl } from "../TypographyControl";
import { applyAlignment } from "./textControlHelpers";
import type { TextControlAlignment } from "./TextControl.types";
import type { TextControlAlignmentMenuProps } from "./TextControlToolbarMenu.types";
import { useTextControlStyles } from "./useTextControlStyles";
import { useTextControlStrings } from "../../hooks/useLocalizationStrings";

interface AlignmentOption {
  value: TextControlAlignment;
  label: string;
  icon: React.ReactElement;
}

const ALIGNMENT_GROUP_NAME = "text-alignment";
const ALIGNMENT_OPTIONS: readonly AlignmentOption[] = [
  { value: "left", label: "Align left", icon: <TextAlignLeft24Regular /> },
  { value: "center", label: "Center", icon: <TextAlignCenter24Regular /> },
  { value: "right", label: "Align right", icon: <TextAlignRight24Regular /> },
  { value: "justify", label: "Justify", icon: <TextAlignJustify24Regular /> },
];

export const TextControlAlignmentMenu: React.FC<
  TextControlAlignmentMenuProps
> = ({ editor, alignment }) => {
  const styles = useTextControlStyles();
  const strings = useTextControlStrings();
  const localizedLabels: Record<TextControlAlignment, string> = {
    left: strings.alignLeft,
    center: strings.center,
    right: strings.alignRight,
    justify: strings.justify,
  };
  const currentOption =
    ALIGNMENT_OPTIONS.find((option) => option.value === alignment) ??
    ALIGNMENT_OPTIONS[0];

  return (
    <Menu
      positioning="below-start"
      checkedValues={{ [ALIGNMENT_GROUP_NAME]: [alignment] }}
      hasCheckmarks
      hasIcons
    >
      <MenuTrigger disableButtonEnhancement>
        <ToolbarButton
          appearance="transparent"
          className={cx(styles.toolbarButton, styles.toolbarMenuButton)}
          icon={currentOption.icon}
          aria-label={strings.textAlignment}
          title={strings.textAlignment}
        >
          <ChevronDownRegular />
        </ToolbarButton>
      </MenuTrigger>
      <MenuPopover className={styles.textMenuPopover}>
        <MenuList>
          {ALIGNMENT_OPTIONS.map((option) => (
            <MenuItemRadio
              key={option.value}
              name={ALIGNMENT_GROUP_NAME}
              value={option.value}
              icon={option.icon}
              className={styles.textMenuItem}
              onClick={() => applyAlignment(editor, option.value)}
            >
              <TypographyControl fontSize="s">
                {localizedLabels[option.value]}
              </TypographyControl>
            </MenuItemRadio>
          ))}
        </MenuList>
      </MenuPopover>
    </Menu>
  );
};

TextControlAlignmentMenu.displayName = "TextControlAlignmentMenu";
