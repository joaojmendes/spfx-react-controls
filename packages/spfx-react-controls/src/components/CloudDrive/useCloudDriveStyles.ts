import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export const useCloudDriveStyles = () => ({
  scroll: css`
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    overflow-x: hidden;
    padding: ${tokens.spacingVerticalL} ${tokens.spacingHorizontalL};
    scrollbar-width: thin;
    scrollbar-color: ${tokens.colorBrandBackground} ${tokens.colorNeutralBackground3};
    &::-webkit-scrollbar { width: 6px; }
    &::-webkit-scrollbar-track {
      background: ${tokens.colorNeutralBackground3};
      border-radius: ${tokens.borderRadiusMedium};
    }
    &::-webkit-scrollbar-thumb {
      background: ${tokens.colorBrandBackground};
      border-radius: ${tokens.borderRadiusMedium};
    }
    &::-webkit-scrollbar-thumb:hover {
      background: ${tokens.colorBrandBackgroundHover};
    }
    & > * {
      flex-shrink: 0;
      min-height: fit-content;
    }
  `,

  storageBarTrack: css`
    width: 100%;
    height: 12px;
    background: ${tokens.colorNeutralBackground3};
    border-radius: ${tokens.borderRadiusMedium};
    overflow: hidden;
  `,
});
