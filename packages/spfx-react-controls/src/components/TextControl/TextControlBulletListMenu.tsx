import * as React from "react";
import { cx } from "@emotion/css";
import {
  Menu,
  MenuDivider,
  MenuGroup,
  MenuGroupHeader,
  MenuItem,
  MenuItemRadio,
  MenuList,
  MenuPopover,
  MenuTrigger,
  ToolbarButton,
} from "@fluentui/react-components";
import {
  ChevronDownRegular,
  Circle20Filled,
  Circle20Regular,
  Square20Filled,
  TextBulletListLtr24Regular,
} from "@fluentui/react-icons";
import { TypographyControl } from "../TypographyControl";
import { applyBulletListStyle, removeBulletList } from "./textControlHelpers";
import type { TextControlBulletListStyle } from "./TextControl.types";
import type { TextControlBulletListMenuProps } from "./TextControlToolbarMenu.types";
import { useTextControlStyles } from "./useTextControlStyles";
import { useTextControlStrings } from "../../hooks/useLocalizationStrings";

interface BulletListOption {
  value: TextControlBulletListStyle;
  label: string;
  icon: React.ReactElement;
}

const BULLET_STYLE_GROUP_NAME = "bullet-list-style";
const BULLET_LIST_OPTIONS: readonly BulletListOption[] = [
  { value: "disc", label: "Bullet", icon: <Circle20Filled /> },
  { value: "circle", label: "Circle", icon: <Circle20Regular /> },
  { value: "square", label: "Square", icon: <Square20Filled /> },
];

export const TextControlBulletListMenu: React.FC<
  TextControlBulletListMenuProps
> = ({ editor, active, selectedStyle }) => {
  const styles = useTextControlStyles();
  const strings = useTextControlStrings();
  const localizedLabels: Record<TextControlBulletListStyle, string> = {
    disc: strings.bullet,
    circle: strings.circle,
    square: strings.square,
  };

  return (
    <Menu
      positioning="below-start"
      checkedValues={{
        [BULLET_STYLE_GROUP_NAME]: active ? [selectedStyle] : [],
      }}
      hasCheckmarks
      hasIcons
    >
      <MenuTrigger disableButtonEnhancement>
        <ToolbarButton
          appearance="transparent"
          className={cx(styles.toolbarButton, styles.toolbarMenuButton)}
          icon={<TextBulletListLtr24Regular />}
          aria-label={strings.bulletedList}
          aria-pressed={active}
          title={strings.bulletedList}
        >
          <ChevronDownRegular />
        </ToolbarButton>
      </MenuTrigger>
      <MenuPopover className={styles.textMenuPopover}>
        <MenuList>
          <MenuGroup>
            <MenuGroupHeader className={styles.textMenuHeader}>
              <TypographyControl fontSize="s" fontWeight="semibold">
                {strings.bulletLibrary}
              </TypographyControl>
            </MenuGroupHeader>
            {BULLET_LIST_OPTIONS.map((option) => (
              <MenuItemRadio
                key={option.value}
                name={BULLET_STYLE_GROUP_NAME}
                value={option.value}
                icon={option.icon}
                className={styles.textMenuItem}
                onClick={() => applyBulletListStyle(editor, option.value)}
              >
                <TypographyControl fontSize="s">
                  {localizedLabels[option.value]}
                </TypographyControl>
              </MenuItemRadio>
            ))}
          </MenuGroup>
          <MenuDivider />
          <MenuItem
            className={styles.textMenuItem}
            onClick={() => removeBulletList(editor)}
          >
            <TypographyControl fontSize="s">
              {strings.noneRemoveBullets}
            </TypographyControl>
          </MenuItem>
        </MenuList>
      </MenuPopover>
    </Menu>
  );
};

TextControlBulletListMenu.displayName = "TextControlBulletListMenu";
