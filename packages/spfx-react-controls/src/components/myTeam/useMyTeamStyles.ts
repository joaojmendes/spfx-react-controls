import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export const useMyTeamStyles = () => ({
  // ─── Root ─────────────────────────────────────────────────────────────────
  root: css`
    background: ${tokens.colorNeutralBackground2};
    border-radius: ${tokens.borderRadiusMedium};
    flex:1
  `,

  // ─── Member card (personCard style from original) ─────────────────────────
  personCard: css`
    align-items: flex-start;
    justify-content: space-between;
    padding: 4px 8px;
    border-radius: ${tokens.borderRadiusMedium };
    background-color: ${tokens.colorNeutralBackground1};
    border: 1px solid ${tokens.colorNeutralStroke1};
    transition: all 0.2s ease;
    position: relative;
    min-height: auto;
    height: auto;
    cursor: default;
    box-shadow: ${tokens.shadow4};

    &:hover {
      background-color: ${tokens.colorNeutralBackground1Hover};
      border-color: ${tokens.colorNeutralStroke2};
    }

    & > *:first-child {
      flex: 1;
      min-width: 0;
    }
  `,

  personCardClickable: css`
    cursor: pointer;
  `,

  // ─── Manager card — 2px brand top border ───────────────────────────────
  personCardManager: css`
    border-top: 2px solid ${tokens.colorBrandBackground} !important;
  `,

  // ─── Equal-width wrapper for manager and current-user cards ─────────────
  hierarchyCardWrapper: css`
    width: 280px;
    & > * {
      width: 100%;
    }
  `,

  // ─── Hierarchy connector line between manager and current user ────────────
  hierarchyLine: css`
    width: 2px;
    height: 28px;
    background: ${tokens.colorBrandBackground};
    border-radius: 1px;
    flex-shrink: 0;
  `,

  // ─── "Manager" label above the manager card ───────────────────────────────
  managerLabel: css`
    color: ${tokens.colorNeutralForeground3};
    text-transform: uppercase;
    letter-spacing: 0.5px;
  `,

  // ─── Grid (for peers + direct reports) ───────────────────────────────────
  grid: css`
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: ${tokens.spacingHorizontalM};
    width: 100%;
  `,

  // ─── Scrollable direct-reports area ──────────────────────────────────────
  scrollArea: css`
    overflow-y: auto;
    overflow-x: hidden;
    padding-right: ${tokens.spacingHorizontalXS};
    &::-webkit-scrollbar {
      width: 4px;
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

  // ─── Text (name / job title — single-line ellipsis) ───────────────────────
  textStyle: css({
    display: '-webkit-box',
    WebkitLineClamp: 1,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    maxWidth: '150px',
  }),

  // ─── Card menu (flex wrapper for CardHeader action slot) ─────────────────
  cardMenu: css`
    flex-shrink: 0;
    margin-left: 8px;
  `,
  sectionLabel: css`
    color: ${tokens.colorNeutralForeground2};
  `,

  countBadge: css`
    color: ${tokens.colorBrandForeground1};
    font-weight: ${tokens.fontWeightSemibold};
  `,

  // ─── Icons ────────────────────────────────────────────────────────────────
  sectionIcon: css`
    width: 16px;
    height: 16px;
    color: ${tokens.colorNeutralForeground2};
    flex-shrink: 0;
  `,

  // ─── Misc ─────────────────────────────────────────────────────────────────
  endOfList: css`
    color: ${tokens.colorNeutralForeground3};
  `,

  loadingMoreCell: css`
    grid-column: 1 / -1;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: ${tokens.spacingVerticalL};
  `,

  // ─── Skeleton ─────────────────────────────────────────────────────────────
  skeletonRoot: css`
    background: ${tokens.colorNeutralBackground2};
    border-radius: ${tokens.borderRadiusMedium};
  `,

  skeletonCurrentUserCard: css`
    min-width: 300px;
    max-width: 480px;
    width: 100%;
    align-self: center;
    background: ${tokens.colorNeutralBackground1};
    border: 1px solid ${tokens.colorNeutralStroke1};
    border-radius: ${tokens.borderRadiusMedium};
  `,

  divider: css`
  flex: 0;
    &::before, &::after {
      border-color: ${tokens.colorNeutralStroke1Hover} !important;
    }
  `,
});
