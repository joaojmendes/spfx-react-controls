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
  ArrowRepeatAll24Regular,
  ArrowReset24Regular,
  ChevronDownRegular,
  NumberSymbolSquare24Regular,
  TextListAbcLowercaseLtr24Regular,
  TextListAbcUppercaseLtr24Regular,
  TextListRomanNumeralLowercase24Regular,
  TextListRomanNumeralUppercase24Regular,
  TextNumberListLtr24Regular,
} from "@fluentui/react-icons";
import { TypographyControl } from "../TypographyControl";
import {
  applyNumberListStyle,
  continueNumberList,
  removeNumberList,
  setNumberListStart,
  startNewNumberList,
} from "./textControlHelpers";
import type { TextControlNumberListStyle } from "./TextControl.types";
import { TextControlStartListAtDialog } from "./TextControlStartListAtDialog";
import type { TextControlNumberListMenuProps } from "./TextControlToolbarMenu.types";
import { useTextControlStyles } from "./useTextControlStyles";
import { useTextControlStrings } from "../../hooks/useLocalizationStrings";

interface NumberListOption {
  value: TextControlNumberListStyle;
  label: string;
  icon: React.ReactElement;
}

const NUMBER_STYLE_GROUP_NAME = "number-list-style";
const NUMBER_LIST_OPTIONS: readonly NumberListOption[] = [
  { value: "decimal", label: "Numbers", icon: <TextNumberListLtr24Regular /> },
  {
    value: "upper-alpha",
    label: "Alphabet uppercase",
    icon: <TextListAbcUppercaseLtr24Regular />,
  },
  {
    value: "lower-alpha",
    label: "Alphabet lowercase",
    icon: <TextListAbcLowercaseLtr24Regular />,
  },
  {
    value: "upper-roman",
    label: "Roman numerals large",
    icon: <TextListRomanNumeralUppercase24Regular />,
  },
  {
    value: "lower-roman",
    label: "Roman numerals",
    icon: <TextListRomanNumeralLowercase24Regular />,
  },
];

export const TextControlNumberListMenu: React.FC<
  TextControlNumberListMenuProps
> = ({ editor, active, selectedStyle, start }) => {
  const styles = useTextControlStyles();
  const strings = useTextControlStrings();
  const localizedLabels: Record<TextControlNumberListStyle, string> = {
    decimal: strings.numbers,
    "upper-alpha": strings.alphabetUppercase,
    "lower-alpha": strings.alphabetLowercase,
    "upper-roman": strings.romanNumeralsLarge,
    "lower-roman": strings.romanNumerals,
  };
  const [startDialogOpen, setStartDialogOpen] = React.useState(false);

  return (
    <>
      <Menu
        positioning="below-start"
        checkedValues={{
          [NUMBER_STYLE_GROUP_NAME]: active ? [selectedStyle] : [],
        }}
        hasCheckmarks
        hasIcons
      >
        <MenuTrigger disableButtonEnhancement>
          <ToolbarButton
            appearance="transparent"
            className={cx(styles.toolbarButton, styles.toolbarMenuButton)}
            icon={<TextNumberListLtr24Regular />}
            aria-label={strings.numberedList}
            aria-pressed={active}
            title={strings.numberedList}
          >
            <ChevronDownRegular />
          </ToolbarButton>
        </MenuTrigger>
        <MenuPopover className={styles.textMenuPopover}>
          <MenuList>
            <MenuGroup>
              <MenuGroupHeader className={styles.textMenuHeader}>
                <TypographyControl fontSize="s" fontWeight="semibold">
                  {strings.numberingLibrary}
                </TypographyControl>
              </MenuGroupHeader>
              {NUMBER_LIST_OPTIONS.map((option) => (
                <MenuItemRadio
                  key={option.value}
                  name={NUMBER_STYLE_GROUP_NAME}
                  value={option.value}
                  icon={option.icon}
                  className={styles.textMenuItem}
                  onClick={() => applyNumberListStyle(editor, option.value)}
                >
                  <TypographyControl fontSize="s">
                    {localizedLabels[option.value]}
                  </TypographyControl>
                </MenuItemRadio>
              ))}
            </MenuGroup>
            <MenuDivider />
            <MenuItem
              icon={<ArrowReset24Regular />}
              className={styles.textMenuItem}
              onClick={() => startNewNumberList(editor)}
            >
              <TypographyControl fontSize="s">
                {strings.startNewList}
              </TypographyControl>
            </MenuItem>
            <MenuItem
              icon={<ArrowRepeatAll24Regular />}
              className={styles.textMenuItem}
              onClick={() => continueNumberList(editor)}
            >
              <TypographyControl fontSize="s">
                {strings.continueList}
              </TypographyControl>
            </MenuItem>
            <MenuItem
              icon={<NumberSymbolSquare24Regular />}
              className={styles.textMenuItem}
              onClick={() => setStartDialogOpen(true)}
            >
              <TypographyControl fontSize="s">
                {strings.startListAt}
              </TypographyControl>
            </MenuItem>
            <MenuDivider />
            <MenuItem
              className={styles.textMenuItem}
              onClick={() => removeNumberList(editor)}
            >
              <TypographyControl fontSize="s">
                {strings.noneRemoveNumbers}
              </TypographyControl>
            </MenuItem>
          </MenuList>
        </MenuPopover>
      </Menu>
      <TextControlStartListAtDialog
        open={startDialogOpen}
        initialValue={start}
        onOpenChange={setStartDialogOpen}
        onApply={(value) => setNumberListStart(editor, value)}
      />
    </>
  );
};

TextControlNumberListMenu.displayName = "TextControlNumberListMenu";
