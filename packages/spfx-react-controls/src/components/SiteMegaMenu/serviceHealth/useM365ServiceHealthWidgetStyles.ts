import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export function useM365ServiceHealthWidgetStyles(): Record<string, string> {
  return {
    root: css({
      minHeight: 0,
      overflow: 'hidden',
      backgroundColor: tokens.colorNeutralBackground2,
    }),
    contentArea: css({
      flex: '1 1 auto',
      minHeight: 0,
      overflow: 'hidden',
    }),
    summaryGrid: css({
      display: 'grid',
      gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
      gap: tokens.spacingHorizontalS,
    }),
    summaryCard: css({
      border: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke2}`,
      borderRadius: tokens.borderRadiusLarge,
      backgroundColor: tokens.colorNeutralBackground1,
      padding: tokens.spacingVerticalM,
      minHeight: '104px',
      textAlign: 'center',
    }),
    issueCard: css({
      border: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke2}`,
      borderRadius: tokens.borderRadiusLarge,
      backgroundColor: tokens.colorNeutralBackground1,
      padding: tokens.spacingVerticalM,
      boxShadow: tokens.shadow2,
    }),
    sectionBlock: css({
      borderRadius: tokens.borderRadiusMedium,
      backgroundColor: tokens.colorNeutralBackground2,
      padding: tokens.spacingVerticalS,
    }),
    issueRow: css({
       
      border: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke2}`,
      borderRadius: tokens.borderRadiusMedium,
      backgroundColor: tokens.colorNeutralBackground1,
      padding: tokens.spacingVerticalS,
    }),
    scrollArea: css({
      flex: '1 1 auto',
      minHeight: 0,
      overflowY: 'scroll',
      scrollbarGutter: 'stable',
      scrollbarWidth: 'thin',
      scrollbarColor: `${tokens.colorBrandBackground} ${tokens.colorNeutralBackground3}`,
      paddingRight: tokens.spacingHorizontalXS,
      '&::-webkit-scrollbar': {
        width: tokens.spacingHorizontalS,
        height: tokens.spacingVerticalS,
      },
      '&::-webkit-scrollbar-thumb': {
        backgroundColor: tokens.colorBrandBackground,
        borderRadius: tokens.borderRadiusMedium,
      },
      '&::-webkit-scrollbar-track': {
        backgroundColor: tokens.colorNeutralBackground3,
        borderRadius: tokens.borderRadiusMedium,
      },
    }),
    issueList: css({
      flex: '1 1 auto',
      minHeight: 0,
      overflow: 'hidden',
    }),
    issueSpoiler: css({
      width: '100%',
    }),
    statusLegendGrid: css({
      gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))',
      gap: `${tokens.spacingVerticalXS} ${tokens.spacingHorizontalM}`,
      alignItems: 'center',
    }),
    serviceIcon: css({
      display: 'block',
      objectFit: 'contain',
    }),
  };
}
