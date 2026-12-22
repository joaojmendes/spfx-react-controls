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
  Table24Regular,
  TableBottomRow24Regular,
  TableFreezeColumnAndRow24Regular,
  TableFreezeRow24Regular,
  TableSimple24Regular,
} from "@fluentui/react-icons";
import { TypographyControl } from "../TypographyControl";
import type { TextControlTableStyle } from "./TextControl.types";
import { applyTextControlTableStyle } from "./textControlTableHelpers";
import { useTextControlStyles } from "./useTextControlStyles";
import { useTextControlStrings } from "../../hooks/useLocalizationStrings";

import type { TextControlTableStyleOption } from './ITextControlTableStyleOption';

export type { TextControlTableStylePickerProps } from './ITextControlTableStylePickerProps';
import type { TextControlTableStylePickerProps } from './ITextControlTableStylePickerProps';

const TABLE_STYLE_GROUP = "table-style";
const TABLE_STYLE_OPTIONS: readonly TextControlTableStyleOption[] = [
  { value: "plain", label: "Plain", icon: <Table24Regular /> },
  {
    value: "subtle-header",
    label: "Subtle header",
    icon: <TableBottomRow24Regular />,
  },
  { value: "header", label: "Header", icon: <TableFreezeRow24Regular /> },
  {
    value: "alternating-rows",
    label: "Alternating rows",
    icon: <TableSimple24Regular />,
  },
  {
    value: "column-header",
    label: "Column header",
    icon: <TableFreezeColumnAndRow24Regular />,
  },
];

export const TextControlTableStylePicker: React.FC<
  TextControlTableStylePickerProps
> = ({ editor, value }) => {
  const styles = useTextControlStyles();
  const strings = useTextControlStrings();
  const labels: Record<TextControlTableStyle, string> = {
    plain: strings.plain,
    "subtle-header": strings.subtleHeader,
    header: strings.header,
    "alternating-rows": strings.alternatingRows,
    "column-header": strings.columnHeader,
  };
  const selected =
    TABLE_STYLE_OPTIONS.find((option) => option.value === value) ??
    TABLE_STYLE_OPTIONS[0];

  return (
    <Menu
      positioning="below-start"
      checkedValues={{ [TABLE_STYLE_GROUP]: [value] }}
      hasCheckmarks
      hasIcons
    >
      <MenuTrigger disableButtonEnhancement>
        <ToolbarButton
          appearance="transparent"
          className={cx(styles.toolbarButton, styles.tableStyleButton)}
          icon={selected.icon}
          aria-label={`${strings.tableStyle}: ${labels[selected.value]}`}
          title={strings.tableStyle}
        >
          <TypographyControl fontSize="s">
            {labels[selected.value]}
          </TypographyControl>
          <ChevronDownRegular />
        </ToolbarButton>
      </MenuTrigger>
      <MenuPopover className={styles.textMenuPopover}>
        <MenuList>
          {TABLE_STYLE_OPTIONS.map((option) => (
            <MenuItemRadio
              key={option.value}
              name={TABLE_STYLE_GROUP}
              value={option.value}
              icon={option.icon}
              className={styles.textMenuItem}
              onClick={() => applyTextControlTableStyle(editor, option.value)}
            >
              <TypographyControl fontSize="s">
                {labels[option.value]}
              </TypographyControl>
            </MenuItemRadio>
          ))}
        </MenuList>
      </MenuPopover>
    </Menu>
  );
};

TextControlTableStylePicker.displayName = "TextControlTableStylePicker";
