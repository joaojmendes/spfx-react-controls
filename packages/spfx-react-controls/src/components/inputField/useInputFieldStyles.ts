import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export interface IInputFieldStyles {
  inputRoot: string;
}

export const useInputFieldStyles = (): IInputFieldStyles => {
  return {
    inputRoot: css({
      border: `1px solid ${tokens.colorNeutralStroke2} !important`,
      borderBottom: `1px solid ${tokens.colorNeutralStroke2} !important`,
      borderRadius: '50px !important',
      backgroundColor: `${tokens.colorNeutralBackground1} !important`,
      padding: '0px 10px !important',
      boxShadow: 'none !important',
      transition: 'all 0.2s ease',
      // FUI9 Input draws its border via ::after — hide it completely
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
  };
};
