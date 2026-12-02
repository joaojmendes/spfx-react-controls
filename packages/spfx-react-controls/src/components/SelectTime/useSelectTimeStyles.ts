import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export interface ISelectTimeStyles {
  menuButton: string;
  popover: string;
  timePicker: string;
}

export const useSelectTimeStyles = (): ISelectTimeStyles => {
  return {
    menuButton: css({
      minWidth: 200,
    }),

    popover: css({
      padding: tokens.spacingVerticalS,
      minWidth: 200,
    }),

    timePicker: css({
      width: '100%',
    }),
  };
};
