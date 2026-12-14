import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export interface IDropdownFieldStyles {
  dropdownRoot: string;
  listboxScrollable: string;
}

export const useDropdownFieldStyles = (listMaxHeight?: number): IDropdownFieldStyles => {
  return {
    dropdownRoot: css({

      border: `1px solid ${tokens.colorNeutralStroke2} !important`,
      borderBottom: `1px solid ${tokens.colorNeutralStroke2} !important`,
      borderRadius: '50px !important',
      backgroundColor: `${tokens.colorNeutralBackground1} !important`,
      padding: '0px 10px !important',
      boxShadow: 'none !important',
      transition: 'all 0.2s ease',
      // FUI9 Dropdown draws its border via ::after — hide it completely
      '&::after': {
        display: 'none !important',
        borderWidth: '0 !important',
        content: '"none !important"',
      },
      '&:hover': {
        borderColor: `${tokens.colorBrandStroke1} !important`,
      },
      '&:focus-within': {
        borderColor: `${tokens.colorBrandStroke1} !important`,
        boxShadow: `0 0 0 2px ${tokens.colorBrandBackground2} !important`,
      },
    }),

    listboxScrollable: css({
      ...(listMaxHeight !== undefined && { maxHeight: `${listMaxHeight}px !important` }),
      scrollbarWidth: 'thin',
      scrollbarColor: `${tokens.colorBrandForeground1} ${tokens.colorNeutralBackground1}`,
      '&::-webkit-scrollbar': {
        width: 7,
        height: 7,
      },
      '&::-webkit-scrollbar-track': {
        background: tokens.colorNeutralBackground1,
        borderRadius: 10,
      },
      '&::-webkit-scrollbar-thumb': {
        background: tokens.colorBrandForeground1,
        borderRadius: 10,
      },
      '&::-webkit-scrollbar-thumb:hover': {
        background: tokens.colorBrandBackground,
      },
    }),
  };
};
