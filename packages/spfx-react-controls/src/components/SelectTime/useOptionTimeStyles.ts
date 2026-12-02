import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export interface IOptionTimeStyles {
  root: string;
  item: string;
}

export const useOptionTimeStyles = (): IOptionTimeStyles => {
  return {
    root: css({
      maxHeight: 280,
      overflowY: 'auto',
      padding: `${tokens.spacingVerticalXS} 0`,
    }),

    item: css({
      cursor: 'pointer',
    }),
  };
};
