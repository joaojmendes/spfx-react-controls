import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export const useMyLicensesStyles = () => ({
  scroll: css`
    overflow-y: auto;
    height: calc(100% - 20px);

    &::-webkit-scrollbar {
      width: 5px;
    }
    &::-webkit-scrollbar-track {
      background: ${tokens.colorNeutralBackground3};
      border-radius: ${tokens.borderRadiusMedium};
    }
    &::-webkit-scrollbar-thumb {
      background: ${tokens.colorNeutralStroke1};
      border-radius: ${tokens.borderRadiusMedium};
    }
    &::-webkit-scrollbar-thumb:hover {
      background: ${tokens.colorBrandBackground};
    }
  `,

  dataGrid: css`
    & [role="row"]:hover {
      background-color: ${tokens.colorNeutralBackground1Hover};
    }
  `,
});
