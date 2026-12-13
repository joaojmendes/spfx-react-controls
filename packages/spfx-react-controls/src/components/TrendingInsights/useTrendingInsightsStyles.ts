import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export const useTrendingInsightsStyles = () => ({
  container: css`
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow: hidden;
    background: ${tokens.colorNeutralBackground2};
  `,

  listContainer: css`
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
    padding: ${tokens.spacingVerticalM} ${tokens.spacingHorizontalM};
    margin-top: ${tokens.spacingVerticalM};
    &::-webkit-scrollbar {
      width: 5px;
    }
    &::-webkit-scrollbar-track {
      background: ${tokens.colorNeutralBackground4};
      border-radius: ${tokens.borderRadiusMedium};
    }
    &::-webkit-scrollbar-thumb {
      background: ${tokens.colorBrandBackground};
      border-radius: ${tokens.borderRadiusMedium};
    }
    &::-webkit-scrollbar-thumb:hover {
      background: ${tokens.colorBrandBackgroundHover};
    }
  `,

  card: css`
    cursor: pointer;
    width: 100%;
    transition: transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out;

    &:hover {
     
    }
  `,

  cardTitle: css`
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  `,

  emptyState: css`
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: ${tokens.spacingVerticalXXL};
    color: ${tokens.colorNeutralForeground3};
  `,

  errorContainer: css`
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: ${tokens.spacingVerticalM};
    padding: ${tokens.spacingVerticalXXL};
  `,

  headerIcon: css`
    vertical-align: middle;
    margin-right: ${tokens.spacingHorizontalXS};
  `,

  cardIcon: css`
    flex-shrink: 0;
    color: ${tokens.colorBrandForeground1};
  `,

  emptyStateIcon: css`
    font-size: 32px;
    margin-bottom: ${tokens.spacingVerticalM};
    color: ${tokens.colorNeutralForeground3};
  `,
});
